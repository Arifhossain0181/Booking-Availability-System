

import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
resourceId:mongoose.Types.ObjectId;
orgId:mongoose.Types.ObjectId;
userId:mongoose.Types.ObjectId;
start: Date;
end: Date;
createdAt: Date;
updatedAt: Date;
status:  "CONFIRMED" | "CANCELLED"
cancelledAt?: Date;
}

const BookingSchema = new Schema<IBooking>({
    resourceId:{
        type: Schema.Types.ObjectId,
        ref: 'Resource',
        required: true,
    },
    orgId:{
        type: Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
    },
    userId:{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    start:{
        type: Date,
        required: true,
    },
    end:{
        type: Date,
        required: true,
    },
    status:{
        type: String,
        enum: ['CONFIRMED', 'CANCELLED'],
        required: true,
    },
    cancelledAt:{
        type: Date,
        default: null,
    }
}, { timestamps: true });

BookingSchema.index({ resourceId: 1, orgId: 1, status: 1, start: 1, end: 1 });
BookingSchema.index({ orgId: 1, userId: 1 }); // For "my bookings" queries
 
export const Booking = mongoose.model<IBooking>('Booking', BookingSchema);