const express = require('express');
const router = express.Router();
const { getAuthUrl, getTokensFromCode } = require('../services/gmailService');

// ── GET /auth/google ──────────────────────────────────────
// Redirige le RH vers la page de connexion Google
router.get('/google', (req, res) => {
  const url = getAuthUrl();
  res.redirect(url);
});

// ── GET /auth/google/callback ─────────────────────────────
// Google redirige ici après connexion
// Stocke les tokens en session et redirige vers le frontend
router.get('/google/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.redirect(`${process.env.FRONTEND_URL}?error=auth_refused`);
  }

  try {
    const tokens = await getTokensFromCode(code);
    // Stocke les tokens en session (sécurisé, côté serveur)
    req.session.tokens = tokens;
    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  } catch (err) {
    console.error('Erreur OAuth callback:', err.message);
    res.redirect(`${process.env.FRONTEND_URL}?error=auth_failed`);
  }
});

// ── GET /auth/status ──────────────────────────────────────
// Vérifie si le RH est connecté
router.get('/status', (req, res) => {
  const isConnected = !!(req.session?.tokens?.access_token);
  res.json({ connected: isConnected });
});

// ── POST /auth/logout ─────────────────────────────────────
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

module.exports = router;
