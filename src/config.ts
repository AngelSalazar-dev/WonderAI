import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string(),
  TELEGRAM_ALLOWED_USER_IDS: z.string(),
  GROQ_API_KEY: z.string(),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default('openrouter/free'),
  DB_PATH: z.string().default('./memory.db'),
  ELEVENLABS_API_KEY: z.string().optional(),
});

export const config = envSchema.parse(process.env);
export const allowedUsers = config.TELEGRAM_ALLOWED_USER_IDS.split(',').map(id => parseInt(id.trim(), 10));
