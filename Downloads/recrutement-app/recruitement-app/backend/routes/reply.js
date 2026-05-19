const express = require('express');
const router = express.Router();
const { sendReply } = require('../services/gmailService');
const { generateReply } = require('../services/geminiService');

function requireAuth(req, res, next) {
  if (!req.session?.tokens?.access_token) {
    return res.status(401).json({ error: 'Non connecté' });
  }
  next();
}

// ── POST /reply/generate ──────────────────────────────────
// Génère une réponse personnalisée (sans l'envoyer)
// Body: { mail, candidateInfo }
router.post('/generate', requireAuth, async (req, res) => {
  try {
    const { mail, candidateInfo } = req.body;

    if (!mail || !candidateInfo) {
      return res.status(400).json({ error: 'Champs manquants: mail et candidateInfo requis' });
    }

    let reply;
    try {
      reply = await generateReply(mail, candidateInfo);
    } catch (err) {
      console.error('Gemini generation failed, fallback will be used:', err.message);
    }

    if (!reply || !reply.subject || !reply.body) {
      const firstName = (candidateInfo?.candidateName || mail.from || 'Candidat').split(' ')[0];
      reply = {
        subject: `Re: Candidature - ${candidateInfo?.jobPosition || 'votre candidature'}`,
        body: `Bonjour ${firstName},\n\nNous avons bien reçu votre candidature pour le poste de ${candidateInfo?.jobPosition || 'votre candidature'} et nous vous en remercions.\n\nVotre dossier sera étudié avec attention. Nous vous contacterons dans les prochains jours si votre profil correspond à nos besoins.\n\nCordialement,\nL'équipe RH`,
      };
    }

    res.json({
      success: true,
      reply: {
        to: mail.from,
        subject: reply.subject,
        body: reply.body,
        threadId: mail.threadId,
      }
    });

  } catch (err) {
    console.error('Erreur /reply/generate:', err.message);
    res.status(500).json({ error: 'Erreur lors de la génération de la réponse', details: err.message });
  }
});

// ── POST /reply/send ──────────────────────────────────────
// Envoie la réponse validée par le RH via Gmail API
// Body: { to, subject, body, threadId, messageId }
router.post('/send', requireAuth, async (req, res) => {
  try {
    const { to, subject, body, threadId, messageId } = req.body;

    if (!to || !subject || !body) {
      return res.status(400).json({ error: 'Champs manquants: to, subject, body requis' });
    }

    const tokens = req.session.tokens;

    // Envoie via Gmail API officielle
    const result = await sendReply(tokens, { to, subject, bodyText: body, threadId, messageId });

    res.json({
      success: true,
      messageId: result.id,
      message: 'Réponse envoyée avec succès',
    });

  } catch (err) {
    console.error('Erreur /reply/send:', err.message);
    res.status(500).json({ error: 'Erreur lors de l\'envoi', details: err.message });
  }
});

module.exports = router;
