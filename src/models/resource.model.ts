import mongoose, { Schema, Document } from 'mongoose';

export interface IResource extends Document {
  name: string;
  type: 'MEETING_ROOM' | 'DESK' | 'DEVICE' | string;
  orgId: mongoose.Types.ObjectId;
  bufferMinutes: number;  // Gap required before/after a booking
  isActive: boolean;      // Soft delete — never actually delete from DB
  createdAt: Date;
  updatedAt: Date;
}
 
const ResourceSchema = new Schema<IResource>(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true },
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    bufferMinutes: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
 
// Resource name unique within an org
ResourceSchema.index({ name: 1, orgId: 1 }, { unique: true });
// Fast lookup: get all resources of an org
ResourceSchema.index({ orgId: 1, isActive: 1 });
 
export const Resource = mongoose.model<IResource>('Resource', ResourceSchema);