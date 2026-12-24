// Shared helpers for the contact and call-request functions.
// Everything a visitor types is treated as untrusted: it is trimmed, length-limited,
// stripped of control characters and HTML-escaped before it goes into an email.

const LIMITS = { name: 100, email: 200, phone: 40, message: 4000, date: 60, time: 20 };

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

function clean(value, max, { multiline = false } = {}) {
  if (typeof value !== 'string') return '';
  let v = value.normalize('NFC');
  // Drop control characters. Single-line fields also lose line breaks,
  // which stops header injection through the subject or reply-to.
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : v.replace(/[\u0000-\u001F\u007F]/g, ' ');
  v = v.trim();
  return v.length > max ? v.slice(0, max) : v;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isEmail(value) {
  return value.length <= LIMITS.email && EMAIL_RE.test(value);
}

// Light bot checks. A bot gets a normal-looking 200 so it doesn't retry.
function looksLikeBot(data, { name = '', message = '' } = {}) {
  const speed = Number(data._submissionSpeed);
  return (
    (typeof data.website_url === 'string' && data.website_url.length > 0) ||
    !Number.isFinite(speed) || speed < 3000 ||
    Number(data._jsChallenge) !== 84 ||
    /[bcdfghjklmnpqrstvwxyz]{8,}/i.test(name) ||
    /[bcdfghjklmnpqrstvwxyz]{12,}/i.test(message) ||
    /(https?:\/\/[^\s]+[\s\S]*){4,}/i.test(message) // link dumps
  );
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body),
  };
}

function parseBody(event) {
  if (!event.body || event.body.length > 20000) return null;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
    const data = JSON.parse(raw);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function createTransport() {
  const nodemailer = require('nodemailer');
  const pass = process.env.SMTP_PASSWORD;
  if (!pass) throw new Error('SMTP_PASSWORD is not set');
  return nodemailer.createTransport({
    host: 'mail.spacemail.com',
    port: 465,
    secure: true,
    auth: { user: 'hey@jeremypringle.com', pass },
  });
}

const INBOX = 'hey@jeremypringle.com';

module.exports = { LIMITS, clean, escapeHtml, isEmail, looksLikeBot, json, parseBody, createTransport, INBOX };
