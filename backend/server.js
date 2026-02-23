require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
// Importer les routes
const entriesRoutes = require('./routes/entries');
const planRoutes = require('./routes/plan');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/entries', entriesRoutes);
app.use('/plans', planRoutes);


// Connexion à MongoDB
connectDB();

// Routes...
app.get('/', (req, res) => {
    res.json({ message: '🚀 Dev Journal API is running!' });
});

// Démarrer le serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Serveur démarré sur le port ${PORT}`);
});