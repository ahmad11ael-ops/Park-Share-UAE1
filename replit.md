# ParkShare UAE

## Overview

ParkShare UAE is a peer-to-peer parking rental marketplace that connects parking space owners with renters across the UAE. The platform operates on a cash-based payment model between users, with owners paying monthly subscriptions to list their parking spaces while renters use the platform for free.

**Key Business Model:**
- Individual parking owners pay location-based monthly subscriptions (AED 49-79/month)
- Parking operators pay flat AED 499/month for unlimited listings
- All rental payments are cash-based, directly between owner and renter
- Stripe handles subscription payments for listing services

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite with custom plugins for Replit integration
- **Maps**: Leaflet for interactive parking location maps
- **Animations**: Framer Motion for page transitions

**Key Frontend Patterns:**
- Custom hooks for data fetching (`use-auth`, `use-listings`, `use-bookings`, `use-profiles`)
- Type-safe API contracts shared between frontend and backend via `@shared/routes`
- Component-based UI with shadcn/ui primitives (Radix UI underneath)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints with Zod validation
- **Session Management**: Express session with PostgreSQL store (connect-pg-simple)

**Key Backend Patterns:**
- Storage abstraction layer (`IStorage` interface in `server/storage.ts`)
- Centralized route definitions in `shared/routes.ts` with input/output schemas
- Authentication middleware via Replit Auth integration

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` for main tables, `shared/models/auth.ts` for auth tables
- **Migrations**: Drizzle Kit with `db:push` command

**Core Tables:**
- `users` - Authentication and basic user info (Replit Auth managed)
- `sessions` - Session storage for auth
- `profiles` - Extended user data (phone, subscription tier, ratings)
- `parking_listings` - Parking space details with geolocation
- `bookings` - Rental reservations between users
- `reviews` - User reviews and ratings

### Authentication
- **Provider**: Replit Auth (OpenID Connect)
- **Session Store**: PostgreSQL via connect-pg-simple
- **Pattern**: Passport.js with OIDC strategy
- **Protected Routes**: `isAuthenticated` middleware for API endpoints

### Payment Processing
- **Provider**: Stripe (via Replit Stripe connector)
- **Use Case**: Owner subscription payments only (not rental payments)
- **Integration**: `stripe-replit-sync` package for webhook management
- **Webhook Handling**: Automatic schema sync and managed webhooks

## External Dependencies

### Third-Party Services
- **Replit Auth**: User authentication via OpenID Connect
- **Stripe**: Subscription billing for parking owners
- **OpenStreetMap**: Map tiles via Leaflet

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `@tanstack/react-query`: Server state management
- `leaflet`: Interactive maps
- `framer-motion`: Animations
- `zod`: Runtime validation
- `passport` / `openid-client`: Authentication
- `stripe` / `stripe-replit-sync`: Payment processing

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Express session secret
- `REPL_ID`: Replit environment identifier
- `ISSUER_URL`: OIDC issuer (defaults to Replit)
- `REPLIT_DOMAINS`: For Stripe webhook configuration

## Recent Changes (January 2026)

### Completed Features
- **Interactive Map**: Leaflet-based map with custom price markers (AED prices displayed)
- **Booking Flow**: Modal-based booking with date/time selection
- **Stripe Subscriptions**: Owner subscription payments with emirate-based pricing
- **Pricing Page**: 4 subscription tiers (Dubai AED 79, Sharjah AED 59, Abu Dhabi AED 69, Operator AED 499)
- **Subscription Success**: Post-payment success page with redirect to add listing

### Color Palette
- Primary: Deep Teal (#0D7377)
- Secondary: Coral Orange (#FF8552)

### Key Routes
- `/` - Landing page (unauthenticated) + Home map view (authenticated)
- `/pricing` - Subscription plans for parking owners
- `/bookings` - View and manage bookings
- `/profile` - User profile management
- `/add-listing` - Create new parking listing
- `/subscription/success` - Subscription confirmation page

### Demo Data
- 3 sample listings in Dubai Marina, Downtown Dubai, and Sharjah
- Uses Unsplash images for parking photos