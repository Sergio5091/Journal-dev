const express = require('express');
const router = express.Router();
const { fetchCandidatureMails, getMailDetailById, markMessageAsRead } = require('../services/gmailService');
const { extractCandidateInfo, extractNameFromEmail, extractJobPositionFromText } = require('../services/geminiService');

// ── Middleware : vérifie que le RH est connecté ───────────
function requireAuth(req, res, next) {
  if (!req.session?.tokens?.access_token) {
    return res.status(401).json({ error: 'Non connecté. Veuillez vous connecter via /auth/google' });
  }
  next();
}

// ── GET /mails/stats ─────────────────────────────────────
// Récupère les stats globales du compte Gmail
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const tokens = req.session.tokens;
    const { google } = require('googleapis');
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    oauth2Client.setCredentials(tokens);

    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    // Récupère les infos du profil
    const profile = await gmail.users.getProfile({ userId: 'me' });

    // Compte les mails par statut
    const inboxRes = await gmail.users.messages.list({
      userId: 'me',
      q: 'in:inbox',
      maxResults: 1,
    });

    const unreadsRes = await gmail.users.messages.list({
      userId: 'me',
      q: 'is:unread in:inbox',
      maxResults: 1,
    });

    const repliedRes = await gmail.users.messages.list({
      userId: 'me',
      q: 'has:reply in:inbox',
      maxResults: 1,
    });

    res.json({
      email: profile.data.emailAddress,
      messagesTotal: profile.data.messagesTotal || 0,
      threadsTotal: profile.data.threadsTotal || 0,
      inboxTotal: inboxRes.data.resultSizeEstimate || 0,
      unreadsTotal: unreadsRes.data.resultSizeEstimate || 0,
      repliedTotal: repliedRes.data.resultSizeEstimate || 0,
    });

  } catch (err) {
    console.error('Erreur /mails/stats:', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération des stats', details: err.message });
  }
});

// ── GET /mails ────────────────────────────────────────────
// Récupère les mails de la boîte de réception + extrait nom/poste pour chacun
// ?limit=100  (optionnel, défaut 100)
// ?pageToken=... pour pagination Gmail
// ?dateStart=YYYY-MM-DD&dateEnd=YYYY-MM-DD pour intervalle de date
router.get('/', requireAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const pageToken = req.query.pageToken || null;
    const dateStart = req.query.dateStart || null;
    const dateEnd = req.query.dateEnd || null;
    const tokens = req.session.tokens;

    const convertDate = (date) => {
      if (!date) return null;
      const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!match) return null;
      return `${match[1]}/${match[2]}/${match[3]}`;
    };

    const convertToNextDay = (date) => {
      if (!date) return null;
      const d = new Date(date);
      d.setDate(d.getDate() + 1);
      const year = d.getUTCFullYear();
      const month = String(d.getUTCMonth() + 1).padStart(2, '0');
      const day = String(d.getUTCDate()).padStart(2, '0');
      return `${year}/${month}/${day}`;
    };

    const after = convertDate(dateStart);
    const before = dateEnd ? convertToNextDay(dateEnd) : null;
    if ((dateStart && !after) || (dateEnd && !before)) {
      return res.status(400).json({ error: 'Format de date invalide. Utilisez YYYY-MM-DD.' });
    }

    let gmailQuery = 'in:inbox';
    if (after) gmailQuery += ` after:${after}`;
    if (before) gmailQuery += ` before:${before}`;

    // 1. Récupère les mails depuis Gmail
    const { mails, nextPageToken } = await fetchCandidatureMails(tokens, limit, pageToken, gmailQuery);

    // 2. Calcule les threads déjà répondus pour retrouver le statut après reconnexion
    const { google } = require('googleapis');
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    oauth2Client.setCredentials(tokens);
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
    const profile = await gmail.users.getProfile({ userId: 'me' });
    const userEmail = profile.data.emailAddress?.toLowerCase() || '';

    const threadIds = [...new Set(mails.map(m => m.threadId).filter(Boolean))];
    const threadReplyMap = new Map();
    await Promise.all(threadIds.map(async (threadId) => {
      try {
        const thread = await gmail.users.threads.get({
          userId: 'me',
          id: threadId,
          format: 'metadata',
          metadataHeaders: ['From'],
        });

        const replied = (thread.data.messages || []).some((msg) => {
          const fromHeader = (msg.payload?.headers || []).find(h => h.name.toLowerCase() === 'from')?.value?.toLowerCase() || '';
          return (msg.labelIds || []).includes('SENT') || fromHeader.includes(userEmail);
        });

        threadReplyMap.set(threadId, replied);
      } catch (err) {
        threadReplyMap.set(threadId, false);
      }
    }));

    if (mails.length === 0) {
      return res.json({ mails: [], total: 0 });
    }

    // 2. Pour chaque mail, tente d'extraire nom + poste avec Gemini.
    // Si Gemini est indisponible, on retourne quand même les mails.
    const skipExtraction = req.query.extract === 'false' || !process.env.GEMINI_API_KEY;
    const results = [];
    const batchSize = 5;

    for (let i = 0; i < mails.length; i += batchSize) {
      const batch = mails.slice(i, i + batchSize);
      const extracted = await Promise.all(
        batch.map(async (mail) => {
          let info = {
            candidateName: extractNameFromEmail(mail.from),
            jobPosition: extractJobPositionFromText(mail.subject, mail.body) || 'Poste non détecté',
            confidence: 'faible',
            notes: skipExtraction ? 'Extraction ignorée' : 'Extraction IA indisponible',
          };

          if (!skipExtraction) {
            try {
              info = await extractCandidateInfo(mail);
            } catch (err) {
              console.warn('Extraction Gemini échouée pour le mail', mail.id, err.message);
            }
          }

          const isReplied = threadReplyMap.get(mail.threadId) || false;
          return {
            ...mail,
            candidateName: info.candidateName,
            jobPosition: info.jobPosition,
            extractionConfidence: info.confidence,
            extractionNotes: info.notes,
            status: isReplied ? 'replied' : 'pending',
          };
        })
      );
      results.push(...extracted);

      if (!skipExtraction && i + batchSize < mails.length) {
        await new Promise(r => setTimeout(r, 4000));
      }
    }

    res.json({ mails: results, total: results.length, extractionEnabled: !skipExtraction, nextPageToken });

  } catch (err) {
    console.error('Erreur /mails:', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération des mails', details: err.message });
  }
});

// ── POST /mails/:id/read ──────────────────────────────────
// Marque un mail comme lu dans Gmail
router.post('/:id/read', requireAuth, async (req, res) => {
  try {
    const tokens = req.session.tokens;
    await markMessageAsRead(tokens, req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error('Erreur /mails/:id/read', err.message);
    res.status(500).json({ error: 'Erreur lors du marquage du mail comme lu', details: err.message });
  }
});

// ── GET /mails/:id ────────────────────────────────────────
// Récupère le détail d'un mail spécifique
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const tokens = req.session.tokens;
    const mail = await getMailDetailById(tokens, req.params.id);
    res.json({ mail });
  } catch (err) {
    console.error('Erreur /mails/:id', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération du détail du mail', details: err.message });
  }
});

module.exports = router;
