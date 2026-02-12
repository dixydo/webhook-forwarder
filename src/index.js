import 'dotenv/config';
import express from 'express';
import { runHandlers } from './handler-registry.js';
import config from '../config.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.text({ type: '*/*', limit: '1mb' }));

// Avoid 400 on malformed JSON — pass through with body as text or empty object
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || (err.status === 400 && 'body' in err)) {
    req.body = typeof err.body === 'string' ? err.body : {};
    next();
  } else {
    next(err);
  }
});

app.post('/alert', async (req, res) => {
  try {
    let title = 'Alert';
    let message = '';

    if (req.headers['content-type']?.includes('application/json')) {
      const body = typeof req.body === 'object' ? req.body : {};
      title = body.title ?? body.subject ?? body.name ?? 'Alert';
      message = body.message ?? body.content ?? body.body ?? JSON.stringify(body);
    } else if (typeof req.body === 'string') {
      message = req.body;
    } else {
      message = JSON.stringify(req.body);
    }

    const results = await runHandlers('/alert', { title, message });

    res.status(200).json({
      ok: true,
      forwarded: results.succeeded,
      failed: results.failed.length ? results.failed : undefined,
    });
  } catch (err) {
    console.error('Error processing alert:', err.message);
    res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'beszel-alert-forwarder' });
});

function validateStartup() {
  const route = Object.keys(config.routes)[0];
  if (!route) return;

  const handlerNames = config.routes[route] || [];
  const enabled = handlerNames.filter(
    (name) => config.handlers[name]?.enabled
  );

  if (enabled.length === 0) {
    throw new Error(
      `No handler enabled for "${route}". Check config.js and .env`
    );
  }
}

validateStartup();

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Alert webhook: POST http://localhost:${PORT}/alert`);
  console.log(
    `Active handlers for /alert: ${config.routes['/alert']?.join(', ')}`
  );
});
