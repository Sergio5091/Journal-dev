# 📖 **Guide Détaillé des Tâches - Dev Journal App**

Ce document explique **en détail** chaque tâche du projet pour que A, B et C sachent exactement quoi faire.

---

# 🔧 **TÂCHES BACKEND (Personne A + C)**

---

## 📦 **1. Setup Environnement Backend**

### **A.1.1 - Créer dossier `backend/`**

```bash
mkdir dev-journal
cd dev-journal
mkdir backend
cd backend
```

**Pourquoi ?** Séparer backend et frontend dans des dossiers distincts.

---

### **A.1.2 - `npm init -y`**

```bash
npm init -y
```

**Ce que ça fait :** Crée un fichier `package.json` avec les infos du projet.

---

### **A.1.3 - Installer dépendances**

```bash
npm install express mongoose dotenv cors
npm install -D nodemon
```

**Détail des packages :**
- **express** : Framework web pour créer l'API
- **mongoose** : ODM pour MongoDB (manipulation facile)
- **dotenv** : Charger variables d'environnement (.env)
- **cors** : Autoriser React à appeler l'API
- **nodemon** (dev) : Redémarre auto le serveur quand code change

---

### **A.1.4 - Créer structure dossiers**

```bash
mkdir config models routes middleware services
```

**Résultat attendu :**
```
backend/
├── config/
├── models/
├── routes/
├── middleware/
└── services/
```

---

### **A.1.5 - Créer `server.js` de base**

**Fichier : `backend/server.js`**

```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Connexion MongoDB
connectDB();

// Route test
app.get('/', (req, res) => {
  res.json({ message: '🚀 Dev Journal API is running!' });
});

// Démarrer serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur sur le port ${PORT}`);
});
```

**Explication :**
- `require('dotenv').config()` → Charge `.env`
- `app.use(cors())` → Autorise requêtes cross-origin
- `app.use(express.json())` → Parse JSON dans requêtes
- `connectDB()` → Connexion MongoDB
- `app.listen()` → Démarre le serveur

---

### **A.1.6 - Ajouter scripts dans `package.json`**

```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

**Utilisation :**
- `npm start` → Mode production (sans auto-reload)
- `npm run dev` → Mode dev (avec auto-reload)

---

## 🗄️ **2. Configuration MongoDB**

### **C.1.1 à C.1.5 - MongoDB Atlas**

**Étapes :**
1. Va sur https://www.mongodb.com/cloud/atlas/register
2. Crée un compte gratuit
3. Clique "Build a Database" → Choisis **M0 FREE**
4. Région : **Europe** (plus proche)
5. Clique "Create Database User" :
   - Username : `devjournal`
   - Password : (génère un mot de passe fort, **COPIE-LE**)
6. Whitelist IP : Clique "Add IP Address" → **0.0.0.0/0** (permet toutes les IP)
7. Clique "Connect" → "Connect your application"
8. Copie la **connection string** :
   ```
   mongodb+srv://devjournal:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

---

### **C.1.6 - Créer fichier `.env`**

**Fichier : `backend/.env`**

```env
MONGODB_URI=mongodb+srv://devjournal:TON_MOT_DE_PASSE@cluster0.xxxxx.mongodb.net/dev-journal?retryWrites=true&w=majority
PORT=5000
NODE_ENV=development
GEMINI_API_KEY=
```

**⚠️ Important :**
- Remplace `<password>` par ton vrai mot de passe
- Ajoute `/dev-journal` avant le `?`
- Ce fichier **NE DOIT PAS** être commit sur GitHub (ajoute-le au `.gitignore`)

---

### **C.1.7 - Créer `config/db.js`**

**Fichier : `backend/config/db.js`**

```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    console.log(`📦 Base de données: ${conn.connection.name}`);
    
  } catch (error) {
    console.error(`❌ Erreur MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

**Explication :**
- `mongoose.connect()` → Connexion à MongoDB
- `process.env.MONGODB_URI` → Lit l'URI depuis `.env`
- `process.exit(1)` → Arrête le serveur si connexion échoue

---

## 📝 **3. Modèles MongoDB**

### **A.2.1 - Créer `models/Entry.js`**

**Fichier : `backend/models/Entry.js`**

```javascript
const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['learning', 'discovery', 'concept', 'bug', 'tip'],
    required: [true, 'Le type est obligatoire']
  },
  title: {
    type: String,
    required: [true, 'Le titre est obligatoire'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  content: {
    type: String,
    required: [true, 'Le contenu est obligatoire'],
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true  // Ajoute createdAt et updatedAt automatiquement
});

module.exports = mongoose.model('Entry', entrySchema);
```

**Explication :**
- **type** : Enum = valeurs autorisées seulement (learning, discovery, etc.)
- **required** : Champ obligatoire
- **trim** : Enlève espaces au début/fin
- **maxlength** : Longueur max
- **timestamps** : Ajoute createdAt et updatedAt auto

---

### **C.2.1 - Créer `models/WeeklyPlan.js`**

**Fichier : `backend/models/WeeklyPlan.js`**

```javascript
const mongoose = require('mongoose');

const daySchema = new mongoose.Schema({
  day: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['éducatif', 'découverte', 'humoristique', 'storytelling'],
    required: true
  },
  angle: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  }
});

