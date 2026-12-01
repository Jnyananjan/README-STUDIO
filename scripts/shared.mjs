export const escapeXML = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]);
export const fail = message => { throw new Error(message); };
export const record = (value, field) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${field} must be an object.`);
};
export const keys = (value, allowed, field) => {
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(`${field}: unknown field "${key}".`);
};
export function text(value, field, max, required = true) {
  if (!required && value === undefined) return '';
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) fail(`${field} must contain 1–${max} characters.`);
  if (/[\x00-\x1f\x7f]/.test(value)) fail(`${field} must be a single line without control characters.`);
  return value.trim();
}
export function safeURL(value, field = 'url', mail = false) {
  const raw = text(value, field, 2048);
  let url;
  try { url = new URL(raw); } catch { fail(`${field} must be an absolute URL.`); }
  if (!['https:', 'http:', ...(mail ? ['mailto:'] : [])].includes(url.protocol)) fail(`${field}: use https/http${mail ? ' or mailto' : ''}, never scripts or data URLs.`);
  if (url.username || url.password) fail(`${field}: URL credentials are not allowed.`);
  if (url.protocol === 'mailto:' && !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+/.test(url.pathname)) fail(`${field}: invalid email address.`);
  return url.href;
}
