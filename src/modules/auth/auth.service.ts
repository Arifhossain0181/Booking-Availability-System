import bcryptjs from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '../../models/user.model';
import { Organization } from '../../models/org.model';
import { APPError } from '../../utilits/APPError';

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
    role: 'ORG_ADMIN' | 'EMPLOYEE';
    orgId: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

// Helper to generate access token (short-lived)
const generateAccessToken = (userId: string, orgId: string, role: string): string => {
    const options: any = {
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    };
    return jwt.sign(
        { userId, orgId, role },
        process.env.JWT_ACCESS_SECRET || 'access-secret-key',
        options
    );
};

// Helper to generate refresh token (long-lived)
const generateRefreshToken = (userId: string, orgId: string): string => {
    const options: any = {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    };
    return jwt.sign(
        { userId, orgId },
        process.env.JWT_REFRESH_SECRET || 'refresh-secret-key',
        options
    );
};

export const authService = {
    async register(input: RegisterInput) {
        // Check if organization exists
        const org = await Organization.findById(input.orgId);
        if (!org) {
            throw new APPError('Organization not found', 404);
        }

        // Check for duplicate email (globally unique)
        const existing = await User.findOne({ email: input.email });
        if (existing) {
            throw new APPError('Email already in use', 409);
        }

        // Hash password
        const hashedPassword = await bcryptjs.hash(input.password, 10);

        // Create user
        const user = await User.create({
            name: input.name,
            email: input.email,
            password: hashedPassword,
            role: input.role,
            orgId: input.orgId,
            isActive: true,
        });

        // Generate tokens
        const accessToken = generateAccessToken(user._id.toString(), user.orgId.toString(), user.role);
        const refreshToken = generateRefreshToken(user._id.toString(), user.orgId.toString());

        return {
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                orgId: user.orgId,
            },
        };
    },

    // Login: verify credentials and return JWT
    async login(input: LoginInput) {
        const user = await User.findOne({ email: input.email });
        if (!user) {
            throw new APPError('Invalid email or password', 401);
        }

        // Check if user is active
        if (!user.isActive) {
            throw new APPError('User account is inactive', 403);
        }

        // Compare password
        const isMatch = await bcryptjs.compare(input.password, user.password);
        if (!isMatch) {
            throw new APPError('Invalid email or password', 401);
        }

        // Generate tokens
        const accessToken = generateAccessToken(user._id.toString(), user.orgId.toString(), user.role);
        const refreshToken = generateRefreshToken(user._id.toString(), user.orgId.toString());

        return {
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                orgId: user.orgId,
            },
        };
    },

    // Refresh access token using refresh token
    async refreshToken(refreshToken: string) {
        if (!refreshToken) {
            throw new APPError('Refresh token is required', 400);
        }

        try {
            const decoded = jwt.verify(
                refreshToken,
                process.env.JWT_REFRESH_SECRET || 'refresh-secret-key'
            ) as any;

            const user = await User.findById(decoded.userId);
            if (!user || !user.isActive) {
                throw new APPError('User not found or inactive', 404);
            }

            // Generate new access token
            const newAccessToken = generateAccessToken(user._id.toString(), user.orgId.toString(), user.role);

            return {
                accessToken: newAccessToken,
                refreshToken, // return same refresh token
            };
        } catch (err) {
            throw new APPError('Invalid refresh token', 401);
        }
    },
};