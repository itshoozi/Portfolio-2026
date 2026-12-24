const { LIMITS, clean, escapeHtml, isEmail, looksLikeBot, json, parseBody, createTransport, INBOX } = require('../lib/form-utils');

// A call *request*. There is no live calendar behind the picker, so nothing is
// confirmed automatically: Jeremy gets the request and confirms the time by email.
// Nothing is sent to the address a visitor types.
const TIMES = ['9:00 AM', '11:30 AM', '1:00 PM', '3:30 PM'];
const TYPES = { virtual: 'Virtual call (Google Meet)', 'in-person': 'In person (Rochester, MN)' };

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  const data = parseBody(event);
  if (!data) return json(400, { error: 'Please try again.' });

  const name = clean(data.name, LIMITS.name);
  const email = clean(data.email, LIMITS.email);
  const phone = clean(data.phone, LIMITS.phone);
  const message = clean(data.message, LIMITS.message, { multiline: true });
  const date = clean(data.date, LIMITS.date);
  const time = clean(data.time, LIMITS.time);
  const type = TYPES[data.location];

  if (looksLikeBot(data, { name, message })) return json(200, { ok: true });

  if (!name) return json(400, { error: 'Please add your name.' });
  if (!isEmail(email)) return json(400, { error: 'Please check your email address.' });
  if (!type || !TIMES.includes(time) || !/^[A-Za-z]+, [A-Za-z]+ \d{1,2}$/.test(date)) {
    return json(400, { error: 'Please pick a day and time again.' });
  }

  try {
    await createTransport().sendMail({
      from: `"Portfolio call request" <${INBOX}>`,
      to: INBOX,
      replyTo: { name, address: email },
      subject: `Call request: ${name}, ${date} at ${time}`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not given'}\nType: ${type}\nRequested: ${date} at ${time} (Central)\n\n${message || 'No notes'}\n\nNot confirmed yet. Reply to confirm or suggest another time.`,
      html: `
        <div style="font-family:sans-serif;padding:20px;line-height:1.5">
          <h2 style="margin:0 0 12px">New call request</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || 'Not given')}</p>
          <p><strong>Type:</strong> ${escapeHtml(type)}</p>
          <p><strong>Requested:</strong> ${escapeHtml(date)} at ${escapeHtml(time)} (Central)</p>
          <div style="background:#f4f4f4;padding:15px;border-radius:8px;white-space:pre-wrap">${escapeHtml(message || 'No notes')}</div>
          <p style="color:#888;font-size:12px">Not confirmed yet. Reply to this email to confirm or suggest another time.</p>
        </div>`,
    });
    return json(200, { ok: true });
  } catch (error) {
    console.error('book-call failed:', error && error.message);
    return json(500, { error: 'Something went wrong sending your request.' });
  }
};
