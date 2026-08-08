export interface User {
    id: string;
    email: string;
    password: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface RefreshToken {
    id: string;
    user_id: string;
    refresh_token: string;
    is_revoked: boolean;
    expires_at: Date;
    created_at: Date;
}

export interface RegisterRequest {
    email: string;
    password: string;
}

export type LoginRequest = RegisterRequest;

export interface JwtPayload {
    sub: string;
    email: string;
    iat?: number;
    exp?: number;
}