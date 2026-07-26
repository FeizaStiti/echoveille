const { getStore } = require('@netlify/blobs');
const { requireAuth } = require('./utils/auth');

exports.handler = async (event) => {
  const authError = requireAuth(event);
  if (authError) return authError;

  const key = event.queryStringParameters && event.queryStringParameters.key;
  const nom = (event.queryStringParameters && event.queryStringParameters.nom) || 'fichier';
  if (!key) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Paramètre key manquant.' }) };
  }

  try {
    const store = getStore('echoveille-files');
    const arrayBuffer = await store.get(key, { type: 'arrayBuffer' });
    if (!arrayBuffer) {
      return { statusCode: 404, body: JSON.stringify({ error: 'Fichier introuvable.' }) };
    }
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${nom.replace(/[^a-zA-Z0-9.\-_ ]/g, '_')}"`,
      },
      body: Buffer.from(arrayBuffer).toString('base64'),
      isBase64Encoded: true,
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
