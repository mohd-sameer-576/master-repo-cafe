import http from 'http';
import { validateEnv, env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { initSocket } from './socket/index.js';
import Order from './models/Order.js';
import app from './app.js';

async function start() {
  validateEnv();
  await connectDatabase();
  await Order.syncIndexes();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(`[SERVER] Running in ${env.nodeEnv} mode on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error('[SERVER] Startup failed:', err.message);
  process.exit(1);
});
