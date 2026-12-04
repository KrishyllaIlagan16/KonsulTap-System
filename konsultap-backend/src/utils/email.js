const dns = require('dns').promises;

const EMAIL_STRICT = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
const isValidEmail = e => typeof e === 'string' && e.length <= 190 && EMAIL_STRICT.test(e);

const NOT_FOUND = new Set(['ENOTFOUND', 'ENODATA']);
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('DNS timeout'), { code: 'ETIMEOUT' })), ms))]);

async function domainAcceptsMail(domain, ms = 3000) {
  try {
    const mx = await withTimeout(dns.resolveMx(domain), ms);
    if (mx.length) return mx.some(r => r.exchange && r.exchange !== '.');
  } catch (e) {
    if (e.code === 'ENOTFOUND') return false;
    if (!NOT_FOUND.has(e.code)) return true;
  }
  try { await withTimeout(dns.resolve4(domain), ms); return true; }
  catch (e) { return !NOT_FOUND.has(e.code); }
}

module.exports = { isValidEmail, domainAcceptsMail };
