import mongoose, { Schema, Document } from 'mongoose';
import { IANAZone } from 'luxon';

export interface IWorkingHours {
    start: string; // e.g., "09:00"
    end: string;   // e.g., "17:00"
    days: number[]; // 0 (Sunday) to 6 (Saturday)
}

export interface  IOrganization extends Document {
    name: string;
    timezone: string;
    workingHours?:IWorkingHours;
    bookingPolicy?: {
        minDurationMinutes?: number;
        maxDurationMinutes?: number;
        maxAdvanceBookingDays?: number;
    },
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;

}

const OrganizationSchema = new Schema<IOrganization>({
    name: { type: String, required: true ,trim:true},
    timezone: {
        type: String,
        required: true,
        default:'UTC',
        validate: {
            validator: function(v: string) {
                return IANAZone.create(v) !== null;
            },
            message: 'Invalid IANA timezone. Use format like "America/New_York", "Europe/London", "Asia/Kolkata"'
        }
    },
     workingHours: {
        start: { type: String, required: true, default: '09:00' },
        end: { type: String, required: true, default: '17:00' },
        days: { type: [Number], required: true, default: [1, 2, 3, 4, 5] }
    },
    bookingPolicy: {
        minDurationMinutes: { type: Number, required: true, default: 30 },
        maxDurationMinutes: { type: Number, required: true, default: 120 },
        maxAdvanceBookingDays: { type: Number, required: true, default: 30 }
    },
    isActive: { type: Boolean, required: true, default: true },
    createdAt: { type: Date, required: true, default: Date.now },
    updatedAt: { type: Date, required: true, default: Date.now }
});
export const Organization = mongoose.model<IOrganization>('Organization', OrganizationSchema);