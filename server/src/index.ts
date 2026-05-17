import { createApp } from './app.js';
import { config } from './config.js';
import { prisma } from './db/client.js';

const app = createApp();

const server = app.listen(config.PORT, () => {
  console.log(`API listening on port ${config.PORT}`);
});

process.on('SIGTERM', () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});
