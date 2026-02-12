import { Bot } from 'grammy';

let bot = null;

/**
 * @param {object} options - { botToken, chatId }
 * @param {object} payload - { title, message }
 */
export async function telegramHandler(options, payload) {
  const { botToken, chatId } = options;

  if (!botToken || !chatId) {
    throw new Error('Telegram handler: botToken and chatId are required');
  }

  if (!bot) {
    bot = new Bot(botToken);
  }

  const text = formatMessage(payload.title, payload.message);

  await bot.api.sendMessage(chatId, text, {
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  });
}

function formatMessage(title, message) {
  const escape = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  return `<b>🔔 ${escape(title)}</b>\n\n${escape(message)}`;
}
