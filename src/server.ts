import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
// @ts-ignore
import cookieParser from 'cookie-parser';
import { connectDB } from './config/database';
import errorHandler from './utilits/ErrorHandler';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './modules/auth/auth.routes';
import bookingRoutes from './modules/bookings/booking.route';
import orgRoutes from './modules/organization/org.route';
import resourceRoutes from './modules/resource/resource.route';

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB().catch((error: Error) => {
    console.error('Failed to connect to database:', error);
    process.exit(1);
});

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true, // Allow credentials (cookies)
}));
app.use(cookieParser()); // Parse cookies
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.get('/', (req: any, res: any) => {
    res.json({ message: 'Booking System API - Multi-Tenant Resource Booking Engine' });
});

// Auth Routes
app.use('/api/auth', authRoutes);

// Booking Routes (protected)
app.use('/api/bookings', bookingRoutes);

// Organization Routes (protected)
app.use('/api/organizations', orgRoutes);

// Resource Routes (protected)
app.use('/api/resources', resourceRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
