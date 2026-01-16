import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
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
  emiratesId: text("emirates_id"), // Stored securely, not displayed publicly
  emiratesIdVerified: boolean("emirates_id_verified").default(false), // Verification status
  emiratesIdSubmittedAt: timestamp("emirates_id_submitted_at"), // When ID was submitted
  isOperator: boolean("is_operator").default(false), // For investment lots
  subscriptionTier: text("subscription_tier").default("free"), // free, basic, premium, operator
  subscriptionExpiry: timestamp("subscription_expiry"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("5.00"),
  reviewsCount: integer("reviews_count").default(0),
  bio: text("bio"),
});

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
  title: text("title").notNull(), // e.g., "Covered Parking in Marina"
  description: text("description").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(), // Dubai, Sharjah, etc.
  latitude: decimal("latitude").notNull(),
  longitude: decimal("longitude").notNull(),
  type: text("type").notNull(), // Covered, Open-air, Basement
  size: text("size").notNull(), // Compact, Standard, Large
  
  // Pricing
  priceHourly: integer("price_hourly"), // in AED
  priceDaily: integer("price_daily"),
  priceMonthly: integer("price_monthly"),
  
  features: jsonb("features").$type<string[]>(), // ["CCTV", "24/7 Access", "EV Charging"]
  photos: jsonb("photos").$type<string[]>(), // URLs
  
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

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
  ownerId: text("owner_id").notNull().references(() => users.id), // Denormalized for easy queries
  
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  totalPrice: integer("total_price").notNull(), // in AED
  
  status: text("status").notNull().default("pending"), // pending, approved, rejected, completed, cancelled
  paymentStatus: text("payment_status").default("pending_cash"), // cash_pending, paid_cash
  
  createdAt: timestamp("created_at").defaultNow(),
});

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

// === SCHEMAS (for API validation) ===
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, userId: true, rating: true, reviewsCount: true });
export const insertListingSchema = createInsertSchema(parkingListings).omit({ id: true, ownerId: true, createdAt: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, renterId: true, ownerId: true, status: true, paymentStatus: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, reviewerId: true, createdAt: true });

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

export type CreateListingRequest = InsertListing;
export type UpdateListingRequest = Partial<InsertListing>;
export type CreateBookingRequest = {
  listingId: number;
  startTime: string; // ISO string from frontend
  endTime: string;
  totalPrice: number;
};
