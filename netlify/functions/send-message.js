const { LIMITS, clean, escapeHtml, isEmail, looksLikeBot, json, parseBody, createTransport, INBOX } = require('../lib/form-utils');

// Sends one email, to Jeremy only. Nothing is ever sent to the address a visitor types,
// so the form can't be used to send mail to other people.
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  const data = parseBody(event);
  if (!data) return json(400, { error: 'Please try again.' });

  const name = clean(data.name, LIMITS.name);
  const email = clean(data.email, LIMITS.email);
  const phone = clean(data.phone, LIMITS.phone);
  const message = clean(data.message, LIMITS.message, { multiline: true });

  if (looksLikeBot(data, { name, message })) return json(200, { ok: true });

  if (!name || !message) return json(400, { error: 'Please add your name and a message.' });
  if (!isEmail(email)) return json(400, { error: 'Please check your email address.' });

  try {
    await createTransport().sendMail({
      from: `"Portfolio message" <${INBOX}>`,
      to: INBOX,
      replyTo: { name, address: email },
      subject: `New message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not given'}\n\n${message}`,
      html: `
        <div style="font-family:sans-serif;padding:20px;line-height:1.5">
          <h2 style="margin:0 0 12px">New portfolio message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || 'Not given')}</p>
          <div style="background:#f4f4f4;padding:15px;border-radius:8px;white-space:pre-wrap">${escapeHtml(message)}</div>
          <p style="color:#888;font-size:12px">Reply to this email to answer them directly.</p>
        </div>`,
    });
    return json(200, { ok: true });
  } catch (error) {
    console.error('send-message failed:', error && error.message);
    return json(500, { error: 'Something went wrong sending your message.' });
  }
};
