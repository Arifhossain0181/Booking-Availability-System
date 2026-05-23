import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { APPError } from '../utilits/APPError';

export interface AuthenticatedRequest extends Request {
    user?: {
        userId: string;
        orgId: string;
        role: 'ORG_ADMIN' | 'EMPLOYEE';
    };
}

export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    let token: string | undefined;

    // Try to get token from Authorization header first
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }

    // If no Authorization header, try to get from cookies
    if (!token && (req.cookies as any)?.accessToken) {
        token = (req.cookies as any).accessToken;
    }

    if (!token) {
        return next(new APPError('Authorization token missing or not found in headers or cookies', 401));
    }

    try {
        const secret = (process.env.JWT_ACCESS_SECRET || 'access-secret-key') as string;
        const decoded = jwt.verify(token, secret) as unknown;
        const payload = decoded as {
            userId: string;
            orgId: string;
            role: 'ORG_ADMIN' | 'EMPLOYEE';
        };

        req.user = payload;
        next();
    } catch (err) {
        return next(new APPError('Invalid or expired token', 401));
    }
};