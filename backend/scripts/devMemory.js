/**
 * Runs the API against a throwaway MongoDB (no install needed) with demo data.
 * Handy for local review; data disappears when the process stops.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('aevon');

const { seed } = await import('./seedData.js');
await import('../src/server.js');
await seed();
console.log('Demo login: demo@aevon.app / demo1234');
