import { createApp } from './app';
import { loadAppEnv } from './config/env';
import { logger } from './lib/logger';

const config = loadAppEnv();
const app = createApp(config);

app.listen(config.port, () => {
  logger.info('Backend server is listening.', {
    port: config.port,
    nodeEnv: config.nodeEnv
  });
});
