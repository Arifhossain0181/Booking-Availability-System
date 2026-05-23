Multi-Tenant Resource Booking & Availability System
A backend system for managing shared resource bookings across multiple organizations with timezone-aware scheduling, booking conflict prevention, and dynamic availability generation.

Tech Stack


TypeScript


Node.js


Express.js


MongoDB + Mongoose


Zod


Luxon


JWT Authentication


bcryptjs



Features


Multi-tenant organization isolation


JWT authentication & role-based authorization


Resource management


Booking conflict prevention


Dynamic availability slot generation


Timezone-aware scheduling


Buffer-time support


Zod validation


Centralized error handling


Optimized MongoDB indexes



Installation
npm install
Create .env
PORT=5000MONGODB_URL=your_mongodb_urlJWT_SECRET=your_secret
Run project:
npm run dev

API Endpoints
Auth


POST /api/auth/register


POST /api/auth/login


Resources


GET /api/resources


POST /api/resources


Bookings


POST /api/bookings


GET /api/bookings


Availability


GET /api/bookings/availability



Availability Engine
The system:


checks working hours


validates booking duration


applies resource buffer time


prevents overlapping bookings


generates valid available slots dynamically



Multi-Tenant Protection
Every query uses orgId from JWT token to ensure organizations cannot access each other’s data.

Timezone Handling
All times are stored in UTC and converted using Luxon based on organization timezone.

Security


JWT authentication


Password hashing with bcryptjs


Role-based access control


Zod request validation


Helmet security headers



Run Tests
npm run test