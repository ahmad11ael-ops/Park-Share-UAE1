import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// === PROFILES (Extending User Data) ===
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  phoneNumber: text("phone_number"),
  isOperator: boolean("is_operator").default(false),
  operatorVerified: boolean("operator_verified").default(false),
  businessName: text("business_name"),
  tradeLicense: text("trade_license"),
  subscriptionTier: text("subscription_tier").default("free"),
  subscriptionExpiry: timestamp("subscription_expiry"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("5.00"),
  reviewsCount: integer("reviews_count").default(0),
  bio: text("bio"),
}, (table) => ({
  userIdx: index("profile_user_idx").on(table.userId),
  tierIdx: index("profile_tier_idx").on(table.subscriptionTier),
  operatorIdx: index("profile_operator_idx").on(table.isOperator, table.operatorVerified),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

// === PARKING LISTINGS ===
export const parkingListings = pgTable("parking_listings", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  latitude: decimal("latitude").notNull(),
  longitude: decimal("longitude").notNull(),
  type: text("type").notNull(),
  size: text("size").notNull(),
  priceHourly: integer("price_hourly"),
  priceDaily: integer("price_daily"),
  priceMonthly: integer("price_monthly"),
  features: jsonb("features").$type<string[]>(),
  photos: jsonb("photos").$type<string[]>(),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  cityIdx: index("parking_city_idx").on(table.city),
  ownerIdx: index("parking_owner_idx").on(table.ownerId),
  availableIdx: index("parking_available_idx").on(table.isAvailable),
  locationIdx: index("parking_location_idx").on(table.latitude, table.longitude),
  priceIdx: index("parking_price_idx").on(table.priceHourly),
}));

export const parkingListingsRelations = relations(parkingListings, ({ one, many }) => ({
  owner: one(users, {
    fields: [parkingListings.ownerId],
    references: [users.id],
  }),
  bookings: many(bookings),
}));

// === BOOKINGS ===
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull().references(() => parkingListings.id),
  renterId: text("renter_id").notNull().references(() => users.id),
  ownerId: text("owner_id").notNull().references(() => users.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  totalPrice: integer("total_price").notNull(),
  status: text("status").notNull().default("pending"),
  paymentStatus: text("payment_status").default("pending_cash"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  renterIdx: index("booking_renter_idx").on(table.renterId),
  ownerIdx: index("booking_owner_idx").on(table.ownerId),
  listingIdx: index("booking_listing_idx").on(table.listingId),
  statusIdx: index("booking_status_idx").on(table.status),
  timeIdx: index("booking_time_idx").on(table.startTime, table.endTime),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  listing: one(parkingListings, {
    fields: [bookings.listingId],
    references: [parkingListings.id],
  }),
  renter: one(users, {
    fields: [bookings.renterId],
    references: [users.id],
  }),
  owner: one(users, {
    fields: [bookings.ownerId],
    references: [users.id],
  }),
}));

// === REVIEWS ===
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id),
  reviewerId: text("reviewer_id").notNull().references(() => users.id),
  revieweeId: text("reviewee_id").notNull().references(() => users.id),
  
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// === SPECIAL OFFERS (For Operators Only) ===
export const specialOffers = pgTable("special_offers", {
  id: serial("id").primaryKey(),
  operatorId: text("operator_id").notNull().references(() => users.id),
  listingId: integer("listing_id").references(() => parkingListings.id), // Optional: specific listing or all
  
  title: text("title").notNull(), // e.g., "Weekend Special"
  titleAr: text("title_ar"), // Arabic title
  description: text("description").notNull(),
  descriptionAr: text("description_ar"), // Arabic description
  
  discountType: text("discount_type").notNull(), // percentage, fixed_amount
  discountValue: integer("discount_value").notNull(), // e.g., 20 for 20% or 50 for 50 AED off
  
  minDuration: text("min_duration"), // hourly, daily, monthly - minimum booking duration
  maxUsage: integer("max_usage"), // Maximum number of times offer can be used
  currentUsage: integer("current_usage").default(0),
  
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until").notNull(),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const specialOffersRelations = relations(specialOffers, ({ one }) => ({
  operator: one(users, {
    fields: [specialOffers.operatorId],
    references: [users.id],
  }),
  listing: one(parkingListings, {
    fields: [specialOffers.listingId],
    references: [parkingListings.id],
  }),
}));

// === SCHEMAS (for API validation) ===
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, userId: true, rating: true, reviewsCount: true });
export const insertListingSchema = createInsertSchema(parkingListings).omit({ id: true, ownerId: true, createdAt: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, renterId: true, ownerId: true, status: true, paymentStatus: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, reviewerId: true, createdAt: true });
export const insertOfferSchema = createInsertSchema(specialOffers).omit({ id: true, operatorId: true, currentUsage: true, createdAt: true });

// === FULL SCHEMAS (for storage layer) ===
export const fullInsertProfileSchema = createInsertSchema(profiles).omit({ id: true });
export const fullInsertListingSchema = createInsertSchema(parkingListings).omit({ id: true, createdAt: true });
export const fullInsertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true });

// === TYPES ===
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type FullInsertProfile = z.infer<typeof fullInsertProfileSchema>;
export type Listing = typeof parkingListings.$inferSelect;
export type InsertListing = z.infer<typeof insertListingSchema>;
export type FullInsertListing = z.infer<typeof fullInsertListingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type FullInsertBooking = z.infer<typeof fullInsertBookingSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type SpecialOffer = typeof specialOffers.$inferSelect;
export type InsertOffer = z.infer<typeof insertOfferSchema>;

export type CreateListingRequest = InsertListing;
export type UpdateListingRequest = Partial<InsertListing>;
export type CreateBookingRequest = {
  listingId: number;
  startTime: string; // ISO string from frontend
  endTime: string;
  totalPrice: number;
};
