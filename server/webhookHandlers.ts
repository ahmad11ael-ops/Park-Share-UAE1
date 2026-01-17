import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { db } from './db';
import { profiles } from '@shared/schema';
import { eq } from 'drizzle-orm';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error('Payload must be a Buffer');
    }

    const sync = await getStripeSync();
    const stripe = await getUncachableStripeClient();
    
    let event;
    try {
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      if (webhookSecret) {
        event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
      } else if (process.env.NODE_ENV === 'development') {
        console.warn('Warning: STRIPE_WEBHOOK_SECRET not set, using unverified payload in development');
        event = JSON.parse(payload.toString());
      } else {
        throw new Error('STRIPE_WEBHOOK_SECRET is required in production');
      }
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      throw err;
    }

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object);
        break;
        
      case 'customer.subscription.deleted':
        await handleSubscriptionCancellation(event.data.object);
        break;
        
      case 'invoice.payment_succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
        
      case 'invoice.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
    }
    
    await sync.processWebhook(payload, signature);
  }
}

async function handleSubscriptionUpdate(subscription: any) {
  const customerId = subscription.customer;
  const emirate = subscription.metadata?.emirate || 'dubai';
  const periodEnd = new Date(subscription.current_period_end * 1000);
  
  console.log(`Updating subscription for customer ${customerId}`);
  
  await db.update(profiles)
    .set({
      subscriptionTier: emirate,
      subscriptionExpiry: periodEnd,
      stripeSubscriptionId: subscription.id,
    })
    .where(eq(profiles.stripeCustomerId, customerId));
}

async function handleSubscriptionCancellation(subscription: any) {
  const customerId = subscription.customer;
  
  console.log(`Cancelling subscription for customer ${customerId}`);
  
  await db.update(profiles)
    .set({
      subscriptionTier: 'free',
      subscriptionExpiry: null,
      stripeSubscriptionId: null,
    })
    .where(eq(profiles.stripeCustomerId, customerId));
}

async function handlePaymentSuccess(invoice: any) {
  const customerId = invoice.customer;
  console.log(`Payment succeeded for customer ${customerId}`);
}

async function handlePaymentFailure(invoice: any) {
  const customerId = invoice.customer;
  console.log(`Payment failed for customer ${customerId}`);
}
