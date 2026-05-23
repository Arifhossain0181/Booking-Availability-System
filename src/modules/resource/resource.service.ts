
import { Resource } from '../../models/resource.model';
import { APPError } from '../../utilits/APPError';
import { CreateResourceInput, UpdateResourceInput } from './resource.validator';

export const resourceService = {
    async create(orgId: string, input: CreateResourceInput) {
        try {
            // Check for duplicate name within org
            const existing = await Resource.findOne({ name: input.name, orgId, isActive: true });
            if (existing) {
                throw new APPError('Resource name must be unique within your organization', 409);
            }

            const resource = await Resource.create({
                name: input.name,
                type: input.type,
                orgId,
                bufferMinutes: input.bufferMinutes || 0,
            });
            return resource.toObject();
        } catch (error: any) {
            if (error instanceof APPError) {
                throw error;
            }
            throw error;
        }
    },

    // active list for this org
    async list(orgId: string) {
        return Resource.find({
            orgId,
            isActive: true,
        }).sort({ name: 1 }).lean();
    },

    async getById(orgId: string, resourceId: string) {
        const resource = await Resource.findOne({
            _id: resourceId,
            orgId,
            isActive: true,
        }).lean();
        return resource;
    },

    async update(orgId: string, resourceId: string, input: UpdateResourceInput) {
        const resource = await Resource.findOneAndUpdate(
            { _id: resourceId, orgId, isActive: true },
            { $set: input },
            { new: true, runValidators: true }
        ).lean();
        if (!resource) throw new APPError('Resource not found', 404);
        return resource;
    },

    async softDelete(orgId: string, resourceId: string) {
        const resource = await Resource.findOneAndUpdate(
            { _id: resourceId, orgId },
            { isActive: false },
            { new: true }
        ).lean();
        if (!resource) throw new APPError('Resource not found', 404);
        return resource;
    },
};
