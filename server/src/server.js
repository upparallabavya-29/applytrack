import { createApp } from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

async function start() {
  try {
    await connectDatabase(config.mongoUri, config.mongoDbName);
    console.log(`[db] Connected to MongoDB database "${config.mongoDbName}"`);
  } catch (error) {
    console.error('[db] Could not connect to MongoDB:', error.message);
    console.error('[db] Check MONGODB_URI in server/.env and that your IP is allowed in MongoDB Atlas.');
    process.exit(1);
  }

  const server = createApp().listen(config.port, (error) => {
    if (error) return;
    console.log(`[api] ApplyTrack API listening on http://localhost:${config.port}`);
  });
  server.on('error', async (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[api] Port ${config.port} is already in use: ApplyTrack (or another program) is probably already running.`);
      console.error('[api] Stop that process, or set a different PORT in server/.env.');
    } else {
      console.error('[api] Could not start the server:', error.message);
    }
    await disconnectDatabase();
    process.exit(1);
  });

  const shutdown = (signal) => {
    console.log(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
