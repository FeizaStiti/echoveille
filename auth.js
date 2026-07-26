const jwt = require('jsonwebtoken');
const cookie = require('cookie');

const COOKIE_NAME = 'ev_session';
const SECRET = process.env.APP_SECRET || 'dev-secret-change-me';

function signSession() {
  const token = jwt.sign({ ok: true }, SECRET, { expiresIn: '12h' });
  return cookie.serialize(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

function clearSessionCookie() {
  return cookie.serialize(COOKIE_NAME, '', {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
}

function isAuthenticated(event) {
  const header = event.headers.cookie || event.headers.Cookie || '';
  const cookies = cookie.parse(header);
  const token = cookies[COOKIE_NAME];
  if (!token) return false;
  try {
    jwt.verify(token, SECRET);
    return true;
  } catch (e) {
    return false;
  }
}

function requireAuth(event) {
  if (!isAuthenticated(event)) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: 'Session expirée ou absente. Veuillez vous reconnecter.' }),
    };
  }
  return null;
}

module.exports = { signSession, clearSessionCookie, isAuthenticated, requireAuth, COOKIE_NAME };
