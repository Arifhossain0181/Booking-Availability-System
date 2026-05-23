
import { Organization } from '../../models/org.model';
import { APPError } from '../../utilits/APPError';
import { CreateOrgInput, UpdateOrgInput } from './org.validator';

export const orgService = {
    async create(input: CreateOrgInput) {
        const createData: any = {
            name: input.name,
            timezone: input.timezone,
        };

        if (input.workingHours) {
            createData.workingHours = input.workingHours;
        }

        if (input.bookingPolicy) {
            createData.bookingPolicy = input.bookingPolicy;
        }

        const org = await Organization.create(createData);
        return org.toObject();
    },

    async getById(orgId: string) {
        const org = await Organization.findById(orgId).lean();
        if (!org) {
            throw new APPError('Organization not found', 404);
        }
        return org;
    },

    async update(orgId: string, input: UpdateOrgInput, requestingOrgId: string) {
        // user can only update their own org
        if (orgId !== requestingOrgId) {
            throw new APPError('Unauthorized to update this organization', 403);
        }
        const org = await Organization.findByIdAndUpdate(
            orgId,
            { $set: input },
            { new: true, runValidators: true }
        ).lean();
        if (!org) throw new APPError('Organization not found', 404);
        return org;
    },

    async deactivate(orgId: string, requestingOrgId: string) {
        // user can only deactivate their own org
        if (orgId !== requestingOrgId) {
            throw new APPError('Unauthorized to deactivate this organization', 403);
        }
        const org = await Organization.findByIdAndUpdate(
            orgId,
            { $set: { isActive: false } },
            { new: true }
        ).lean();
        if (!org) throw new APPError('Organization not found', 404);
        return org;
    },
};
