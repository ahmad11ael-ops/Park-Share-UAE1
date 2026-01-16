import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { runMigrations } from 'stripe-replit-sync';
import { getStripeSync, getUncachableStripeClient } from "./stripeClient";
import { WebhookHandlers } from "./webhookHandlers";

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Subscription plans configuration
const SUBSCRIPTION_PLANS = [
  { id: 'parkshare_dubai', name: 'ParkShare Dubai', price: 7900, emirate: 'dubai' },
  { id: 'parkshare_sharjah', name: 'ParkShare Sharjah', price: 5900, emirate: 'sharjah' },
  { id: 'parkshare_abudhabi', name: 'ParkShare Abu Dhabi', price: 6900, emirate: 'abudhabi' },
  { id: 'parkshare_operator', name: 'ParkShare Operator', price: 49900, emirate: 'operator' },
];

// Create Stripe products if they don't exist
async function setupStripeProducts() {
  try {
    const stripe = await getUncachableStripeClient();
    
    for (const plan of SUBSCRIPTION_PLANS) {
      // Check if product exists
      const existingProducts = await stripe.products.search({
        query: `metadata['plan_id']:'${plan.id}'`,
      });
      
      if (existingProducts.data.length === 0) {
        console.log(`Creating Stripe product: ${plan.name}`);
        const product = await stripe.products.create({
          name: plan.name,
          description: `Monthly subscription for listing parking in ${plan.emirate === 'operator' ? 'any location (unlimited)' : plan.emirate}`,
          metadata: { plan_id: plan.id, emirate: plan.emirate },
        });
        
        await stripe.prices.create({
          product: product.id,
          unit_amount: plan.price,
          currency: 'aed',
          recurring: { interval: 'month' },
          metadata: { plan_id: plan.id, emirate: plan.emirate },
        });
        console.log(`Created product and price for ${plan.name}`);
      }
    }
    console.log('Stripe products setup complete');
  } catch (error) {
    console.error('Failed to setup Stripe products:', error);
  }
}

// Initialize Stripe schema and sync data on startup
async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.log('DATABASE_URL not set, skipping Stripe initialization');
    return;
  }

  try {
    console.log('Initializing Stripe schema...');
    await runMigrations({ databaseUrl });
    console.log('Stripe schema ready');

    const stripeSync = await getStripeSync();

    // Only set up webhook if we have a domain
    const replitDomains = process.env.REPLIT_DOMAINS;
    if (replitDomains) {
      console.log('Setting up managed webhook...');
      const webhookBaseUrl = `https://${replitDomains.split(',')[0]}`;
      try {
        const { webhook } = await stripeSync.findOrCreateManagedWebhook(
          `${webhookBaseUrl}/api/stripe/webhook`
        );
        console.log(`Webhook configured: ${webhook?.url || 'pending'}`);
      } catch (webhookError) {
        console.log('Webhook setup deferred (will be configured on first request)');
      }
    } else {
      console.log('REPLIT_DOMAINS not set, webhook setup skipped');
    }

    console.log('Syncing Stripe data...');
    stripeSync.syncBackfill()
      .then(() => console.log('Stripe data synced'))
      .catch((err: any) => console.error('Error syncing Stripe data:', err));
    
    // Setup products after sync
    await setupStripeProducts();
  } catch (error) {
    console.error('Failed to initialize Stripe:', error);
  }
}

// Register Stripe webhook route BEFORE express.json()
app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];

    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature' });
    }

    try {
      const sig = Array.isArray(signature) ? signature[0] : signature;

      if (!Buffer.isBuffer(req.body)) {
        console.error('STRIPE WEBHOOK ERROR: req.body is not a Buffer.');
        return res.status(500).json({ error: 'Webhook processing error' });
      }

      await WebhookHandlers.processWebhook(req.body as Buffer, sig);
      res.status(200).json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error.message);
      res.status(400).json({ error: 'Webhook processing error' });
    }
  }
);

// Now apply JSON middleware for all other routes
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize Stripe
  await initStripe();

  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
