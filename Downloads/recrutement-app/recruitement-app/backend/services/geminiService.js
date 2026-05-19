const { GoogleGenerativeAI } = require('@google/generative-ai');

// ── Initialise Gemini ─────────────────────────────────────
function getGemini() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
}

// ── Extrait le nom et le poste depuis un mail ─────────────
// Retourne : { candidateName, jobPosition, confidence }
async function extractCandidateInfo(mail) {
  const model = getGemini();

  const prompt = `
Tu es un assistant RH multilingue. Analyse ce mail de candidature et extrait les informations suivantes.
Le mail peut être rédigé dans n'importe quelle langue, y compris le français, l'anglais, le néerlandais, l'allemand, etc.
Si nécessaire, comprends le texte dans sa langue d'origine.

MAIL REÇU :
- Expéditeur : ${mail.from}
- Objet : ${mail.subject}
- Contenu : ${mail.body}

INSTRUCTIONS :
1. Trouve le NOM COMPLET du candidat (depuis l'expéditeur ou le corps du mail)
2. Trouve le POSTE SOUHAITÉ (depuis l'objet ou le corps du mail)
3. Indique ta confiance : "haute", "moyenne" ou "faible"

Réponds UNIQUEMENT en JSON valide, sans commentaires ni balises markdown :
{
  "candidateName": "Prénom Nom",
  "jobPosition": "Intitulé du poste",
  "confidence": "haute|moyenne|faible",
  "notes": "remarque si besoin"
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  // Nettoie les éventuels backticks markdown
  const clean = text.replace(/```json|```/g, '').trim();

  try {
    const parsed = JSON.parse(clean);
    return normalizeExtractionResult(parsed, mail);
  } catch {
    // Si le JSON est invalide, retourne une valeur de secours
    return normalizeExtractionResult({
      candidateName: extractNameFromEmail(mail.from),
      jobPosition: extractJobPositionFromText(mail.subject, mail.body),
      confidence: 'faible',
      notes: 'Extraction automatique échouée — vérification manuelle requise',
    }, mail);
  }
}

function normalizeExtractionResult(info, mail) {
  const candidateName = typeof info.candidateName === 'string' && info.candidateName.trim()
    ? info.candidateName.trim()
    : extractNameFromEmail(mail.from);

  const jobPosition = typeof info.jobPosition === 'string' && info.jobPosition.trim()
    ? info.jobPosition.trim()
    : extractJobPositionFromText(mail.subject, mail.body) || 'Poste non détecté';

  const confidence = ['haute', 'moyenne', 'faible'].includes(info.confidence)
    ? info.confidence
    : 'faible';

  const notes = typeof info.notes === 'string' ? info.notes.trim() : '';

  return { candidateName, jobPosition, confidence, notes };
}

function extractJobPositionFromText(subject, body) {
  const text = `${subject || ''}\n${body || ''}`;
  const patterns = [
    /poste(?:\s+(?:de|pour|:))?\s*([\w\séèêéàâîôûççÉÈÀÊÂÎÔÛÇ'\/\-]+)/i,
    /candidature(?:.*?)(?:poste|post)\s+(?:de|pour)?\s*([\w\séèêéàâîôûççÉÈÀÊÂÎÔÛÇ'\/\-]+)/i,
    /pour\s+le\s+poste\s+de\s*([\w\séèêéàâîôûççÉÈÀÊÂÎÔÛÇ'\/\-]+)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/\s+/g, ' ');
    }
  }
  return null;
}

// ── Génère une réponse personnalisée pour le candidat ─────
// Retourne : { subject, body }
async function generateReply(mail, candidateInfo, companyTemplate = null) {
  const info = normalizeReplyCandidateInfo(candidateInfo, mail);
  const model = getGemini();

  const templateInstruction = companyTemplate
    ? `Utilise ce modèle de réponse de l'entreprise comme base :\n${companyTemplate}\n\nAdapte-le avec les informations du candidat.`
    : `Rédige une réponse professionnelle et chaleureuse.`;

  const prompt = `
Tu es chargé de répondre à une candidature au nom de l'équipe RH.

INFORMATIONS DU CANDIDAT :
- Nom : ${info.candidateName}
- Poste souhaité : ${info.jobPosition}
- Mail original (objet) : ${mail.subject}

${templateInstruction}

La réponse doit :
1. Commencer par "Bonjour [prénom du candidat],"
2. Accuser réception de sa candidature pour le poste de [poste]
3. Lui indiquer que son dossier sera étudié attentivement
4. Préciser qu'il sera recontacté dans les prochains jours si son profil correspond
5. Terminer par une formule de politesse professionnelle
6. Être en français, naturelle et humaine (pas robotique)

Réponds UNIQUEMENT en JSON valide, sans balises markdown :
{
  "subject": "Objet du mail de réponse",
  "body": "Corps complet du mail"
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  const clean = text.replace(/```json|```/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    // Réponse de secours si le JSON échoue
    const safeInfo = normalizeReplyCandidateInfo(candidateInfo, mail);
    const firstName = safeInfo.candidateName.split(' ')[0];
    return {
      subject: `Re: Candidature - ${safeInfo.jobPosition}`,
      body: `Bonjour ${firstName},\n\nNous avons bien reçu votre candidature pour le poste de ${safeInfo.jobPosition} et nous vous en remercions.\n\nVotre dossier sera étudié avec attention. Nous vous contacterons dans les prochains jours si votre profil correspond à nos besoins.\n\nCordialement,\nL'équipe RH`,
    };
  }
}

function normalizeReplyCandidateInfo(candidateInfo, mail) {
  const candidateName = candidateInfo?.candidateName?.trim()
    ? candidateInfo.candidateName.trim()
    : extractNameFromEmail(mail.from);

  const jobPosition = candidateInfo?.jobPosition?.trim()
    ? candidateInfo.jobPosition.trim()
    : extractJobPositionFromText(mail.subject, mail.body) || 'Poste non détecté';

  return { candidateName, jobPosition };
}

// ── Utilitaire : extrait le nom depuis une adresse e-mail ─
function extractNameFromEmail(from) {
  // Format : "Prénom Nom <email@domain.com>"
  const match = from.match(/^"?([^"<]+)"?\s*</);
  if (match) return match[1].trim();
  // Format : "email@domain.com"
  const emailPart = from.replace(/<.*>/, '').trim();
  return emailPart || 'Candidat';
}

module.exports = { extractCandidateInfo, generateReply, extractNameFromEmail, extractJobPositionFromText };
