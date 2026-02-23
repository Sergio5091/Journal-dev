const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialiser Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "models/gemini-2.0-flash" });

/**
 * Lister les modèles disponibles
 */
const listModels = async () => {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    if (data.models) {
      console.log("Available models:", data.models.map(m => m.name));
    } else {
      console.log("Error listing models:", data);
    }
  } catch (error) {
    console.error("Error fetching models:", error);
  }
};


/**
 * Génère un planning hebdomadaire basé sur les entrées du journal
 * @param {Array} entries - Tableau d'entrées (max 20)
 * @returns {Object} Planning avec 7 jours
 */
const generateWeeklyPlan = async (entries) => {
  try {
    // Construire le prompt avec les entrées
    const entriesText = entries.map(e => 
      `[${e.type}] ${e.title}: ${e.content}`
    ).join('\n\n');
    
    const prompt = `Tu es un expert en création de contenu pour développeurs web.

Voici les dernières entrées du journal d'apprentissage d'un développeur :

${entriesText}

Génère un planning de 7 idées de posts (Lundi à Dimanche) basées sur ces apprentissages.

Pour chaque jour, propose :
- Un titre accrocheur
- Un type de contenu parmi : éducatif, découverte, humoristique, storytelling
- Un angle original
- Une description détaillée du contenu suggéré

IMPORTANT : Réponds UNIQUEMENT avec un objet JSON valide dans ce format exact, sans markdown :

{
  "days": [
    {
      "day": "Lundi",
      "title": "...",
      "type": "éducatif",
      "angle": "...",
      "description": "..."
    },
    {
      "day": "Mardi",
      "title": "...",
      "type": "découverte",
      "angle": "...",
      "description": "..."
    }
    // ... jusqu'à Dimanche (7 jours)
  ]
}`;

    // Appeler Gemini
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parser le JSON
    // Enlever les markdown backticks si présents
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const plan = JSON.parse(cleanText);
    
    // Vérifier que c'est bien 7 jours
    if (!plan.days || plan.days.length !== 7) {
      throw new Error('Le planning doit contenir exactement 7 jours');
    }
    
    return plan;
    
  } catch (error) {
    console.error('❌ Erreur génération IA:', error);
    throw new Error(`Erreur lors de la génération du planning: ${error.message}`);
  }
};

module.exports = { generateWeeklyPlan };