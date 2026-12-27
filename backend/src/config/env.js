import 'dotenv/config';

/** Central, validated access to environment variables. */
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
  for (const key of ['MONGODB_URI', 'JWT_SECRET']) {
    if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aevon',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
};
