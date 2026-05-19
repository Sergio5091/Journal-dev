const { google } = require('googleapis');

// ── Initialise le client OAuth Google ────────────────────
function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

// ── Génère l'URL de connexion Google ─────────────────────
function getAuthUrl() {
  const oauth2Client = getOAuthClient();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    prompt: 'consent',
  });
}

// ── Échange le code contre les tokens ────────────────────
async function getTokensFromCode(code) {
  const oauth2Client = getOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

// ── Récupère les mails de la boîte de réception ──────────
// maxResults : nombre de mails à récupérer (défaut 100)
async function fetchCandidatureMails(tokens, maxResults = 100, initialPageToken = null, gmailQuery = 'in:inbox') {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
  const mails = [];
  let pageToken = initialPageToken;

  while (mails.length < maxResults) {
    const pageSize = Math.min(100, maxResults - mails.length);
    const listRes = await gmail.users.messages.list({
      userId: 'me',
      q: gmailQuery,
      maxResults: pageSize,
      pageToken,
    });

    const messages = listRes.data.messages || [];
    if (messages.length === 0) break;

    const pageMails = await Promise.all(
      messages.map(async (msg) => {
        const detail = await gmail.users.messages.get({
          userId: 'me',
          id: msg.id,
          format: 'full',
        });
        return parseMailDetail(detail.data);
      })
    );

    mails.push(...pageMails);
    pageToken = listRes.data.nextPageToken;
    if (!pageToken) break;
  }

  return { mails: mails.slice(0, maxResults), nextPageToken: pageToken || null };
}

const normalizeBase64 = (data) => {
  if (!data) return null;
  return data.replace(/-/g, '+').replace(/_/g, '/');
};

// ── Parse un mail brut Gmail en objet lisible ─────────────
function parseMailDetail(raw) {
  const headers = raw.payload.headers || [];
  const get = (name) => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || '';

  let body = '';
  const attachments = [];

  const collectParts = (parts) => {
    for (const part of parts) {
      if (part.parts) {
        collectParts(part.parts);
      }

      if (!body && part.mimeType === 'text/plain' && part.body?.data) {
        body = Buffer.from(part.body.data, 'base64').toString('utf-8');
      }

      if (part.filename && part.filename.length > 0) {
        attachments.push({
          name: part.filename,
          mimeType: part.mimeType,
          attachmentId: part.body?.attachmentId || null,
          size: part.body?.size || 0,
          partId: part.partId || null,
          content: part.body?.data ? normalizeBase64(part.body.data) : null,
        });
      }
    }
  };

  collectParts(raw.payload.parts || [raw.payload]);

  return {
    id: raw.id,
    threadId: raw.threadId,
    from: get('From'),
    to: get('To'),
    subject: get('Subject'),
    date: get('Date'),
    body: body.slice(0, 3000), // limite à 3000 chars pour l'IA
    hasCV: attachments.some(a =>
      a.name.toLowerCase().includes('.pdf') ||
      a.name.toLowerCase().includes('.doc')
    ),
    attachments,
    snippet: raw.snippet || '',
  };
}

async function getMailDetailById(tokens, messageId) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
  const detail = await gmail.users.messages.get({
    userId: 'me',
    id: messageId,
    format: 'full',
  });

  const mailDetail = parseMailDetail(detail.data);
  const attachments = await Promise.all(
    mailDetail.attachments.map(async (attachment) => {
      if (!attachment.content && attachment.attachmentId && attachment.mimeType.startsWith('image/')) {
        try {
          const att = await gmail.users.messages.attachments.get({
            userId: 'me',
            messageId,
            id: attachment.attachmentId,
          });
          return {
            ...attachment,
            content: normalizeBase64(att.data.data || ''),
          };
        } catch (err) {
          return attachment;
        }
      }
      return attachment;
    })
  );

  return { ...mailDetail, attachments };
}

// ── Envoie un mail de réponse ─────────────────────────────
// to       : adresse du candidat
// subject  : objet du mail
// bodyText : corps de la réponse en texte brut
// messageId: id du mail original pour marquer comme lu après envoi
async function markMessageAsRead(tokens, messageId) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
  return gmail.users.messages.modify({
    userId: 'me',
    id: messageId,
    requestBody: { removeLabelIds: ['UNREAD'] },
  });
}

async function sendReply(tokens, { to, subject, bodyText, threadId, messageId }) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  // Encode le mail en base64 (format RFC 2822)
  const rawMessage = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    bodyText,
  ].join('\n');

  const encodedMessage = Buffer.from(rawMessage)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodedMessage,
      threadId: threadId || undefined, // répond dans le même thread
    },
  });

  if (messageId) {
    try {
      await markMessageAsRead(tokens, messageId);
    } catch (err) {
      console.warn('Impossible de marquer le mail comme lu :', err.message);
    }
  }

  return res.data;
}

module.exports = { getAuthUrl, getTokensFromCode, fetchCandidatureMails, getMailDetailById, markMessageAsRead, sendReply };
