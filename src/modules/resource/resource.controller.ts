
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware';
import { resourceService } from './resource.service';
import { sendSuccess } from '../../utilits/resPonsehandler';

export const resourceController = {
    async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            // orgId from JWT — not from body — user can't fake another org
            const resource = await resourceService.create(req.user!.orgId, req.body);
            return sendSuccess(res, resource, 'Resource created successfully', 201);
        } catch (error) {
            return next(error);
        }
    },

    async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            const resources = await resourceService.list(req.user!.orgId);
            return sendSuccess(res, resources, 'Resources retrieved successfully');
        } catch (error) {
            return next(error);
        }
    },

    async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            const resource = await resourceService.getById(req.user!.orgId, req.params.id as string);
            if (!resource) {
                return res.status(404).json({ message: 'Resource not found' });
            }
            return sendSuccess(res, resource, 'Resource retrieved');
        } catch (err) {
            return next(err);
        }
    },

    async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            const resource = await resourceService.update(req.user!.orgId, req.params.id as string, req.body);
            return sendSuccess(res, resource, 'Resource updated');
        } catch (err) {
            return next(err);
        }
    },

    async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            const resource = await resourceService.softDelete(req.user!.orgId, req.params.id as string);
            return sendSuccess(res, resource, 'Resource deleted');
        } catch (err) {
            return next(err);
        }
    },
};
