import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { createUser, findUserByEmail, findUserById } from '../models/user.model';
import { findRefreshToken, revokeAllUserTokens, revokeRefreshToken, storeRefreshToken, } from '../models/token.model';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';

export const registerUser = async (req: Request, res: Response): Promise<void> => {
    const { email: userEmail, password } = req.body;

    if (!userEmail || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
    }

    const existingUser = await findUserByEmail(userEmail);
    if (existingUser) {
        res.status(409).json({ message: 'Email already in use' });
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        const { id, email } = await createUser(userEmail, hashedPassword);
        const accessToken = generateAccessToken({ email, sub: id });
        const refreshToken = generateRefreshToken({ email, sub: id });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await storeRefreshToken(id, refreshToken, expiresAt);

        res.status(201).json({ accessToken, refreshToken });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
    const { email: userEmail, password } = req.body;

    if (!userEmail || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
    }

    try {
        const user = await findUserByEmail(userEmail);
        if (!user) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        if (!user.is_active) {
            res.status(403).json({ message: 'Account is disabled' });
            return;
        }

        const accessToken = generateAccessToken({ email: user.email, sub: user.id });
        const refreshToken = generateRefreshToken({ email: user.email, sub: user.id });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await storeRefreshToken(user.id, refreshToken, expiresAt);

        res.status(200).json({ accessToken, refreshToken });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        res.status(400).json({ message: 'Refresh token is required' });
        return;
    }

    try {
        const decoded = verifyRefreshToken(refreshToken);
        const storedToken = await findRefreshToken(refreshToken);
        if (!storedToken || storedToken.is_revoked) {
            if (storedToken?.is_revoked) {
                await revokeAllUserTokens(storedToken.user_id);
            }
            res.status(401).json({ message: 'Invalid or revoked refresh token' });
            return;
        }

        const now = new Date();
        if (storedToken.expires_at < now) {
            res.status(401).json({ message: 'Refresh token has expired' });
            return;
        }
        const user = await findUserById(decoded.sub);
        if (!user) {
            res.status(401).json({ message: 'User not found' });
            return;
        }

        if (!user.is_active) {
            res.status(403).json({ message: 'Account is disabled' });
            return;
        }

        await revokeRefreshToken(refreshToken);

        const newAccessToken = generateAccessToken({ email: user.email, sub: user.id });
        const newRefreshToken = generateRefreshToken({ email: user.email, sub: user.id });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await storeRefreshToken(user.id, newRefreshToken, expiresAt);

        res.status(200).json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
};

export const logoutUser = async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        res.status(400).json({ message: 'Refresh token is required' });
        return;
    }

    try {
        const storedToken = await findRefreshToken(refreshToken);
        if (!storedToken || storedToken.is_revoked) {
            res.status(401).json({ message: 'Invalid or revoked refresh token' });
            return;
        }

        await revokeRefreshToken(refreshToken);
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const me = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    const { id, email, is_active, created_at } = req.user;
    res.status(200).json({ user: { id, email, is_active, created_at } });
};