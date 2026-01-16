# 급상승 레이더 - 다나와 자동차 판매실적

## Overview

This is a car sales analytics dashboard that tracks "surge" models from Danawa (다나와) auto sales data. The application displays month-over-month changes in vehicle sales for both domestic (국산) and import (수입) vehicles in Korea, calculating a "surge score" to identify rapidly rising models.

The dashboard provides:
- Monthly sales data comparison with previous periods
- Filtering by minimum sales volume and new entry exclusion
- Domestic vs import vehicle toggle
- Visual ranking of top performing models with score-based ordering
- Direct links to original Danawa source pages

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite with React plugin

The frontend follows a simple page-based structure with reusable components. The main dashboard (`client/src/pages/dashboard.tsx`) handles filter state locally and fetches data via React Query.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: RESTful endpoints under `/api/`

Key endpoints:
- `GET /api/radar/:month/:nation` - Fetches surge model data for a specific month and nation type
- `GET /api/months` - Returns available months

### Data Layer
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema Location**: `shared/schema.ts` using Zod for validation
- **Current Storage**: In-memory storage (`MemStorage` class in `server/storage.ts`)
- **Database Config**: Drizzle config ready for PostgreSQL via `DATABASE_URL` environment variable

The storage interface (`IStorage`) is abstracted, allowing easy swap from memory to database persistence.

### Data Scraping Strategy
The application is designed to fetch data from Danawa auto sales pages:
- Domestic: `https://auto.danawa.com/auto/?Month=YYYY-MM-00&Nation=domestic&Tab=Model&Work=record`
- Import: `https://auto.danawa.com/auto/?Month=YYYY-MM-00&Nation=export&Tab=Model&Work=record`

Currently uses mock data generation (`server/danawa-scraper.ts`) with realistic Korean car brands and models.

### Scoring Algorithm
Models are ranked by a composite "surge score" based on:
- Month-over-month absolute change (momAbs)
- Month-over-month percentage change (momPct)
- Rank position change from previous month
- Minimum sales threshold filtering (default: 300 units)

### Shared Code
The `shared/` directory contains Zod schemas used by both frontend and backend:
- `Nation` type: "domestic" | "export"
- `RadarModel`: Individual car model with sales metrics
- `RadarData`: Container for models with metadata

## External Dependencies

### Database
- **PostgreSQL**: Configured via Drizzle ORM (requires `DATABASE_URL` environment variable)
- **Session Store**: connect-pg-simple for PostgreSQL session storage

### UI Dependencies
- **Radix UI**: Comprehensive set of accessible component primitives
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel component
- **cmdk**: Command palette component
- **date-fns**: Date manipulation

### Build & Development
- **Vite**: Frontend bundling with HMR
- **esbuild**: Server bundling for production
- **Replit Plugins**: Development banner, cartographer, and runtime error overlay for Replit environment

### Data Source
- **Danawa Auto**: Korean car sales data aggregator (KAMA/KAIDA based)
- Data updates: Domestic on 1st of month, imports around 15th

## Netlify Deployment

### Project Structure for Netlify
```
netlify/
  functions/
    api.ts          # Express app wrapped for serverless
netlify.toml        # Netlify configuration
```

### Configuration
The `netlify.toml` file configures:
- Build command: Vite frontend build + esbuild function compilation
- Functions directory: `netlify/functions`
- Publish directory: `dist/public`
- Redirects: API routes (`/api/*`) → Netlify Functions
- Node bundler: esbuild with external modules (express, serverless-http)

### Deployment Steps
1. Connect the repository to Netlify
2. Set build command: (already configured in netlify.toml)
3. Set publish directory: `dist/public`
4. Deploy

### API Endpoints on Netlify
- `GET /api/radar/:month/:nation` → `/.netlify/functions/api/radar/:month/:nation`
- `POST /api/radar/refresh` → `/.netlify/functions/api/radar/refresh`
- `GET /api/months` → `/.netlify/functions/api/months`

### Note
The Netlify function (`netlify/functions/api.ts`) is a self-contained Express app with all logic included. This is required because Netlify Functions bundle each function separately.