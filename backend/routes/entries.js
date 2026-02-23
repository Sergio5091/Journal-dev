const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');
const validateEntry = require('../middleware/validator.js').validateEntry;
// GET /entries - Récupérer toutes les entrées

router.get('/', async (req, res) => {
    try {
        const entries = await Entry.find().sort({ createdAt: -1 }).limit(100);
        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }

});
// GET /entries/:id - Récupérer une entrée par ID
router.get('/:id', async (req, res) => {
    try {
        const entry = await Entry.findById(req.params.id);
        if (!entry) {
            return res.status(404).json({ message: 'Entry not found' });
        }
        res.jsons(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

// POST /entries - Créer une nouvelle entrée 

router.post('/', validateEntry, async (req, res) => {
    try {
        const { type, title, content } = req.body;

        const entry = new Entry({
            type,
            title,
            content,
        });

        await entry.save();

        res.status(201).json(entry);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
})

// DELETE /entries/:id - Supprimer une entrée par ID

router.delete('/:id', async(req, res) => {
    try {
        const entry = await Entry.findByIdAndDelete(req.params.id);
        if(!entry) {
            return res.status(404).json({ message: 'Entry not found' });
        }
        res.json({ message: 'Entry deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})
module.exports = router;
