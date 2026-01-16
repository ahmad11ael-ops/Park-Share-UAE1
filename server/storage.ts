import { db } from "./db";
import {
  parkingListings, bookings, profiles, users, reviews, specialOffers,
  type Listing, type UpdateListingRequest,
  type Booking,
  type Profile,
  type SpecialOffer, type InsertOffer,
  type FullInsertProfile, type FullInsertListing, type FullInsertBooking, type InsertProfile
} from "@shared/schema";
import { eq, and, gte, lte, like, desc, or, sql } from "drizzle-orm";

export interface IStorage {
  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: FullInsertProfile): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile>;

  // Listings
  getListings(filters?: { city?: string; minPrice?: number; maxPrice?: number; type?: string }): Promise<Listing[]>;
  getListing(id: number): Promise<Listing | undefined>;
  createListing(listing: FullInsertListing): Promise<Listing>;
  updateListing(id: number, updates: UpdateListingRequest): Promise<Listing>;
  deleteListing(id: number): Promise<void>;

  // Bookings
  getBookings(userId: string): Promise<(Booking & { listing: Listing | null })[]>;
  getOwnerBookings(ownerId: string): Promise<(Booking & { listing: Listing | null })[]>;
  getBooking(id: number): Promise<Booking | undefined>;
  createBooking(booking: FullInsertBooking): Promise<Booking>;
  updateBookingStatus(id: number, status: string): Promise<Booking | undefined>;
  cancelBooking(id: number): Promise<Booking | undefined>;

  // Operator Features
  getOperatorListings(operatorId: string): Promise<Listing[]>;
  getOperatorStats(operatorId: string): Promise<{ totalListings: number; totalBookings: number; pendingBookings: number; revenue: number }>;
  
  // Special Offers
  getOffers(operatorId: string): Promise<SpecialOffer[]>;
  getOffer(id: number): Promise<SpecialOffer | undefined>;
  createOffer(offer: InsertOffer & { operatorId: string }): Promise<SpecialOffer>;
  updateOffer(id: number, updates: Partial<InsertOffer>): Promise<SpecialOffer | undefined>;
  deleteOffer(id: number): Promise<void>;
  getActiveOffers(listingId?: number): Promise<SpecialOffer[]>;
}

