
import { z } from 'zod';
import { isValidTimezone } from '../../utilits/datetime';

export const createOrgSchema = z.object({


    name: z.string().min(1, 'Organization name is required'),
    timezone:z.string().refine((isValidTimezone),{
        message:'Invalid timezone (must be a valid IANA timezone string "Asia/Dhaka")',
    }),
    workingHours: z.object({
        start: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:mm format'),
        end: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:mm format'),
        days: z.array(z.number().min(0).max(6)).min(1, 'At least one working day is required')
    }).optional(),
    bookingPolicy:z.object({
        minDurationMinutes: z.number().min(5, 'Minimum booking duration must be at least 5 minutes').optional(),
        maxDurationMinutes: z.number().max(1440, 'Maximum booking duration cannot exceed 24 hours').optional(),
        maxAdvanceBookingDays: z.number().min(0, 'Max advance booking days cannot be negative').max(365, 'Max advance booking days cannot exceed 365').optional()
    }).optional(),
})

 
export const updateOrgSchema = createOrgSchema.partial();
 
export type CreateOrgInput = z.infer<typeof createOrgSchema>;
export type UpdateOrgInput = z.infer<typeof updateOrgSchema>;