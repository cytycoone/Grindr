import bcrypt from 'bcrypt';
import { pool } from './db.js';

const SALT_ROUNDS = 10;

export async function registerUser(email, password, firstName = null, lastName = null) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  
  try {
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING id, email, first_name, last_name, created_at',
      [email, passwordHash, firstName, lastName]
    );
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') { // Unique violation
      throw new Error('Email already exists');
    }
    throw error;
  }
}

export async function loginUser(email, password) {
  const result = await pool.query(
    'SELECT id, email, password_hash, first_name, last_name FROM users WHERE email = $1',
    [email]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  const user = result.rows[0];
  const isValid = await bcrypt.compare(password, user.password_hash);
  
  if (!isValid) {
    return null;
  }
  
  // Don't return password hash
  const { password_hash, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function getUserById(id) {
  const result = await pool.query(
    'SELECT id, email, first_name, last_name, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}