export class DatabaseStorage implements IStorage {
  // === PROFILES ===
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async createProfile(profile: FullInsertProfile): Promise<Profile> {
    const [newProfile] = await db.insert(profiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile> {
    const [updated] = await db.update(profiles)
      .set(updates)
      .where(eq(profiles.userId, userId))
      .returning();
    return updated;
  }

  // === LISTINGS ===
  async getListings(filters?: { city?: string; minPrice?: number; maxPrice?: number; type?: string }): Promise<Listing[]> {
    const conditions = [eq(parkingListings.isAvailable, true)];

    if (filters) {
      if (filters.city) conditions.push(like(parkingListings.city, `%${filters.city}%`));
      if (filters.type) conditions.push(eq(parkingListings.type, filters.type));
      if (filters.minPrice) conditions.push(gte(parkingListings.priceHourly, filters.minPrice));
      if (filters.maxPrice) conditions.push(lte(parkingListings.priceHourly, filters.maxPrice));
    }

    return await db.select()
      .from(parkingListings)
      .where(and(...conditions))
      .orderBy(desc(parkingListings.createdAt));
  }

  async getListing(id: number): Promise<Listing | undefined> {
    const [listing] = await db.select().from(parkingListings).where(eq(parkingListings.id, id));
    return listing;
  }

  async createListing(listing: FullInsertListing): Promise<Listing> {
    const [newListing] = await db.insert(parkingListings).values(listing as any).returning();
    return newListing;
  }

  async updateListing(id: number, updates: UpdateListingRequest): Promise<Listing> {
    const [updated] = await db.update(parkingListings)
      .set(updates as any)
      .where(eq(parkingListings.id, id))
      .returning();
    return updated;
  }

  async deleteListing(id: number): Promise<void> {
    await db.delete(parkingListings).where(eq(parkingListings.id, id));
  }

  // === BOOKINGS ===
  async getBookings(userId: string): Promise<(Booking & { listing: Listing | null })[]> {
    // Get bookings where user is renter OR owner
    const userBookings = await db.select().from(bookings)
      .where(
        or(
          eq(bookings.renterId, userId),
          eq(bookings.ownerId, userId)
        )
      )
      .orderBy(desc(bookings.startTime));
    
    // Enrich with listing data manually or via join
    // Doing a manual fetch for simplicity to match return type
    const results = [];
    for (const booking of userBookings) {
      const listing = await this.getListing(booking.listingId);
      results.push({ ...booking, listing: listing || null });
    }
    return results;
  }

  async getOwnerBookings(ownerId: string): Promise<(Booking & { listing: Listing | null })[]> {
    const ownerBookings = await db.select().from(bookings)
      .where(eq(bookings.ownerId, ownerId))
      .orderBy(desc(bookings.createdAt));
    
    const results = [];
    for (const booking of ownerBookings) {
      const listing = await this.getListing(booking.listingId);
      results.push({ ...booking, listing: listing || null });
    }
    return results;
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async createBooking(booking: FullInsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async updateBookingStatus(id: number, status: string): Promise<Booking | undefined> {
    const [updated] = await db.update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  async cancelBooking(id: number): Promise<Booking | undefined> {
    const [cancelled] = await db.update(bookings)
      .set({ status: "cancelled" })
      .where(eq(bookings.id, id))
      .returning();
    return cancelled;
  }

  // === OPERATOR FEATURES ===
  async getOperatorListings(operatorId: string): Promise<Listing[]> {
    return await db.select()
      .from(parkingListings)
      .where(eq(parkingListings.ownerId, operatorId))
      .orderBy(desc(parkingListings.createdAt));
  }

  async getOperatorStats(operatorId: string): Promise<{ totalListings: number; totalBookings: number; pendingBookings: number; revenue: number }> {
    const listings = await db.select().from(parkingListings).where(eq(parkingListings.ownerId, operatorId));
    const allBookings = await db.select().from(bookings).where(eq(bookings.ownerId, operatorId));
    
    const totalListings = listings.length;
    const totalBookings = allBookings.length;
    const pendingBookings = allBookings.filter(b => b.status === 'pending').length;
    const revenue = allBookings
      .filter(b => b.status === 'approved' || b.status === 'completed')
      .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    
    return { totalListings, totalBookings, pendingBookings, revenue };
  }

  // === SPECIAL OFFERS ===
  async getOffers(operatorId: string): Promise<SpecialOffer[]> {
    return await db.select()
      .from(specialOffers)
      .where(eq(specialOffers.operatorId, operatorId))
      .orderBy(desc(specialOffers.createdAt));
  }

  async getOffer(id: number): Promise<SpecialOffer | undefined> {
    const [offer] = await db.select().from(specialOffers).where(eq(specialOffers.id, id));
    return offer;
  }

  async createOffer(offer: InsertOffer & { operatorId: string }): Promise<SpecialOffer> {
    const [newOffer] = await db.insert(specialOffers).values(offer as any).returning();
    return newOffer;
  }

  async updateOffer(id: number, updates: Partial<InsertOffer>): Promise<SpecialOffer | undefined> {
    const [updated] = await db.update(specialOffers)
      .set(updates as any)
      .where(eq(specialOffers.id, id))
      .returning();
    return updated;
  }

  async deleteOffer(id: number): Promise<void> {
    await db.delete(specialOffers).where(eq(specialOffers.id, id));
  }

  async getActiveOffers(listingId?: number): Promise<SpecialOffer[]> {
    const now = new Date();
    const conditions = [
      eq(specialOffers.isActive, true),
      lte(specialOffers.validFrom, now),
      gte(specialOffers.validUntil, now)
    ];
    
    if (listingId) {
      conditions.push(eq(specialOffers.listingId, listingId));
    }
    
    return await db.select()
      .from(specialOffers)
      .where(and(...conditions));
  }
}

export const storage = new DatabaseStorage();
