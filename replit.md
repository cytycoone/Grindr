# Overview

This is a Node.js web application built with Express that provides user authentication functionality. The application serves static HTML content from the `www.grindr.com` directory and implements a secure authentication system with session management, CSRF protection, and password hashing.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Backend Framework
- **Express.js**: The application uses Express as its web server framework, running on Node.js with ES6 module syntax
- **Port Configuration**: Defaults to port 5000, configurable via environment variable
- **Static File Serving**: Serves static HTML files from the `www.grindr.com` directory

## Authentication System
- **Password Security**: Uses bcrypt for password hashing with 10 salt rounds
- **User Registration**: Supports email-based registration with optional first and last names
- **Login Mechanism**: Email and password authentication with password verification
- **Session Management**: User ID stored in session after successful authentication

## Session Management
- **PostgreSQL Session Store**: Uses `connect-pg-simple` to store sessions in PostgreSQL database
- **Session Configuration**: 
  - 7-day session duration
  - HTTP-only cookies for security
  - Secure cookies enabled in production
  - SameSite 'lax' attribute for CSRF defense
  - Session secret configurable via `SESSION_SECRET` environment variable

## CSRF Protection
- **Custom Implementation**: Synchronizer token pattern using custom middleware in `server/csrf.js` (csurf package is deprecated)
- **Token Generation**: Cryptographically secure random tokens using crypto.randomBytes(32)
- **Token Storage**: CSRF tokens stored server-side in user session
- **Token Endpoint**: `/api/csrf-token` endpoint provides tokens to frontend
- **Verification**: Tokens verified via `x-csrf-token` header or `_csrf` body parameter on all POST/PUT/DELETE requests
- **Method Exemption**: GET, HEAD, and OPTIONS requests bypass CSRF verification
- **Frontend Integration**: JavaScript automatically fetches and includes tokens in all state-changing requests
- **Defense-in-Depth**: Combined with sameSite='lax' cookie attribute for comprehensive CSRF protection

## Database Architecture
- **PostgreSQL**: Primary database using the `pg` driver
- **Connection**: Database URL configured via `DATABASE_URL` environment variable
- **Schema Design**:
  - **Users Table**: Stores user credentials and profile information (id, email, password_hash, first_name, last_name, created_at, updated_at)
  - **Session Table**: Stores Express session data (sid, sess, expire)
  - Email uniqueness enforced via unique constraint

## Middleware Stack
- **Body Parsing**: JSON and URL-encoded request body parsing
- **Session Middleware**: Applied globally for all routes
- **CSRF Protection**: Applied globally with method-based exemptions
- **Authentication Guard**: `requireAuth` middleware for protecting routes (implementation incomplete in provided code)

## Security Considerations
- **Password Storage**: Never stores plain-text passwords; uses bcrypt hashing
- **Password Hash Exclusion**: Password hashes excluded from API responses
- **Production Warnings**: Logs warning if SESSION_SECRET not set in production
- **Database Initialization**: Automatic table creation on startup

# External Dependencies

## NPM Packages
- **bcrypt** (^5.1.1): Password hashing and verification
- **body-parser** (^1.20.2): Request body parsing middleware
- **connect-pg-simple** (^9.0.1): PostgreSQL session store for Express
- **csurf** (^1.11.0): CSRF protection package (deprecated; custom implementation used instead)
- **express** (^4.18.2): Web application framework
- **express-session** (^1.17.3): Session management middleware
- **pg** (^8.11.3): PostgreSQL client for Node.js

## Database
- **PostgreSQL**: Required for user data and session storage via `DATABASE_URL` environment variable

## Third-Party Services
- **Google Tag Manager**: Analytics tracking (GTM-N8H7NKPC)
- **Ketch**: Cookie consent management platform
- **Finsweet Attributes**: Rich text attributes library
- **TrustArc**: Privacy policy management (trust center integration)
- **External Assets**: CDN-hosted JavaScript and CSS from `assets.grindr.com`

## Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required)
- `SESSION_SECRET`: Session encryption secret (required in production)
- `PORT`: Server port (optional, defaults to 5000)
- `NODE_ENV`: Environment mode (affects cookie security settings)