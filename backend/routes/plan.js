const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');
const WeeklyPlan = require('../models/WeeklyPlan');
const  { generateWeeklyPlan }  = require('../services/ai.js');
console.log("Voici la fonction generateWeeklyPlan:", generateWeeklyPlan);

// POST /api/plans/generate - Générer un nouveau planning
router.post('/generate', async (req, res) => {
    try {
        // Récupérer les 20 dernières entrées
        const entries = await Entry.find().sort({ createdAt: -1 }).limit(20);
        if (entries.length === 0) {
            return res.status(400).json({ message: 'Aucune entrée trouvée pour générer un planning.' });
        }
        if (entries.length < 2) {
            return res.status(400).json({ message: 'Au moins 2 entrées sont nécessaires pour générer un planning pertinent.' });

        }
        // Générer le planning avec Gemini
        const planDate = await generateWeeklyPlan(entries);
        console.log("Voici le résultat de generateWeeklyPlan:", planDate);
        if (!planDate) {
            return res.status(500).json({ message: 'Erreur lors de la génération du planning.' });
        }
        //créer une nouvelle instance de WeeklyPlan et la sauvegarder dans la base de données
        const weeklyPlan = new WeeklyPlan({
            generatedAt: new Date(),
            days: planDate.days,
        })

        await weeklyPlan.save();

        // Retourner le planning généré
        res.status(201).json(weeklyPlan);
    } catch (error) {
        console.error('Erreur lors de la génération du planning:', error);
        res.status(error.status || 500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
})


router.get('/', async (req, res) => {
    try {
        const plans = (await WeeklyPlan.find()).sort((a, b) => b.generatedAt - a.generatedAt);
        res.json(plans);
    }catch (error) {
        console.error('Erreur lors de la récupération des plannings:', error);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
})

router.get('/latest', async (req, res) => {
    try {
        const latestPlan = await WeeklyPlan.findOne().sort({ generatedAt: -1 });
        if(!latestPlan) {
            return res.status(404).json({ message: 'Aucun planning trouvé.' });
        }
        res.json(latestPlan);
    }catch (error) {
        console.error('Erreur lors de la récupération du dernier planning:', error);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
})
module.exports = router;

