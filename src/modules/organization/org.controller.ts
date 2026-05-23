import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware';
import { orgService } from './org.service';
import { sendSuccess } from '../../utilits/resPonsehandler';

export const orgController = {
    async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            const org = await orgService.create(req.body);
            sendSuccess(res, org, 'Organization created', 201);
        } catch (err) {
            next(err);
        }
    },

    async getMyOrg(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            // req.user.orgId comes from JWT — users can only see their own org
            const org = await orgService.getById(req.user!.orgId);
            sendSuccess(res, org);
        } catch (err) {
            next(err);
        }
    },

    async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            const org = await orgService.update(req.params.id as string, req.body, req.user!.orgId);
            sendSuccess(res, org, 'Organization updated');
        } catch (err) {
            next(err);
        }
    },
};