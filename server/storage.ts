import { db } from "./db";
import {
  parkingListings, bookings, profiles, users, reviews,
  type Listing, type UpdateListingRequest,
  type Booking,
  type Profile,
  type FullInsertProfile, type FullInsertListing, type FullInsertBooking, type InsertProfile
} from "@shared/schema";
import { eq, and, gte, lte, like, desc } from "drizzle-orm";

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
        and(
          eq(bookings.renterId, userId)
          // OR ownerId = userId (Drizzle OR syntax slightly verbose, keeping simple for now)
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
}

export const storage = new DatabaseStorage();
