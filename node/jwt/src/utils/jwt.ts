import jwt, { JsonWebTokenError, SignOptions, TokenExpiredError } from 'jsonwebtoken';
import { JwtPayload } from '../types';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

if (!ACCESS_TOKEN_SECRET || !REFRESH_TOKEN_SECRET) {
  throw new Error('Missing required environment variables: ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET');
}

const accessTokenOptions: SignOptions = {
    expiresIn: (process.env.ACCESS_TOKEN_EXPIRY || '15m') as SignOptions['expiresIn'],
}

const refreshTokenOptions: SignOptions = {
    expiresIn: (process.env.REFRESH_TOKEN_EXPIRY || '7d') as SignOptions['expiresIn'],
}

export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(
    payload,
    ACCESS_TOKEN_SECRET,
    accessTokenOptions
  );
};

export const generateRefreshToken = (payload: JwtPayload): string => {
    return jwt.sign(
        payload,
        REFRESH_TOKEN_SECRET,
        refreshTokenOptions
    )
};

export const verifyAccessToken = (token: string): JwtPayload => {
    try {
        return jwt.verify(token, ACCESS_TOKEN_SECRET) as JwtPayload;
    } catch (error) {
        if(error instanceof TokenExpiredError) {
            throw new Error('Access token has expired');
        } else if (error instanceof JsonWebTokenError) {
            throw new Error('Invalid access token');
        } else {
            throw new Error('An error occurred while verifying the access token');
        }
    }
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, REFRESH_TOKEN_SECRET) as JwtPayload;
  } catch (error) {
    if(error instanceof TokenExpiredError) {
        throw new Error('Refresh token has expired');
    } else if (error instanceof JsonWebTokenError) {
        throw new Error('Invalid refresh token');
    } else {
        throw new Error('An error occurred while verifying the refresh token');
    }
  }
};