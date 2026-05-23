import { z } from 'zod';
export const createResourceSchema= z.object({
    name: z.string().min(1, 'Resource name is required'),
    type: z.enum(["MEETING_ROOM","DESK","DEVICE"]),
    bufferMinutes: z.number().min(0).max(1440).optional(),

})
export const updateResourceSchema = createResourceSchema.partial();

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;