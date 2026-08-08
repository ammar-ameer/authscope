import dotenv from "dotenv";
import { Pool } from "pg";
dotenv.config();

export const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
};

const poolConfig = {
  max: 10, 
  idleTimeoutMillis: 30000, 
  connectionTimeoutMillis: 2000, 
};

const pool = new Pool({ ...dbConfig, ...poolConfig });

export const connectDb = async(): Promise<void> => {
  try {
    const client = await pool.connect();
    console.log("Connected to the database");
    client.release();
  } catch (error) {
    console.error("Error connecting to the database:", error);
    process.exit(1);
  }
}

export default pool;