import { z } from 'zod'


export const createBookingSchema = z.object({
    resourceId: z.string().regex(/^[a-f0-9]{24}$/, 'Resource ID must be a valid MongoDB ID'),
    title: z.string().min(1, 'Title is required').max(255, 'Title cannot exceed 255 characters').trim(),
    startTime:z.string().datetime({
        message: 'Start time must be a valid ISO date string'
    }),
    endTime:z.string().datetime({
        message: 'End time must be a valid ISO date string'
    }),
}).refine((data) => new Date(data.startTime) < new Date(data.endTime), {
    message: 'Start time must be before end time',
    path: ['endTime'],
})


export const availabilityQuerySchema  = z.object({
    resourceId: z.string().regex(/^[a-f0-9]{24}$/, 'Resource ID must be a valid MongoDB ID'),
    date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    durationMinutes: z.coerce.number().min(5).max(1440),
  slotStepMinutes: z.coerce.number().min(5).max(120).optional(),
}) 

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type AvailabilityQueryInput = z.infer<typeof availabilityQuerySchema>;