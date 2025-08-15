# Overview

JobTracker Pro is a comprehensive job management application designed for cleaning service companies. The system manages employees, jobs, equipment, and comments through a modern full-stack web application. It features a React-based frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **UI Components**: shadcn/ui component library based on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints with proper HTTP status codes
- **Validation**: Zod schemas for request/response validation
- **Error Handling**: Centralized error handling middleware
- **Development**: Hot reload with Vite integration for full-stack development

## Data Layer
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Validation**: Drizzle-Zod integration for automatic schema validation

## Core Data Models
- **Employees**: User management with roles, status tracking, and contact information
- **Jobs**: Work order management with scheduling, assignment, and status tracking
- **Equipment**: Asset management with availability status and job assignments
- **Comments**: Employee feedback and notes system

## Authentication & Security
- Session-based authentication (infrastructure prepared but not fully implemented)
- CORS and security headers configured
- Environment-based configuration management

## Build & Deployment
- **Development**: Concurrent frontend/backend development with Vite
- **Build**: Separate frontend (Vite) and backend (esbuild) build processes
- **Production**: Node.js server serving static frontend assets
- **Type Safety**: Shared TypeScript types between frontend and backend

# External Dependencies

## Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Database toolkit and query builder
- **connect-pg-simple**: PostgreSQL session store

## UI & Styling
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **Vaul**: Drawer component library

## Development & Build Tools
- **Vite**: Frontend build tool and development server
- **esbuild**: Backend bundling for production
- **TypeScript**: Static type checking
- **Replit Integration**: Development environment optimizations

## State & Data Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management
- **Zod**: Schema validation and type inference
- **date-fns**: Date manipulation utilities

## Development Quality
- **PostCSS**: CSS processing with Autoprefixer
- **ESLint**: Code linting (configured via Replit)
- **Prettier**: Code formatting (configured via Replit)