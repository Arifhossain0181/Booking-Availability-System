
import { DateTime } from 'luxon';
import { Booking } from '../models/booking.model';
import { Organization } from '../models/org.model';
import { Resource } from '../models/resource.model';
import { APPError } from '../utilits/APPError';

export interface AvailabilitySlot {
    startTime: string; // ISO 8601
    endTime: string; // ISO 8601
}

export interface AvailabilityQuery {
    orgId: string;
    resourceId: string;
    date: string; // YYYY-MM-DD
    durationMinutes: number;
    slotStepMinutes?: number;
}

export const availabilityService = {
    // Main function: generate all bookable slots for a resource on a given day
    async getAvailableSlots(query: AvailabilityQuery): Promise<AvailabilitySlot[]> {
        const { orgId, resourceId, date, durationMinutes, slotStepMinutes = 30 } = query;

        // Load organization config
        const org = await Organization.findById(orgId);
        if (!org) {
            throw new APPError('Organization not found', 404);
        }

        // Load resource config
        const resource = await Resource.findOne({ _id: resourceId, orgId });
        if (!resource || !resource.isActive) {
            throw new APPError('Resource not found in this organization', 404);
        }

        // Validate the date and parse in org's timezone
        const requestDate = DateTime.fromISO(date, { zone: org.timezone });
        if (!requestDate.isValid) {
            throw new APPError('Invalid date format. Use YYYY-MM-DD', 400);
        }

        // Check if it's a working day
        if (org.workingHours) {
            const dayOfWeek = requestDate.weekday === 7 ? 0 : requestDate.weekday;
            if (!org.workingHours.days.includes(dayOfWeek)) {
                return []; // No availability on non-working days
            }
        }

        // Get working hours
        if (!org.workingHours) {
            // Provide sensible defaults if not configured
            org.workingHours = {
                start: '09:00',
                end: '17:00',
                days: [1, 2, 3, 4, 5]
            };
        }

        const [whStartHour, whStartMin] = org.workingHours.start.split(':').map(Number);
        const [whEndHour, whEndMin] = org.workingHours.end.split(':').map(Number);

        const workStart = requestDate.set({
            hour: whStartHour,
            minute: whStartMin,
            second: 0,
            millisecond: 0,
        });

        const workEnd = requestDate.set({
            hour: whEndHour,
            minute: whEndMin,
            second: 0,
            millisecond: 0,
        });

        // Get all confirmed bookings for this resource on the requested date
        const dayStart = requestDate.startOf('day').toJSDate();
        const dayEnd = requestDate.endOf('day').toJSDate();

        const bookings = await Booking.find({
            resourceId,
            orgId,
            status: 'CONFIRMED',
            start: { $gte: dayStart, $lte: dayEnd },
        }).sort({ start: 1 }).lean();

        // Build blocked periods from bookings and buffers
        const bufferMinutes = resource.bufferMinutes || 0;
        const blockedPeriods: Array<{ start: DateTime; end: DateTime }> = [];

        for (const booking of bookings) {
            const bookingStart = DateTime.fromJSDate(booking.start, { zone: org.timezone });
            const bookingEnd = DateTime.fromJSDate(booking.end, { zone: org.timezone });

            blockedPeriods.push({
                start: bookingStart.minus({ minutes: bufferMinutes }),
                end: bookingEnd.plus({ minutes: bufferMinutes }),
            });
        }

        // Merge overlapping blocked periods
        const mergedBlocked = this.mergeIntervals(blockedPeriods);

        // Generate available slots
        const availableSlots: AvailabilitySlot[] = [];
        let currentSlotStart = workStart;

        while (currentSlotStart.plus({ minutes: durationMinutes }) <= workEnd) {
            const currentSlotEnd = currentSlotStart.plus({ minutes: durationMinutes });

            // Check if this slot is blocked
            const isBlocked = mergedBlocked.some(
                (blocked) => currentSlotStart < blocked.end && currentSlotEnd > blocked.start
            );

            if (!isBlocked) {
                availableSlots.push({
                    startTime: currentSlotStart.toISO() || '',
                    endTime: currentSlotEnd.toISO() || '',
                });
            }

            currentSlotStart = currentSlotStart.plus({ minutes: slotStepMinutes });
        }

        return availableSlots;
    },

    // Merge overlapping intervals
    mergeIntervals(
        intervals: Array<{ start: DateTime; end: DateTime }>
    ): Array<{ start: DateTime; end: DateTime }> {
        if (intervals.length === 0) return [];

        const sorted = intervals.sort((a, b) => a.start.toMillis() - b.start.toMillis());
        const merged: Array<{ start: DateTime; end: DateTime }> = [sorted[0]!];

        for (let i = 1; i < sorted.length; i++) {
            const current = sorted[i]!;
            const last = merged[merged.length - 1]!;

            if (current.start <= last.end) {
                // Overlapping, merge
                last.end = current.end > last.end ? current.end : last.end;
            } else {
                // Non-overlapping, add to list
                merged.push(current);
            }
        }

        return merged;
    },

    // Get availability for multiple days
    async getAvailabilityRange(
        orgId: string,
        resourceId: string,
        startDate: string,
        endDate: string,
        durationMinutes: number,
        slotStepMinutes: number = 30
    ): Promise<Record<string, AvailabilitySlot[]>> {
        // Load organization config to get correct timezone
        const org = await Organization.findById(orgId);
        if (!org) {
            throw new APPError('Organization not found', 404);
        }

        const start = DateTime.fromISO(startDate, { zone: org.timezone });
        const end = DateTime.fromISO(endDate, { zone: org.timezone });

        if (!start.isValid || !end.isValid) {
            throw new APPError('Invalid date format', 400);
        }

        if (start > end) {
            throw new APPError('Start date must be before end date', 400);
        }

        // Fetch all bookings for the entire date range in ONE query (no N+1)
        const dayStart = start.startOf('day').toJSDate();
        const dayEnd = end.endOf('day').toJSDate();

        const allBookings = await Booking.find({
            resourceId,
            orgId,
            status: 'CONFIRMED',
            start: { $gte: dayStart },
            end: { $lte: dayEnd },
        }).sort({ start: 1 }).lean();

        const result: Record<string, AvailabilitySlot[]> = {};
        let current = start;

        while (current <= end) {
            const dateStr = current.toISODate();
            if (dateStr) {
                // Generate slots using cached bookings (no database call per day)
                const dayBookings = allBookings.filter(booking => {
                    const bookingStart = DateTime.fromJSDate(booking.start, { zone: org.timezone });
                    return bookingStart.toISODate() === dateStr;
                });

                result[dateStr] = await this.getAvailableSlotsForDay(
                    dateStr,
                    org,
                    resourceId,
                    durationMinutes,
                    slotStepMinutes,
                    dayBookings
                );
            }
            current = current.plus({ days: 1 });
        }

        return result;
    },

    // Helper: generate slots for a single day using pre-fetched bookings
    async getAvailableSlotsForDay(
        dateStr: string,
        org: any,
        resourceId: string,
        durationMinutes: number,
        slotStepMinutes: number,
        bookings: any[]
    ): Promise<AvailabilitySlot[]> {
        // Load resource to get buffer minutes
        const resource = await Resource.findOne({ _id: resourceId, orgId: org._id });
        if (!resource || !resource.isActive) {
            return []; // No slots if resource is not available
        }

        const requestDate = DateTime.fromISO(dateStr, { zone: org.timezone });

        // Check if it's a working day
        if (org.workingHours) {
            const dayOfWeek = requestDate.weekday === 7 ? 0 : requestDate.weekday;
            if (!org.workingHours.days.includes(dayOfWeek)) {
                return []; // No availability on non-working days
            }
        }

        const [whStartHour, whStartMin] = org.workingHours?.start?.split(':').map(Number) || [9, 0];
        const [whEndHour, whEndMin] = org.workingHours?.end?.split(':').map(Number) || [17, 0];

        const workStart = requestDate.set({
            hour: whStartHour,
            minute: whStartMin,
            second: 0,
            millisecond: 0,
        });

        const workEnd = requestDate.set({
            hour: whEndHour,
            minute: whEndMin,
            second: 0,
            millisecond: 0,
        });

        // Build blocked periods from bookings and buffers
        const bufferMinutes = resource.bufferMinutes || 0;
        const blockedPeriods: Array<{ start: DateTime; end: DateTime }> = [];

        for (const booking of bookings) {
            const bookingStart = DateTime.fromJSDate(booking.start, { zone: org.timezone });
            const bookingEnd = DateTime.fromJSDate(booking.end, { zone: org.timezone });

            blockedPeriods.push({
                start: bookingStart.minus({ minutes: bufferMinutes }),
                end: bookingEnd.plus({ minutes: bufferMinutes }),
            });
        }

        // Merge overlapping blocked periods
        const mergedBlocked = this.mergeIntervals(blockedPeriods);

        // Generate available slots
        const availableSlots: AvailabilitySlot[] = [];
        let currentSlotStart = workStart;

        while (currentSlotStart.plus({ minutes: durationMinutes }) <= workEnd) {
            const currentSlotEnd = currentSlotStart.plus({ minutes: durationMinutes });

            // Check if this slot is blocked
            const isBlocked = mergedBlocked.some(
                (blocked) => currentSlotStart < blocked.end && currentSlotEnd > blocked.start
            );

            if (!isBlocked) {
                availableSlots.push({
                    startTime: currentSlotStart.toISO() || '',
                    endTime: currentSlotEnd.toISO() || '',
                });
            }

            currentSlotStart = currentSlotStart.plus({ minutes: slotStepMinutes });
        }

        return availableSlots;
    }
};
