/** Fills the configured database with demo users and posts (only when it has none). */
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { seed } from './seedData.js';

await connectDatabase(env.mongoUri);
await seed();
await mongoose.disconnect();
