import FormData from 'form-data';
import Mailgun from 'mailgun.js';

/**
 * Send email via Mailgun — follows official mailgun.js pattern.
 * For EU domains, set `isEuropeDomain` to true.
 *
 * @param {object} options - { apiKey, domain, from, to, isEuropeDomain? }
 * @param {object} payload - { title, message }
 */
export async function mailgunHandler({ apiKey, domain, from, to, isEuropeDomain }, payload) {
  const mailgun = new Mailgun(FormData);
  const mgClient = mailgun.client({
    username: 'api',
    // Prefer explicit handler config, then environment variable.
    key: apiKey || process.env.MAILGUN_API_KEY,
    ...(isEuropeDomain ? { url: 'https://api.eu.mailgun.net' } : {}),
  });

  try {
    const data = await mgClient.messages.create(domain || process.env.MAILGUN_DOMAIN, {
      from: from || process.env.MAILGUN_FROM,
      to: to || process.env.MAILGUN_TO,
      subject: payload.title || 'Webhook alert',
      text: payload.message || 'No message body',
    });
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}