const weeklyPlanSchema = new mongoose.Schema({
  generatedAt: {
    type: Date,
    default: Date.now
  },
  days: [daySchema]  // Array de 7 jours
}, {
  timestamps: true
});

module.exports = mongoose.model('WeeklyPlan', weeklyPlanSchema);
```

**Explication :**
- **daySchema** : Schéma pour UN jour
- **days** : Array de `daySchema` (7 jours)
- `[daySchema]` : Syntaxe Mongoose pour array de subdocuments

---

## 🛣️ **4. Routes API CRUD Entries**

### **A.3.1 - Créer `routes/entries.js`**

**Fichier : `backend/routes/entries.js`**

```javascript
const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');

// GET /api/entries - Récupérer toutes les entrées
router.get('/', async (req, res) => {
  try {
    const entries = await Entry.find()
      .sort({ date: -1 })  // Tri date décroissante (plus récent d'abord)
      .limit(100);  // Limite à 100 entrées
    
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/entries/:id - Une entrée spécifique
router.get('/:id', async (req, res) => {
  try {
    const entry = await Entry.findById(req.params.id);
    
    if (!entry) {
      return res.status(404).json({ error: 'Entrée non trouvée' });
    }
    
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/entries - Créer une entrée
router.post('/', async (req, res) => {
  try {
    const { type, title, content } = req.body;
    
    const entry = new Entry({
      type,
      title,
      content
    });
    
    await entry.save();
    
    res.status(201).json(entry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/entries/:id - Supprimer une entrée
router.delete('/:id', async (req, res) => {
  try {
    const entry = await Entry.findByIdAndDelete(req.params.id);
    
    if (!entry) {
      return res.status(404).json({ error: 'Entrée non trouvée' });
    }
    
    res.json({ message: 'Entrée supprimée avec succès', entry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

**Explication :**

**GET /** :
- `Entry.find()` → Récupère toutes
- `.sort({ date: -1 })` → Tri décroissant
- `.limit(100)` → Max 100 entrées

**POST /** :
- `req.body` → Données envoyées par le client
- `new Entry({ ... })` → Crée instance
- `await entry.save()` → Sauvegarde en DB
- `res.status(201)` → Code 201 = Created

**DELETE /:id** :
- `req.params.id` → ID dans l'URL
- `findByIdAndDelete()` → Trouve et supprime
- Si pas trouvé → 404

---

### **A.3.6 - Monter router dans `server.js`**

**Ajoute dans `server.js` :**

```javascript
// Importer le router
const entriesRouter = require('./routes/entries');

// Monter le router
app.use('/api/entries', entriesRouter);
```

**Résultat :** Toutes les routes de `entries.js` sont accessibles sur `/api/entries`

---

## 🔍 **5. Validation & Middlewares**

### **A.4.1 - Créer `middleware/validator.js`**

**Fichier : `backend/middleware/validator.js`**

```javascript
const validateEntry = (req, res, next) => {
  const { type, title, content } = req.body;
  
  // Vérifier que tous les champs sont présents
  if (!type || !title || !content) {
    return res.status(400).json({
      error: 'Tous les champs sont obligatoires (type, title, content)'
    });
  }
  
  // Vérifier que type est valide
  const validTypes = ['learning', 'discovery', 'concept', 'bug', 'tip'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({
      error: `Type invalide. Valeurs autorisées : ${validTypes.join(', ')}`
    });
  }
  
  // Vérifier longueur title
  if (title.trim().length < 3) {
    return res.status(400).json({
      error: 'Le titre doit contenir au moins 3 caractères'
    });
  }
  
  // Vérifier longueur content
  if (content.trim().length < 10) {
    return res.status(400).json({
      error: 'Le contenu doit contenir au moins 10 caractères'
    });
  }
  
  // Tout est OK, passer au prochain middleware
  next();
};

module.exports = { validateEntry };
```

**Explication :**
- `req, res, next` → Signature d'un middleware Express
- Vérifications → Si erreur, retourne 400
- `next()` → Passe au middleware suivant (route handler)

---

### **A.4.3 - Ajouter validator à la route POST**

**Dans `routes/entries.js` :**

```javascript
const { validateEntry } = require('../middleware/validator');

// POST avec validation
router.post('/', validateEntry, async (req, res) => {
  // ... code POST
});
```

**Ordre d'exécution :**
1. Request arrive
2. `validateEntry` s'exécute
3. Si OK → `next()` → Route handler s'exécute
4. Si erreur → Retourne 400, route handler ne s'exécute pas

---

## 🤖 **6. Service IA (Gemini)**

### **C.3.1 - Installer SDK Gemini**

```bash
npm install @google/generative-ai
```

---

### **C.3.2 - Créer `services/ai.js`**

**Fichier : `backend/services/ai.js`**

```javascript
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialiser Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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
```

**Explication :**

**Construction du prompt :**
- `entries.map()` → Transforme entrées en texte
- Template string avec format précis
- Demande JSON pur (sans markdown)

**Appel Gemini :**
- `model.generateContent(prompt)` → Envoie le prompt
- `response.text()` → Récupère la réponse texte

**Parsing :**
- `.replace()` → Enlève ```json et ```
- `JSON.parse()` → Convertit string en objet
- Validation : 7 jours exactement

---

## 🗓️ **7. Routes Planning**

### **C.4.1 - Créer `routes/plans.js`**

**Fichier : `backend/routes/plans.js`**

```javascript
const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');
const WeeklyPlan = require('../models/WeeklyPlan');
const { generateWeeklyPlan } = require('../services/ai');

// POST /api/plans/generate - Générer un nouveau planning
router.post('/generate', async (req, res) => {
  try {
    // 1. Récupérer les dernières entrées
    const entries = await Entry.find()
      .sort({ date: -1 })
      .limit(20);
    
    // 2. Vérifier qu'il y a assez d'entrées
    if (entries.length < 3) {
      return res.status(400).json({
        error: 'Vous devez avoir au moins 3 entrées pour générer un planning'
      });
    }
    
    // 3. Appeler le service IA
    const planData = await generateWeeklyPlan(entries);
    
    // 4. Créer et sauvegarder le planning
    const weeklyPlan = new WeeklyPlan({
      generatedAt: new Date(),
      days: planData.days
    });
    
    await weeklyPlan.save();
    
    // 5. Retourner le planning
    res.status(201).json(weeklyPlan);
    
  } catch (error) {
    console.error('Erreur génération planning:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/plans - Récupérer tous les plannings
router.get('/', async (req, res) => {
  try {
    const plans = await WeeklyPlan.find()
      .sort({ generatedAt: -1 })
      .limit(10);
    
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/plans/latest - Récupérer le dernier planning
router.get('/latest', async (req, res) => {
  try {
    const latestPlan = await WeeklyPlan.findOne()
      .sort({ generatedAt: -1 });
    
    if (!latestPlan) {
      return res.status(404).json({ 
        error: 'Aucun planning généré pour le moment' 
      });
    }
    
    res.json(latestPlan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

**Monter dans server.js :**

```javascript
const plansRouter = require('./routes/plans');
app.use('/api/plans', plansRouter);
```

---

# ⚛️ **TÂCHES FRONTEND (Personne B + C)**

---

## 🚀 **8. Setup Frontend React**

### **B.5.1 - Créer app avec Vite**

```bash
cd dev-journal  # Retourner à la racine
npm create vite@latest frontend -- --template react
cd frontend
npm install
```

**Pourquoi Vite ?** Plus rapide que Create React App

---

### **B.5.2 - Installer dépendances**

```bash
npm install axios react-toastify
```

- **axios** : Faire des requêtes HTTP vers le backend
- **react-toastify** : Notifications toast jolies

---

### **B.5.4 - Créer `services/api.js`**

**Fichier : `frontend/src/services/api.js`**

```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ========== ENTRIES ==========

export const getEntries = async () => {
  const response = await api.get('/entries');
  return response.data;
};

export const createEntry = async (entryData) => {
  const response = await api.post('/entries', entryData);
  return response.data;
};

export const deleteEntry = async (id) => {
  const response = await api.delete(`/entries/${id}`);
  return response.data;
};

// ========== PLANS ==========

export const generatePlan = async () => {
  const response = await api.post('/plans/generate');
  return response.data;
};

export const getLatestPlan = async () => {
  const response = await api.get('/plans/latest');
  return response.data;
};

export const getAllPlans = async () => {
  const response = await api.get('/plans');
  return response.data;
};
```

**Explication :**
- `axios.create()` → Crée instance configurée
- `baseURL` → Toutes les routes partent de là
- Export de fonctions → Import facile dans composants

---

## 📝 **9. Composant EntryForm**

### **B.6.1 - Créer `components/EntryForm.jsx`**

**Fichier : `frontend/src/components/EntryForm.jsx`**

```javascript
import { useState } from 'react';
import { createEntry } from '../services/api';
import { toast } from 'react-toastify';

const EntryForm = ({ onEntryAdded }) => {
  const [formData, setFormData] = useState({
    type: 'learning',
    title: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);

  const entryTypes = [
    { value: 'learning', label: '📚 Apprentissage' },
    { value: 'discovery', label: '💡 Découverte' },
    { value: 'concept', label: '🧠 Concept' },
    { value: 'bug', label: '🐛 Bug' },
    { value: 'tip', label: '🔧 Astuce' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('⚠️ Tous les champs sont obligatoires');
      return;
    }
    
    setLoading(true);
    
    try {
      await createEntry(formData);
      
      // Succès
      toast.success('✅ Entrée ajoutée avec succès !');
      
      // Reset form
      setFormData({
        type: 'learning',
        title: '',
        content: ''
      });
      
      // Notifier parent
      if (onEntryAdded) onEntryAdded();
      
    } catch (error) {
      toast.error(`❌ Erreur: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="entry-form">
      <h2>📝 Ajouter une entrée</h2>
      
      <div className="form-group">
        <label>Type</label>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="form-control"
        >
          {entryTypes.map(t => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      
      <div className="form-group">
        <label>Titre</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Ex: Découverte de React Hooks"
          className="form-control"
        />
      </div>
      
      <div className="form-group">
        <label>Contenu</label>
        <textarea
          name="content"
          value={formData.content}
          onChange={handleChange}
          placeholder="Décris ce que tu as appris..."
          rows="5"
          className="form-control"
        />
      </div>
      
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Ajout en cours...' : '➕ Ajouter'}
      </button>
    </form>
  );
};

export default EntryForm;
```

**Explication :**

**State :**
- `formData` → Données du form
- `loading` → État chargement

**handleChange :**
- `[e.target.name]: e.target.value` → Syntaxe pour mettre à jour dynamiquement

**handleSubmit :**
- `e.preventDefault()` → Empêche rechargement page
- Validation côté client
- `await createEntry()` → Appel API
- `toast.success()` → Notification
- Reset form après succès
- `onEntryAdded()` → Callback pour parent (refresh liste)

---

## 📋 **10. Composant EntryList**

### **A.6.1 - Créer `components/EntryList.jsx`**

**Fichier : `frontend/src/components/EntryList.jsx`**

```javascript
import { useState, useEffect } from 'react';
import { getEntries, deleteEntry } from '../services/api';
import { toast } from 'react-toastify';
import EntryCard from './EntryCard';

const EntryList = ({ refresh }) => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const data = await getEntries();
      setEntries(data);
    } catch (error) {
      toast.error('❌ Erreur chargement entrées');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [refresh]);  // Se re-exécute quand refresh change

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette entrée ?')) return;
    
    try {
      await deleteEntry(id);
      toast.success('✅ Entrée supprimée');
      fetchEntries();  // Refresh
    } catch (error) {
      toast.error('❌ Erreur suppression');
    }
  };

  // Filtrer les entrées
  const filteredEntries = filter === 'all' 
    ? entries 
    : entries.filter(e => e.type === filter);

  const filters = [
    { value: 'all', label: 'Tous' },
    { value: 'learning', label: '📚' },
    { value: 'discovery', label: '💡' },
    { value: 'concept', label: '🧠' },
    { value: 'bug', label: '🐛' },
    { value: 'tip', label: '🔧' }
  ];

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="entry-list">
      <h2>📚 Mes entrées ({entries.length})</h2>
      
      {/* Filtres */}
      <div className="filters">
        {filters.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={filter === f.value ? 'active' : ''}
          >
            {f.label}
          </button>
        ))}
      </div>
      
      {/* Liste */}
      {filteredEntries.length === 0 ? (
        <p className="empty">Aucune entrée pour ce filtre</p>
      ) : (
        <div className="entries-grid">
          {filteredEntries.map(entry => (
            <EntryCard
              key={entry._id}
              entry={entry}
              onDelete={() => handleDelete(entry._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default EntryList;
```

---

## 🗓️ **11. Composant WeeklyPlan**

### **C.6.1 - Créer `components/WeeklyPlan.jsx`**

**Fichier : `frontend/src/components/WeeklyPlan.jsx`**

```javascript
import { useState, useEffect } from 'react';
import { generatePlan, getLatestPlan } from '../services/api';
import { toast } from 'react-toastify';
import DayCard from './DayCard';

const WeeklyPlan = () => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  // Charger dernier plan au mount
  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const latest = await getLatestPlan();
        setPlan(latest);
      } catch (error) {
        // Pas de plan encore, c'est normal
      }
    };
    fetchLatest();
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    
    try {
      const newPlan = await generatePlan();
      setPlan(newPlan);
      toast.success('🎉 Planning généré avec succès !');
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('⚠️ Ajoutez au moins 3 entrées');
      } else {
        toast.error('❌ Erreur génération');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="weekly-plan">
      <h2>🗓️ Planning Hebdomadaire</h2>
      
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="btn-generate"
      >
        {loading ? '⏳ Génération en cours...' : '🤖 Générer mon planning'}
      </button>
      
      {loading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>L'IA crée votre planning personnalisé...</p>
        </div>
      )}
      
      {plan && !loading && (
        <div className="days-grid">
          {plan.days.map((day, index) => (
            <DayCard key={index} day={day} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WeeklyPlan;
```

---

## 🎨 **12. Styling & UX**

### **B.8.1 - Créer `App.css` global**

**Fichier : `frontend/src/App.css`**

```css
/* Reset & Variables */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary: #6366f1;
  --secondary: #8b5cf6;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
  
  --bg: #f9fafb;
  --surface: #ffffff;
  --text: #1f2937;
  --text-light: #6b7280;
  
  --border: #e5e7eb;
  --radius: 12px;
  --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

body {
  font-family: 'Inter', -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
}

/* Layout */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

/* Buttons */
button {
  padding: 0.75rem 1.5rem;
  border-radius: var(--radius);
  border: none;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.btn-primary {
  background: var(--primary);
  color: white;
}

/* Form */
.form-group {
  margin-bottom: 1.5rem;
}

.form-control {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  font-size: 1rem;
}

/* Cards */
.card {
  background: var(--surface);
  padding: 1.5rem;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

/* Grid */
.days-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

/* Responsive */
@media (max-width: 768px) {
  .days-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## 🎯 **13. Intégration finale dans App.jsx**

### **C.7.3 - Assembler tous les composants**

**Fichier : `frontend/src/App.jsx`**

```javascript
import { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

import Header from './components/Header';
import EntryForm from './components/EntryForm';
import EntryList from './components/EntryList';
import WeeklyPlan from './components/WeeklyPlan';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleEntryAdded = () => {
    // Force refresh de EntryList
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <EntryForm onEntryAdded={handleEntryAdded} />
        <EntryList refresh={refreshKey} />
        <WeeklyPlan />
      </div>
      
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
      />
    </div>
  );
}

export default App;
```

**Explication :**
- `refreshKey` → Quand change, EntryList se refresh
- `handleEntryAdded` → Incrémente refreshKey
- `ToastContainer` → Nécessaire pour react-toastify

---

## ✅ **RÉCAPITULATIF COMPLET**

### **Technologies utilisées :**
- **Backend** : Node.js, Express, MongoDB (Atlas), Mongoose
- **Frontend** : React (Vite), Axios, React Toastify
- **IA** : Google Gemini API

### **Structure finale :**
```
dev-journal/
├── backend/
│   ├── config/db.js
│   ├── models/Entry.js, WeeklyPlan.js
│   ├── routes/entries.js, plans.js
│   ├── services/ai.js
│   ├── middleware/validator.js
│   ├── server.js
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── EntryForm.jsx
    │   │   ├── EntryList.jsx
    │   │   ├── EntryCard.jsx
    │   │   ├── WeeklyPlan.jsx
    │   │   └── DayCard.jsx
    │   ├── services/api.js
    │   ├── App.jsx
    │   └── App.css
    └── package.json
```

---

## 🚀 **PRÊT À DÉVELOPPER !**

Avec ce guide, chaque personne sait **exactement** quoi faire et **comment** le faire ! 💪