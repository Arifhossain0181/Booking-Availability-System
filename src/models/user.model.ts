import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: "ORG_ADMIN" | "EMPLOYEE";
    orgId:mongoose.Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
const UserSchema = new Schema<IUser>({
    name:{ type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['ORG_ADMIN', 'EMPLOYEE'], required: true },
    orgId: { type: mongoose.Types.ObjectId, ref: 'Organization', required: true },
    isActive: { type: Boolean, required: true, default: true },
    createdAt: { type: Date, required: true, default: Date.now },
    updatedAt: { type: Date, required: true, default: Date.now }
})
UserSchema.index({ email: 1, orgId: 1 }, { unique: true });
 
export const User = mongoose.model<IUser>('User', UserSchema);