import pool from '../config/database';
import { RefreshToken } from '../types';

export const storeRefreshToken = async (
  userId: string,
  token: string,
  expiresAt: Date
): Promise<void> => {
  await pool.query(
    'INSERT INTO refresh_tokens (user_id, refresh_token, expires_at) VALUES ($1, $2, $3)',
    [userId, token, expiresAt]
  );
};

export const findRefreshToken = async (
  token: string
): Promise<RefreshToken | null> => {
  const { rows } = await pool.query(
    'SELECT * FROM refresh_tokens WHERE refresh_token = $1',
    [token]
  );
  return rows[0] || null;
};

export const revokeRefreshToken = async (
  token: string
): Promise<void> => {
  await pool.query(
    'UPDATE refresh_tokens SET is_revoked = TRUE WHERE refresh_token = $1',
    [token]
  );
};

export const revokeAllUserTokens = async (
  userId: string
): Promise<void> => {
  await pool.query(
    'UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1',
    [userId]
  );
};