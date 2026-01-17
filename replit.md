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

### Mobile App (React Native + Expo) - NEW
Located in `/mobile` directory:
- **Framework**: React Native with Expo SDK 54
- **Navigation**: React Navigation (bottom tabs + stack)
- **State Management**: TanStack React Query
- **Maps**: react-native-maps
- **Authentication**: expo-auth-session with Replit OIDC
- **Storage**: expo-secure-store for tokens

**Key Mobile Directories:**
- `mobile/src/screens/` - All app screens (Home, Bookings, Pricing, Profile, etc.)
- `mobile/src/navigation/` - React Navigation setup
- `mobile/src/hooks/` - Custom hooks (useAuth, useListings, useBookings)
- `mobile/src/services/` - API client and service functions
- `mobile/src/theme/` - Colors, typography, spacing constants

**Running the Mobile App:**
```bash
cd mobile && npx expo start
```
Then scan the QR code with Expo Go app on your device.

### Web Frontend Architecture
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
- Custom authentication middleware via `server/auth.ts`

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` for main tables, `shared/models/auth.ts` for auth tables
- **Migrations**: Drizzle Kit with `db:push` command

**Core Tables:**
- `users` - User credentials (email, hashed password, name, phone)
- `sessions` - Session storage for auth
- `profiles` - Extended user data (phone, subscription tier, ratings)
- `parking_listings` - Parking space details with geolocation
- `bookings` - Rental reservations between users
- `reviews` - User reviews and ratings

### Authentication
- **Provider**: Custom email/password authentication
- **Password Hashing**: bcryptjs with 10 salt rounds
- **Session Store**: PostgreSQL via connect-pg-simple
- **Pattern**: Express-session with custom middleware
- **Protected Routes**: `isAuthenticated` middleware checks `req.session.userId`
- **API Endpoints**:
  - `POST /api/auth/register` - Create new user account
  - `POST /api/auth/login` - Authenticate user
  - `POST /api/auth/logout` - End session
  - `GET /api/auth/me` - Get current user

### Payment Processing
- **Provider**: Stripe (via Replit Stripe connector)
- **Use Case**: Owner subscription payments only (not rental payments)
- **Integration**: `stripe-replit-sync` package for webhook management
- **Webhook Handling**: Automatic schema sync and managed webhooks

### Subscription Enforcement
- **Listing Creation**: Only users with valid subscriptions can add listings
- **Individual Tiers**: dubai, sharjah, abudhabi, northern - requires subscriptionExpiry set and not expired
- **Operators**: Must have isOperator=true, operatorVerified=true, AND subscriptionTier='operator'
- **Server-side Check**: POST /api/listings validates subscription before allowing creation
- **Frontend Check**: AddListing.tsx shows subscription-required message if not subscribed

## External Dependencies

### Third-Party Services
- **Replit Auth**: User authentication via OpenID Connect
- **Stripe**: Subscription billing for parking owners
- **OpenStreetMap**: Map tiles via Leaflet (web) / react-native-maps (mobile)

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `@tanstack/react-query`: Server state management
- `leaflet`: Interactive maps (web)
- `react-native-maps`: Interactive maps (mobile)
- `framer-motion`: Animations (web)
- `zod`: Runtime validation
- `passport` / `openid-client`: Authentication
- `stripe` / `stripe-replit-sync`: Payment processing
- `expo`: Mobile app framework
- `@react-navigation/native`: Mobile navigation

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Express session secret
- `REPL_ID`: Replit environment identifier
- `ISSUER_URL`: OIDC issuer (defaults to Replit)
- `REPLIT_DOMAINS`: For Stripe webhook configuration
- `EXPO_PUBLIC_API_URL`: Backend API URL for mobile app

## Recent Changes (January 2026)

### Booking Approval & Owner Contact (NEW)
- **Approval Workflow**: Bookings now require owner approval (pending → approved/rejected)
- **Owner Contact**: Renters can view and call owner's phone number to confirm bookings
- **Owner Dashboard**: New "Booking Requests" tab for owners to manage incoming requests
- **API Endpoints**: `/api/bookings/owner`, `/api/bookings/:id/status`, `/api/listings/:id/owner-contact`

### Bilingual Support (EN/AR) (NEW)
- **Arabic Language**: Full Arabic translation with RTL layout support
- **Language Switcher**: Button with visible text labels ("العربية" / "English") in header
- **Auto-detection**: Device language detected on first visit (navigator.language)
- **i18n System**: React Context-based with localStorage persistence ('parkshare-language')
- **RTL Layout**: Automatic direction change when Arabic is selected (document.dir)
- **Unauthenticated Header**: Logo, language switcher, and login button for all users
- **Translation Files**: All strings in client/src/lib/i18n.tsx with EN and AR dictionaries

### Mobile App
- **React Native + Expo**: Complete mobile app implementation
- **Screens**: Home (map), Bookings, Pricing, Profile, Login, Add Listing
- **Maps**: react-native-maps with price markers
- **Navigation**: Bottom tabs + stack navigation
- **Styling**: Custom theme matching web design (Deep Teal + Coral Orange)
- **Ready for App Store**: Configured for iOS and Android builds

### App Store Preparation (NEW)
- **Error Handling**: ErrorBoundary component wraps entire app for graceful crash recovery
- **SEO Optimization**: Complete Open Graph and Twitter Card meta tags for social sharing
- **PWA Support**: manifest.json with app icons, theme colors, and standalone display
- **Accessibility**: DialogDescription added to all modal dialogs for screen readers
- **Navigation**: Waze and Google Maps buttons for instant directions to parking spots
- **Data Integrity**: All test IDs added for automated testing coverage

### Web App Fixes
- **Interactive Map**: Fixed z-index issues with Leaflet map
- **Mobile Layout**: Fixed map overlapping bottom navigation
- **Stripe Integration**: Products auto-created on startup
- **Pricing Page**: Dynamic prices from Stripe API

### Color Palette
- Primary: Deep Teal (#0D7377)
- Secondary: Coral Orange (#FF8552)

### Key Routes (Web)
- `/` - Landing page (unauthenticated) + Home map view (authenticated)
- `/pricing` - Subscription plans for parking owners
- `/bookings` - View and manage bookings
- `/profile` - User profile management
- `/add-listing` - Create new parking listing
- `/subscription/success` - Subscription confirmation page

### Operator Dashboard (NEW)
- **For Licensed Operators Only**: Municipality-approved parking facility managers
- **Subscription**: AED 499/month for unlimited listings
- **Features**:
  - Stats overview (total listings, active bookings, monthly revenue)
  - Listings management (all operator's parking spaces)
  - Special offers CRUD (promotions, discounts for specific listings or all)
  - Revenue analytics (coming soon)
- **Verification Workflow**: Operators must apply with trade license, admin verifies before access
- **Security**:
  - `isVerifiedOperator` middleware requires both isOperator=true AND operatorVerified=true
  - Zod validation on all offer endpoints
  - No privilege escalation via /api/operator/apply (stays isOperator=false until admin approves)
- **API Endpoints**:
  - `/api/operator/stats` - Dashboard statistics
  - `/api/operator/listings` - Operator's listings
  - `/api/operator/offers` - Special offers CRUD
  - `/api/operator/apply` - Submit operator application

### Demo Data
- 3 sample listings in Dubai Marina, Downtown Dubai, and Sharjah
- Uses Unsplash images for parking photos

## Publishing to App Store

To publish the mobile app to Apple App Store:
1. Ensure you have an Apple Developer account ($99/year)
2. Run `cd mobile && npx eas build --platform ios`
3. Use Replit's publishing pane to submit to TestFlight
4. Submit to App Store review from App Store Connect
