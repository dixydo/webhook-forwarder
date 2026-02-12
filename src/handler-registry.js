import config from '../config.js';
import { telegramHandler } from './handlers/telegram.js';
import { mailgunHandler } from './handlers/mailgun.js';

const handlers = new Map();

handlers.set('telegram', telegramHandler);
handlers.set('mailgun', mailgunHandler);

export async function runHandlers(route, payload) {
  const handlerNames = config.routes[route];

  if (!handlerNames?.length) {
    throw new Error(`Route "${route}" is not configured in config.js`);
  }

  const results = { succeeded: [], failed: [] };

  for (const name of handlerNames) {
    const handler = handlers.get(name);

    if (!handler) {
      results.failed.push({
        handler: name,
        error: `Handler "${name}" is not registered`,
      });
      continue;
    }

    const handlerConfig = config.handlers[name];

    if (!handlerConfig?.enabled) {
      continue;
    }

    try {
      await handler(handlerConfig, payload);
      results.succeeded.push(name);
    } catch (err) {
      console.error(`[${name}]`, err.message);
      results.failed.push({ handler: name, error: err.message });
    }
  }

  return results;
}
