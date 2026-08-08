import pool from '../config/database';
import { User } from '../types';

export const createUser = async (
  email: string, 
  hashedPassword: string
): Promise<User> => {
  const { rows } = await pool.query(
    'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *',
    [email, hashedPassword]
  );
  return rows[0];
};

export const findUserByEmail = async (
  email: string
): Promise<User | null> => {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return rows[0] || null;
};

export const findUserById = async (
  id: string
): Promise<User | null> => {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE id = $1',
    [id]
  );
  return rows[0] || null;
};

export const isUserActive = async (
  id: string
): Promise<boolean> => {
  const { rows } = await pool.query(
    'SELECT is_active FROM users WHERE id = $1',
    [id]
  );
  return rows[0]?.is_active ?? false;
};