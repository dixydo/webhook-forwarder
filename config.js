/**
 * Handler and route configuration.
 *
 * handlers — registry of available handlers and their parameters.
 * routes — for each endpoint, the list of handlers to invoke.
 */

export default {
  handlers: {
    telegram: {
      enabled: true,
      botToken: process.env.TELEGRAM_BOT_TOKEN,
      chatId: process.env.TELEGRAM_CHAT_ID,
    },
    mailgun: {
      enabled: true,
      apiKey: process.env.MAILGUN_API_KEY,
      domain: process.env.MAILGUN_DOMAIN,
      from: process.env.MAILGUN_FROM,
      to: process.env.MAILGUN_TO,
      isEuropeDomain: process.env.IS_EUROPE_DOMAIN === 'true',
    },
  },

  routes: {
    '/alert': ['telegram', 'mailgun'],
  },
};
