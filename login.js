const { signSession } = require('./utils/auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Méthode non autorisée' };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Requête invalide' }) };
  }

  const { password } = body;
  const expected = process.env.APP_PASSWORD;

  if (!expected) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "APP_PASSWORD n'est pas configuré sur le serveur." }),
    };
  }

  if (password !== expected) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Mot de passe incorrect.' }) };
  }

  return {
    statusCode: 200,
    headers: { 'Set-Cookie': signSession(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true }),
  };
};
