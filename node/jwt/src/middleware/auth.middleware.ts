import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { findUserById } from '../models/user.model';

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(401).json({ message: 'Authorization header missing' });
        return;
    }

    if (!authHeader.startsWith('Bearer ')) {
        res.status(401).json({ message: 'Invalid authorization format' });
        return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        res.status(401).json({ message: 'Token missing' });
        return;
    }

    try {
        const decoded = verifyAccessToken(token);
        const user = await findUserById(decoded.sub);
        if (!user) {
            res.status(401).json({ message: 'User not found' });
            return;
        }

        if (!user.is_active) {
            res.status(403).json({ message: 'Account is disabled' });
            return;
        }
        
        req.user = user;
        next();
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === 'Access token has expired') {
                res.status(401).json({ message: 'Token expired' });
                return;
            }
        }
        res.status(401).json({ message: 'Invalid token' });
    }
};