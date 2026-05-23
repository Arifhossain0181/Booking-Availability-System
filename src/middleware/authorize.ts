
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { APPError } from '../utilits/APPError';

export const authorize = (...roles: Array<'ORG_ADMIN' | 'EMPLOYEE'>) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        try {
            if (!req.user) {
                return next(new APPError('Unauthorized', 401));
            }
            if (!roles.includes(req.user.role)) {
                return next(new APPError('Forbidden: Insufficient permissions', 403));
            }
            next();
        } catch (err) {
            return next(new APPError('Authorization error', 403));
        }
    };
};