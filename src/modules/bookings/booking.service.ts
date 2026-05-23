import { DateTime } from 'luxon';
import { Booking } from '../../models/booking.model';
import { Resource } from '../../models/resource.model';
import { Organization } from '../../models/org.model';
import { APPError } from '../../utilits/APPError';
import mongoose from 'mongoose';

export interface CreateBookingInput {
    resourceId: string;
    title: string;
    startTime: string; // ISO string
    endTime: string; // ISO string
}

export const bookingService = {
    async create(orgId: string, userId: string, input: CreateBookingInput) {
        // Validate organization exists
        const org = await Organization.findById(orgId);
        if (!org) {
            throw new APPError('Organization not found', 404);
        }

        // Validate resource exists and belongs to organization
        const resource = await Resource.findOne({ _id: input.resourceId, orgId });
        if (!resource || !resource.isActive) {
            throw new APPError('Resource not found in this organization', 404);
        }

        // Parse times in UTC
        const startDT = DateTime.fromISO(input.startTime, { zone: 'utc' });
        const endDT = DateTime.fromISO(input.endTime, { zone: 'utc' });

        if (!startDT.isValid || !endDT.isValid) {
            throw new APPError('Invalid date/time format', 400);
        }

        if (startDT >= endDT) {
            throw new APPError('Start time must be before end time', 400);
        }

        // Convert to organization timezone for business logic validation
        const startInOrgTZ = startDT.setZone(org.timezone);
        const endInOrgTZ = endDT.setZone(org.timezone);
        const nowInOrgTZ = DateTime.now().setZone(org.timezone);

        // No past bookings
        if (startInOrgTZ < nowInOrgTZ) {
            throw new APPError('Cannot book in the past', 400);
        }

        // Check booking policy constraints
        if (org.bookingPolicy) {
            const policy = org.bookingPolicy;
            const durationMinutes = endDT.diff(startDT, 'minutes').minutes;

            // Duration validation
            if (durationMinutes < (policy.minDurationMinutes ?? 30)) {
                throw new APPError(
                    `Booking duration must be at least ${policy.minDurationMinutes ?? 30} minutes`,
                    400
                );
            }

            if (durationMinutes > (policy.maxDurationMinutes ?? 120)) {
                throw new APPError(
                    `Booking duration cannot exceed ${policy.maxDurationMinutes ?? 120} minutes`,
                    400
                );
            }

            // Advance booking window
            const maxDate = nowInOrgTZ.plus({ days: policy.maxAdvanceBookingDays ?? 30 });
            if (startInOrgTZ > maxDate) {
                throw new APPError(
                    `Bookings can only be made up to ${policy.maxAdvanceBookingDays ?? 30} days in advance`,
                    400
                );
            }
        }

        // Check working hours if defined
        if (org.workingHours) {
            const wh = org.workingHours;
            const [startHH, startMM] = wh.start.split(':').map(Number);
            const [endHH, endMM] = wh.end.split(':').map(Number);

            // Validate cross-day bookings: start and end must be on same day
            if (startInOrgTZ.toISODate() !== endInOrgTZ.toISODate()) {
                throw new APPError('Booking cannot span multiple days', 400);
            }

            const workStart = startInOrgTZ.set({
                hour: startHH,
                minute: startMM,
                second: 0,
                millisecond: 0,
            });
            const workEnd = startInOrgTZ.set({
                hour: endHH,
                minute: endMM,
                second: 0,
                millisecond: 0,
            });

            if (startInOrgTZ < workStart || endInOrgTZ > workEnd) {
                throw new APPError(
                    `Booking must be within working hours: ${wh.start} - ${wh.end}`,
                    400
                );
            }

            // Check working days
            const dayOfWeek = startInOrgTZ.weekday === 7 ? 0 : startInOrgTZ.weekday;
            if (!wh.days.includes(dayOfWeek)) {
                throw new APPError('Booking must be on a working day', 400);
            }
        }

        // Check for conflicts with buffer time using atomic transaction
        const bufferMinutes = resource.bufferMinutes || 0;
        const bufferStart = startDT.minus({ minutes: bufferMinutes }).toJSDate();
        const bufferEnd = endDT.plus({ minutes: bufferMinutes }).toJSDate();

        // Use transaction to prevent race condition
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const conflict = await Booking.findOne(
                {
                    resourceId: resource._id,
                    orgId,
                    status: 'CONFIRMED',
                    start: { $lte: bufferEnd },  // Changed from $lt to $lte
                    end: { $gte: bufferStart },  // Changed from $gt to $gte
                },
                null,
                { session }
            );

            if (conflict) {
                await session.abortTransaction();
                throw new APPError('Resource is not available for the requested time slot', 409);
            }

            // Create booking within transaction
            const booking = await Booking.create(
                [{
                    resourceId: resource._id,
                    orgId,
                    userId,
                    start: startDT.toJSDate(),
                    end: endDT.toJSDate(),
                    status: 'CONFIRMED',
                }],
                { session }
            );

            await session.commitTransaction();
            // Convert Mongoose document to plain object for JSON serialization
            return booking[0].toObject();
        } finally {
            await session.endSession();
        }
    },

    async list(
        orgId: string,
        userId: string,
        role: string,
        page: number = 1,
        limit: number = 20
    ) {
        const filter: Record<string, unknown> = { orgId, status: 'CONFIRMED' };
        if (role === 'EMPLOYEE') {
            filter.userId = userId;
        }

        const skip = (page - 1) * limit;

        const [bookings, total] = await Promise.all([
            Booking.find(filter)
                .populate('resourceId', 'name type')
                .populate('userId', 'name email')
                .sort({ start: 1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Booking.countDocuments(filter)
        ]);

        return {
            bookings,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        };
    },

    async cancel(orgId: string, userId: string, role: string, bookingId: string) {
        const filter: Record<string, unknown> = { _id: bookingId, orgId, status: 'CONFIRMED' };
        if (role === 'EMPLOYEE') {
            filter.userId = userId;
        }

        const booking = await Booking.findOneAndUpdate(
            filter,
            { status: 'CANCELLED', cancelledAt: new Date() },
            { new: true }
        ).lean();

        if (!booking) {
            throw new APPError('Booking not found or cannot be canceled', 404);
        }

        return booking;
    },
};