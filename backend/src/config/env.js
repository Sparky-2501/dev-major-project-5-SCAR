import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from current working directory and fallback to workspace root
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z.string().optional().default(''),
  REDIS_URL: z.string().optional().default('redis://localhost:6379'),
  JWT_ACCESS_SECRET: z.string().optional().default(''),
  JWT_REFRESH_SECRET: z.string().optional().default(''),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  ADMIN_EMAIL: z.string().email().optional().default('admin@scar.local'),
  ADMIN_PASSWORD: z.string().optional().default(''),
  PAYMENT_GATEWAY_PROVIDER: z.enum(['simulated', 'razorpay']).default('simulated'),
});

export const parseEnvironment = (environment = process.env) => {
  const parsed = environmentSchema.parse(environment);

  if (parsed.NODE_ENV === 'production') {
    const missing = [];
    if (!parsed.MONGODB_URI) missing.push('MONGODB_URI');
    if (!parsed.JWT_ACCESS_SECRET) missing.push('JWT_ACCESS_SECRET');
    if (!parsed.JWT_REFRESH_SECRET) missing.push('JWT_REFRESH_SECRET');
    if (!parsed.ADMIN_PASSWORD) missing.push('ADMIN_PASSWORD');
    if (parsed.PAYMENT_GATEWAY_PROVIDER === 'razorpay') {
      if (!environment.RAZORPAY_KEY_ID) missing.push('RAZORPAY_KEY_ID');
      if (!environment.RAZORPAY_KEY_SECRET) missing.push('RAZORPAY_KEY_SECRET');
      if (!environment.RAZORPAY_WEBHOOK_SECRET) missing.push('RAZORPAY_WEBHOOK_SECRET');
    }
    if (missing.length) {
      throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
    }
  }

  let mongoUri = parsed.MONGODB_URI.trim();
  if (!mongoUri) {
    // Local demo mode may use MongoDB localhost; production never receives a fallback URI.
    mongoUri = parsed.NODE_ENV === 'production' ? '' : 'mongodb://localhost:27017/scar_ecommerce';
  } else {
    // Ensure database name is present before query parameters for Atlas URIs
    if (mongoUri.includes('.net/?')) {
      mongoUri = mongoUri.replace('.net/?', '.net/scar_ecommerce?');
    } else if (mongoUri.endsWith('.net/')) {
      mongoUri = `${mongoUri}scar_ecommerce`;
    }
  }

  return {
    env: parsed.NODE_ENV,
    port: parsed.PORT,
    frontendUrl: parsed.FRONTEND_URL,
    mongoUri,
    redisUrl: parsed.REDIS_URL,
    jwt: {
      accessSecret: parsed.JWT_ACCESS_SECRET,
      refreshSecret: parsed.JWT_REFRESH_SECRET,
      accessExpiry: parsed.JWT_ACCESS_EXPIRY,
      refreshExpiry: parsed.JWT_REFRESH_EXPIRY,
    },
    admin: {
      email: parsed.ADMIN_EMAIL,
      password: parsed.ADMIN_PASSWORD,
    },
    payment: {
      provider: parsed.PAYMENT_GATEWAY_PROVIDER,
    },
  };
};

export const config = parseEnvironment();
