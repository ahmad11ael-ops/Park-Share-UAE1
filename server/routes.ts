import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupCustomAuth, isAuthenticated } from "./auth";
import { db } from "./db";
import { parkingListings, users, profiles, bookings, insertOfferSchema } from "@shared/schema";
import { eq, sql, and, or } from "drizzle-orm";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import rateLimit from 'express-rate-limit';

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many booking attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return (req.session as any)?.userId || 'anonymous';
  },
  validate: { xForwardedForHeader: false }
});

const listingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many listings created, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return (req.session as any)?.userId || 'anonymous';
  },
  validate: { xForwardedForHeader: false }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Apply general rate limiter to all API routes
  app.use('/api', generalLimiter);
  
  // Setup custom email/password Auth
  setupCustomAuth(app);

  // === SEED DATA ===
  async function seed() {
    const existing = await storage.getListings();
    if (existing.length === 0) {
      console.log("Seeding database...");
      
      // Create a demo owner if not exists
      // We need to bypass auth storage for this or use a raw query if we don't have the user object structure handy
      // But we can use db.insert(users)
      
      const demoOwnerId = "demo-user-1";
      const [user] = await db.insert(users).values({
        id: demoOwnerId,
        email: "owner@parkshare.ae",
        firstName: "Ahmed",
        lastName: "Al-Mansour",
        profileImageUrl: "https://ui-avatars.com/api/?name=Ahmed+Al-Mansour&background=0D7377&color=fff"
      }).onConflictDoNothing().returning();

      // Create profile for demo owner
      await storage.createProfile({
        userId: demoOwnerId,
        phoneNumber: "+971501234567",
        isOperator: false,
        subscriptionTier: "premium",
        rating: "4.8",
        reviewsCount: 12,
        bio: "Verified parking owner in Dubai Marina. Fast responder."
      });

      // Add Listings
      await storage.createListing({
        ownerId: demoOwnerId,
        title: "Prime Covered Parking in Dubai Marina",
        description: "Secure, covered parking space in Marina Gate 1. Close to tram station. 24/7 access with key card (provided upon arrival).",
        address: "Marina Gate 1, Dubai Marina",
        city: "Dubai",
        latitude: "25.0855",
        longitude: "55.1435",
        type: "Covered",
        size: "Standard",
        priceHourly: 15,
        priceDaily: 100,
        priceMonthly: 1200,
        features: ["CCTV", "24/7 Access", "Covered", "Security Guard"],
        photos: [
          "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
          "https://images.unsplash.com/photo-1470224114660-3f6686c562eb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
        ],
        isAvailable: true
      });

      await storage.createListing({
        ownerId: demoOwnerId,
        title: "Downtown Dubai - Near Burj Khalifa",
        description: "Underground parking spot, 5 mins walk to Dubai Mall. Perfect for shoppers or office workers.",
        address: "Boulevard Plaza, Downtown Dubai",
        city: "Dubai",
        latitude: "25.1972",
        longitude: "55.2744",
        type: "Basement",
        size: "Large",
        priceHourly: 20,
        priceDaily: 150,
        priceMonthly: 2500,
        features: ["Basement", "EV Charging", "Elevator Access"],
        photos: [
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
        ],
        isAvailable: true
      });

      await storage.createListing({
        ownerId: demoOwnerId,
        title: "Open Lot Parking - Al Nahda, Sharjah",
        description: "Spacious open lot parking. Easy entry/exit. Residential area.",
        address: "Al Nahda St, Sharjah",
        city: "Sharjah",
        latitude: "25.2980",
        longitude: "55.3700",
        type: "Open-air",
        size: "Standard",
        priceHourly: 5,
        priceDaily: 30,
        priceMonthly: 400,
        features: ["Open-air", "Wide Spaces"],
        photos: [
          "https://images.unsplash.com/photo-1590674899505-1c5c41951f89?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
        ],
        isAvailable: true
      });
      
      console.log("Database seeded successfully!");
    }
  }

  // Run seed
  seed().catch(console.error);

  // === API ROUTES ===

  // LISTINGS
  app.get(api.listings.list.path, async (req, res) => {
    const filters = req.query as { city?: string; minPrice?: string; maxPrice?: string; type?: string };
    const listings = await storage.getListings({
      city: filters.city,
      type: filters.type,
      minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    });
    res.json(listings);
  });

  app.get(api.listings.get.path, async (req, res) => {
    const listing = await storage.getListing(Number(req.params.id));
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  });

  app.post(api.listings.create.path, isAuthenticated, listingLimiter, async (req, res) => {
    try {
      const userId = req.session.userId!;
      
      // Check if user has an active subscription
      const profile = await storage.getProfile(userId);
      
      // Individual subscription tiers (paid via Stripe)
      const individualTiers = ['dubai', 'sharjah', 'abudhabi', 'northern'];
      const hasIndividualSubscription = profile?.subscriptionTier && individualTiers.includes(profile.subscriptionTier);
      
      // Operators must be verified AND have operator tier
      const isVerifiedOperator = profile?.subscriptionTier === 'operator' && 
                                  profile?.isOperator === true && 
                                  profile?.operatorVerified === true;
      
      // For individual subscriptions, expiry date MUST be set and not expired
      // This prevents bypassing subscription by having a tier without proper Stripe subscription
      const isActiveIndividual = hasIndividualSubscription && 
        profile?.subscriptionExpiry && // Expiry must be set
        new Date(profile.subscriptionExpiry) > new Date(); // Not expired
      
      // Must have either active individual subscription OR be verified operator
      if (!isActiveIndividual && !isVerifiedOperator) {
        return res.status(403).json({ 
          message: "Active subscription required to add listings. Please subscribe first.",
          code: "SUBSCRIPTION_REQUIRED"
        });
      }
      
      const input = api.listings.create.input.parse(req.body);

      const listing = await storage.createListing({
        ...input,
        ownerId: userId,
      });
      res.status(201).json(listing);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Update listing (owner only)
  app.put("/api/listings/:id", isAuthenticated, async (req, res) => {
    try {
      const listingId = Number(req.params.id);
      const userId = req.session.userId!;
      
      const listing = await storage.getListing(listingId);
      if (!listing) return res.status(404).json({ message: "Listing not found" });
      
      // Authorization check - only owner can update
      if (listing.ownerId !== userId) {
        return res.status(403).json({ message: "Only the listing owner can update it" });
      }
      
      const input = api.listings.create.input.partial().parse(req.body);
      const updated = await storage.updateListing(listingId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete listing (owner only)
  app.delete("/api/listings/:id", isAuthenticated, async (req, res) => {
    try {
      const listingId = Number(req.params.id);
      const userId = req.session.userId!;
      
      const listing = await storage.getListing(listingId);
      if (!listing) return res.status(404).json({ message: "Listing not found" });
      
      // Authorization check - only owner can delete
      if (listing.ownerId !== userId) {
        return res.status(403).json({ message: "Only the listing owner can delete it" });
      }
      
      await storage.deleteListing(listingId);
      res.json({ message: "Listing deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // BOOKINGS
  app.get(api.bookings.list.path, isAuthenticated, async (req, res) => {
    const bookings = await storage.getBookings(req.session.userId!);
    res.json(bookings);
  });

  app.post(api.bookings.create.path, isAuthenticated, bookingLimiter, async (req, res) => {
    try {
      const input = api.bookings.create.input.parse(req.body);
      const renterId = req.session.userId!;

      // Get listing to find ownerId
      const listing = await storage.getListing(input.listingId);
      if (!listing) return res.status(404).json({ message: "Listing not found" });

      const booking = await storage.createBooking({
        ...input,
        renterId,
        ownerId: listing.ownerId,
        status: "pending", // Requires owner approval
        paymentStatus: "pending_cash",
        startTime: new Date(input.startTime),
        endTime: new Date(input.endTime),
      });
      
      // Get owner profile for contact info
      const ownerProfile = await storage.getProfile(listing.ownerId);
      
      res.status(201).json({
        ...booking,
        ownerPhone: ownerProfile?.phoneNumber || null,
        message: "Booking request sent! Please call the owner to confirm your booking."
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get bookings where user is the owner (for approval)
  app.get("/api/bookings/owner", isAuthenticated, async (req, res) => {
    const ownerBookings = await storage.getOwnerBookings(req.session.userId!);
    res.json(ownerBookings);
  });

  // Approve or reject a booking (owner only) or cancel (owner or renter)
  app.put("/api/bookings/:id/status", isAuthenticated, async (req, res) => {
    try {
      const bookingId = Number(req.params.id);
      const { status } = req.body;
      const userId = req.session.userId!;
      
      if (!["approved", "rejected", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Invalid status. Use: approved, rejected, or cancelled" });
      }
      
      // Get booking to verify ownership
      const booking = await storage.getBooking(bookingId);
      if (!booking) return res.status(404).json({ message: "Booking not found" });
      
      // Authorization checks
      const isOwner = booking.ownerId === userId;
      const isRenter = booking.renterId === userId;
      
      if (!isOwner && !isRenter) {
        return res.status(403).json({ message: "You don't have permission to update this booking" });
      }
      
      // Only owner can approve/reject
      if ((status === "approved" || status === "rejected") && !isOwner) {
        return res.status(403).json({ message: "Only the parking owner can approve or reject bookings" });
      }
      
      // Both owner and renter can cancel
      if (status === "cancelled" && !isOwner && !isRenter) {
        return res.status(403).json({ message: "Only booking parties can cancel" });
      }
      
      const updatedBooking = await storage.updateBookingStatus(bookingId, status);
      res.json(updatedBooking);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Cancel a booking (dedicated endpoint for frontend)
  app.post(api.bookings.cancel.path, isAuthenticated, async (req, res) => {
    try {
      const bookingId = Number(req.params.id);
      const userId = req.session.userId!;

      const booking = await storage.getBooking(bookingId);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Only the renter or owner can cancel
      const listing = await storage.getListing(booking.listingId);
      const isOwner = listing?.ownerId === userId;
      const isRenter = booking.renterId === userId;

      if (!isOwner && !isRenter) {
        return res.status(403).json({ message: "Only booking parties can cancel" });
      }

      const cancelled = await storage.cancelBooking(bookingId);
      res.json(cancelled);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get owner contact info for a listing
  app.get("/api/listings/:id/owner-contact", isAuthenticated, async (req, res) => {
    try {
      const listingId = Number(req.params.id);
      const userId = req.session.userId!;
      
      const listing = await storage.getListing(listingId);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      
      const userBookings = await db.select()
        .from(bookings)
        .where(
          and(
            eq(bookings.listingId, listingId),
            eq(bookings.renterId, userId),
            or(
              eq(bookings.status, 'approved'),
              eq(bookings.status, 'pending')
            )
          )
        )
        .limit(1);
      
      if (!userBookings || userBookings.length === 0) {
        return res.status(403).json({ 
          message: "You must have an active booking to view owner contact information" 
        });
      }
      
      const ownerProfile = await storage.getProfile(listing.ownerId);
      const owner = await db.query.users.findFirst({ 
        where: eq(users.id, listing.ownerId) 
      });
      
      res.json({
        name: owner ? `${owner.firstName || ''} ${owner.lastName || ''}`.trim() || 'Parking Owner' : 'Parking Owner',
        phone: ownerProfile?.phoneNumber || null,
        rating: ownerProfile?.rating || "5.00",
      });
    } catch (error) {
      console.error("Owner contact error:", error);
      res.status(500).json({ message: "Failed to fetch owner contact" });
    }
  });

  // PROFILES
  app.get(api.profiles.me.path, isAuthenticated, async (req, res) => {
    const userId = req.session.userId!;
    let profile = await storage.getProfile(userId);
    
    if (!profile) {
      // Create default profile if not exists
      profile = await storage.createProfile({
        userId,
        phoneNumber: "",
        subscriptionTier: "free"
      });
    }
    res.json(profile);
  });

  app.put(api.profiles.update.path, isAuthenticated, async (req, res) => {
    const input = api.profiles.update.input.parse(req.body);
    const profile = await storage.updateProfile(req.session.userId!, input);
    res.json(profile);
  });

  // === STRIPE ROUTES ===
  
  // Get Stripe publishable key
  app.get("/api/stripe/config", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting Stripe config:", error);
      res.status(500).json({ message: "Stripe not configured" });
    }
  });

  // Get subscription products from Stripe
  app.get("/api/stripe/products", async (req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      
      // Fetch products with prices
      const products = await stripe.products.list({ active: true, limit: 10 });
      const prices = await stripe.prices.list({ active: true, limit: 20 });
      
      const result = products.data
        .filter(p => p.metadata?.plan_id?.startsWith('parkshare_'))
        .map(product => {
          const price = prices.data.find(pr => pr.product === product.id);
          return {
            product_id: product.id,
            name: product.name,
            description: product.description,
            metadata: product.metadata,
            price_id: price?.id,
            unit_amount: price?.unit_amount,
            currency: price?.currency,
            emirate: product.metadata?.emirate,
          };
        })
        .filter(p => p.price_id);
      
      res.json(result);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Create checkout session for subscription
  app.post("/api/stripe/checkout", isAuthenticated, async (req, res) => {
    try {
      const { priceId, emirate } = req.body;
      
      // Input validation
      if (!priceId || typeof priceId !== 'string') {
        return res.status(400).json({ message: "Invalid price ID" });
      }
      if (!emirate || typeof emirate !== 'string') {
        return res.status(400).json({ message: "Invalid emirate" });
      }
      
      const userId = req.session.userId!;
      const stripe = await getUncachableStripeClient();

      // Get user email
      const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
      if (!user) return res.status(401).json({ message: "User not found" });

      // Get or create customer
      let profile = await storage.getProfile(userId);
      let customerId: string;

      if (profile?.stripeCustomerId) {
        customerId = profile.stripeCustomerId;
      } else {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          metadata: { userId },
        });
        customerId = customer.id;
        
        // Update profile with customer ID
        await db.update(profiles)
          .set({ stripeCustomerId: customerId })
          .where(eq(profiles.userId, userId));
      }

      const baseUrl = `https://${req.get("host")}`;
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        line_items: [{ price: priceId, quantity: 1 }],
        mode: "subscription",
        success_url: `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/pricing`,
        metadata: { emirate },
        payment_method_collection: "always",
        allow_promotion_codes: true,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Checkout error:", error);
      res.status(500).json({ message: error.message || "Checkout failed" });
    }
  });

  // Verify checkout session and update subscription
  app.post("/api/stripe/verify-session", isAuthenticated, async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      if (!sessionId || typeof sessionId !== 'string') {
        return res.status(400).json({ message: "Invalid session ID" });
      }
      
      const userId = req.session.userId!;
      const stripe = await getUncachableStripeClient();

      // Retrieve the checkout session
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription']
      });

      if (session.payment_status !== 'paid') {
        return res.status(400).json({ message: "Payment not completed" });
      }
      
      // Verify the session belongs to this user's customer
      const profile = await storage.getProfile(userId);
      if (profile?.stripeCustomerId && session.customer !== profile.stripeCustomerId) {
        return res.status(403).json({ message: "Session does not belong to this user" });
      }

      // Get the emirate from metadata
      const emirate = session.metadata?.emirate || 'dubai';
      
      // Update profile with subscription tier
      await db.update(profiles)
        .set({ 
          subscriptionTier: emirate,
          stripeCustomerId: session.customer as string
        })
        .where(eq(profiles.userId, userId));

      res.json({ 
        success: true, 
        subscriptionTier: emirate,
        message: "Subscription activated successfully" 
      });
    } catch (error: any) {
      console.error("Session verification error:", error);
      res.status(500).json({ message: error.message || "Verification failed" });
    }
  });

  // Customer portal for managing subscription
  app.post("/api/stripe/portal", isAuthenticated, async (req, res) => {
    try {
      const profile = await storage.getProfile(req.session.userId!);

      if (!profile?.stripeCustomerId) {
        return res.status(400).json({ message: "No subscription found" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${req.get("host")}`;
      
      const session = await stripe.billingPortal.sessions.create({
        customer: profile.stripeCustomerId,
        return_url: `${baseUrl}/profile`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Portal error:", error);
      res.status(500).json({ message: error.message || "Portal creation failed" });
    }
  });

  // === OPERATOR ROUTES ===
  
  // Middleware to check if user is a verified operator
  const isVerifiedOperator = async (req: any, res: any, next: any) => {
    const profile = await storage.getProfile(req.session.userId!);
    if (!profile?.isOperator || profile.subscriptionTier !== 'operator') {
      return res.status(403).json({ message: "Operator access required" });
    }
    if (!profile.operatorVerified) {
      return res.status(403).json({ message: "Your operator account is pending verification" });
    }
    next();
  };

  // Get operator dashboard stats
  app.get("/api/operator/stats", isAuthenticated, isVerifiedOperator, async (req, res) => {
    try {
      const stats = await storage.getOperatorStats(req.session.userId!);
      res.json(stats);
    } catch (error) {
      console.error("Operator stats error:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get all operator listings
  app.get("/api/operator/listings", isAuthenticated, isVerifiedOperator, async (req, res) => {
    try {
      const listings = await storage.getOperatorListings(req.session.userId!);
      res.json(listings);
    } catch (error) {
      console.error("Operator listings error:", error);
      res.status(500).json({ message: "Failed to fetch listings" });
    }
  });

  // Get operator's special offers
  app.get("/api/operator/offers", isAuthenticated, isVerifiedOperator, async (req, res) => {
    try {
      const offers = await storage.getOffers(req.session.userId!);
      res.json(offers);
    } catch (error) {
      console.error("Operator offers error:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Base Zod schema for offer fields (without refine, so partial() works)
  const offerBaseSchema = insertOfferSchema.extend({
    title: z.string().min(3).max(100),
    description: z.string().min(10).max(500),
    discountType: z.enum(['percentage', 'fixed_amount']),
    discountValue: z.number().int().positive().max(100),
    maxUsage: z.number().int().positive().optional().nullable(),
    validFrom: z.coerce.date(),
    validUntil: z.coerce.date(),
  });

  // Full validation schema with date refinement (for create)
  const offerValidationSchema = offerBaseSchema.refine(data => data.validUntil > data.validFrom, {
    message: "End date must be after start date"
  });

  // Schema for partial update (from base schema, so .partial() works)
  const offerUpdateSchema = offerBaseSchema.partial();

  // Create a new special offer
  app.post("/api/operator/offers", isAuthenticated, isVerifiedOperator, async (req, res) => {
    try {
      const validation = offerValidationSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ message: "Validation error", errors: validation.error.format() });
      }
      
      const data = validation.data;
      
      const offer = await storage.createOffer({
        operatorId: req.session.userId!,
        title: data.title,
        titleAr: data.titleAr,
        description: data.description,
        descriptionAr: data.descriptionAr,
        discountType: data.discountType,
        discountValue: data.discountValue,
        listingId: data.listingId || null,
        minDuration: data.minDuration,
        maxUsage: data.maxUsage,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        isActive: true,
      });
      
      res.status(201).json(offer);
    } catch (error) {
      console.error("Create offer error:", error);
      res.status(500).json({ message: "Failed to create offer" });
    }
  });

  // Update a special offer
  app.put("/api/operator/offers/:id", isAuthenticated, isVerifiedOperator, async (req, res) => {
    try {
      const offerId = Number(req.params.id);
      const offer = await storage.getOffer(offerId);
      
      if (!offer) {
        return res.status(404).json({ message: "Offer not found" });
      }
      
      if (offer.operatorId !== req.session.userId) {
        return res.status(403).json({ message: "You can only update your own offers" });
      }
      
      // Validate the update data
      const validation = offerUpdateSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Validation error", errors: validation.error.format() });
      }
      
      const updated = await storage.updateOffer(offerId, validation.data);
      res.json(updated);
    } catch (error) {
      console.error("Update offer error:", error);
      res.status(500).json({ message: "Failed to update offer" });
    }
  });

  // Delete a special offer
  app.delete("/api/operator/offers/:id", isAuthenticated, isVerifiedOperator, async (req, res) => {
    try {
      const offerId = Number(req.params.id);
      const offer = await storage.getOffer(offerId);
      
      if (!offer) {
        return res.status(404).json({ message: "Offer not found" });
      }
      
      if (offer.operatorId !== req.session.userId) {
        return res.status(403).json({ message: "You can only delete your own offers" });
      }
      
      await storage.deleteOffer(offerId);
      res.json({ message: "Offer deleted successfully" });
    } catch (error) {
      console.error("Delete offer error:", error);
      res.status(500).json({ message: "Failed to delete offer" });
    }
  });

  // Get active offers for a listing (public)
  app.get("/api/offers/active", async (req, res) => {
    try {
      const listingId = req.query.listingId ? Number(req.query.listingId) : undefined;
      const offers = await storage.getActiveOffers(listingId);
      res.json(offers);
    } catch (error) {
      console.error("Active offers error:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Zod schema for operator application validation
  const operatorApplicationSchema = z.object({
    businessName: z.string().min(3).max(100),
    tradeLicense: z.string().min(5).max(50),
  });

  // Apply to become an operator (pending verification - no access until approved)
  app.post("/api/operator/apply", isAuthenticated, async (req, res) => {
    try {
      const validation = operatorApplicationSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ message: "Validation error", errors: validation.error.format() });
      }
      
      const { businessName, tradeLicense } = validation.data;
      const userId = req.session.userId!;
      
      // Check if user already has a pending or verified operator status
      const existingProfile = await storage.getProfile(userId);
      if (existingProfile?.isOperator && existingProfile?.operatorVerified) {
        return res.status(400).json({ message: "You are already a verified operator" });
      }
      
      // Update profile with operator application info
      // isOperator stays false until admin verifies (prevents privilege escalation)
      await storage.updateProfile(userId, { 
        isOperator: false, // Stays false until admin approves
        operatorVerified: false,
        businessName,
        tradeLicense
      });
      
      res.json({ 
        message: "Application submitted. Your account will be verified within 24-48 hours.",
        status: "pending_verification"
      });
    } catch (error) {
      console.error("Operator application error:", error);
      res.status(500).json({ message: "Failed to submit application" });
    }
  });

  return httpServer;
}
