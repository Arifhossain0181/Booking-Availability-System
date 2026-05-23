import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { sendCreated, sendSuccess } from '../../utilits/resPonsehandler';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 15 * 60 * 1000, // 15 minutes
};

const TOKEN_COOKIE_OPTIONS = {
    httpOnly: false, // Readable from client to detect expiry
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 15 * 60 * 1000, // 15 minutes
};

const REFRESH_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const authController = {
    async register(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await authService.register(req.body);
            // Set secure httpOnly cookies
            res.cookie('accessToken', result.accessToken, COOKIE_OPTIONS);
            res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
            // Set readable token cookie (same as accessToken, for client-side expiry detection)
            res.cookie('token', result.accessToken, TOKEN_COOKIE_OPTIONS);
            return sendCreated(res, result, 'User registered successfully');
        } catch (error) {
            return next(error);
        }
    },

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await authService.login(req.body);
            // Set secure httpOnly cookies
            res.cookie('accessToken', result.accessToken, COOKIE_OPTIONS);
            res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
            // Set readable token cookie (same as accessToken, for client-side expiry detection)
            res.cookie('token', result.accessToken, TOKEN_COOKIE_OPTIONS);
            return sendSuccess(res, result, 'Login successful');
        } catch (error) {
            return next(error);
        }
    },

    async refreshToken(req: Request, res: Response, next: NextFunction) {
        try {
            const { refreshToken } = req.body;
            const result = await authService.refreshToken(refreshToken);
            // Set new access token cookies
            res.cookie('accessToken', result.accessToken, COOKIE_OPTIONS);
            res.cookie('token', result.accessToken, TOKEN_COOKIE_OPTIONS);
            return sendSuccess(res, result, 'Access token refreshed successfully');
        } catch (error) {
            return next(error);
        }
    },

    async logout(req: Request, res: Response, next: NextFunction) {
        try {
            // Clear all cookies
            res.clearCookie('accessToken');
            res.clearCookie('token');
            res.clearCookie('refreshToken');
            return sendSuccess(res, {}, 'Logout successful');
        } catch (error) {
            return next(error);
        }
    },
};