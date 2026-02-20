# 🎯 **Plan de Développement Express - 2 JOURS**
## Dev Journal App - Programme Intensif

---

## 📁 **Structure du Projet**

```
dev-journal/
├── backend/
│   ├── config/
│   │   └── db.js                    # Configuration MongoDB
│   ├── models/
│   │   ├── Entry.js                 # Schéma Entry
│   │   └── WeeklyPlan.js            # Schéma WeeklyPlan
│   ├── routes/
│   │   ├── entries.js               # Routes CRUD entries
│   │   └── plans.js                 # Routes planning
│   ├── services/
│   │   └── ai.js                    # Service API IA (Gemini)
│   ├── middleware/
│   │   ├── errorHandler.js          # Gestion erreurs
│   │   └── validator.js             # Validation données
│   ├── .env                         # Variables d'environnement
│   ├── .env.example                 # Template .env
│   ├── .gitignore
│   ├── server.js                    # Point d'entrée
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── EntryForm.jsx        # Formulaire ajout entrée
    │   │   ├── EntryList.jsx        # Liste des entrées
    │   │   ├── EntryCard.jsx        # Carte d'une entrée
    │   │   ├── WeeklyPlan.jsx       # Affichage planning
    │   │   ├── DayCard.jsx          # Carte d'un jour
    │   │   └── Header.jsx           # En-tête app
    │   ├── services/
    │   │   └── api.js               # Appels API backend
    │   ├── App.jsx                  # Composant principal
    │   ├── App.css                  # Styles
    │   └── main.jsx                 # Point d'entrée
    ├── package.json
    └── vite.config.js
```

---

# 📅 **JOUR 1 - BACKEND COMPLET**

## 🌅 **MATIN (9h - 13h) - 4h**

---

### ⏰ **9h00 - 9h30 | PROBLÈME 1 : Setup Environnement** (30 min)

#### Micro-tâches :
- [ ] **1.1.1** - Vérifier Node.js installé (`node --version`)
- [ ] **1.1.2** - Créer dossier `dev-journal/backend`
- [ ] **1.1.3** - `npm init -y`
- [ ] **1.1.4** - Installer dépendances :
  ```bash
  npm install express mongoose dotenv cors
  npm install -D nodemon
  ```
- [ ] **1.2.1** - Créer compte MongoDB Atlas (si pas fait)
- [ ] **1.2.2** - Créer cluster gratuit M0
- [ ] **1.2.3** - Créer utilisateur DB
- [ ] **1.2.4** - Whitelist IP (0.0.0.0/0)
- [ ] **1.2.5** - Copier connection string
- [ ] **1.3.1** - Créer fichier `.env`
- [ ] **1.3.2** - Ajouter `MONGODB_URI`, `PORT`, `GEMINI_API_KEY`
- [ ] **1.4.1** - Créer `config/db.js`
- [ ] **1.4.2** - Créer `server.js` avec Express de base
- [ ] **1.5.1** - Tester connexion : `npm run dev`
- [ ] **1.5.2** - Vérifier "MongoDB connecté" dans console

**✅ Résultat attendu :** Serveur qui démarre + MongoDB connecté

---

### ⏰ **9h30 - 10h30 | PROBLÈME 2 : Modèles MongoDB** (1h)

#### Micro-tâches :
- [ ] **2.1.1** - Créer dossier `models/`
- [ ] **2.1.2** - Créer `models/Entry.js`
- [ ] **2.1.3** - Définir schéma Entry :
  - `type` (String, enum: learning/discovery/concept/bug/tip)
  - `title` (String, required)
  - `content` (String, required)
  - `date` (Date, default: now)
  - `timestamps` (createdAt, updatedAt)
- [ ] **2.1.4** - Exporter modèle Entry
- [ ] **2.2.1** - Créer `models/WeeklyPlan.js`
- [ ] **2.2.2** - Définir schéma WeeklyPlan :
  - `generatedAt` (Date)
  - `days` (Array de 7 objets)
    - `day` (String: Lundi, Mardi...)
    - `title` (String)
    - `type` (String: éducatif/découverte/humoristique/storytelling)
    - `angle` (String)
    - `description` (String)
  - `timestamps`
- [ ] **2.2.3** - Exporter modèle WeeklyPlan
- [ ] **2.3.1** - Créer un script de test pour insérer une entrée
- [ ] **2.3.2** - Vérifier dans MongoDB Atlas que l'entrée existe

**✅ Résultat attendu :** 2 modèles fonctionnels + test d'insertion OK

---

### ⏰ **10h30 - 12h00 | PROBLÈME 3 : API CRUD Entries** (1h30)

#### Micro-tâches :
- [ ] **3.1.1** - Créer dossier `routes/`
- [ ] **3.1.2** - Créer `routes/entries.js`
- [ ] **3.1.3** - Importer Express Router et modèle Entry
- [ ] **3.1.4** - Route **POST `/api/entries`** :
  - Récupérer `type`, `title`, `content` du body
  - Créer nouvelle Entry
  - Sauvegarder dans MongoDB
  - Retourner l'entrée créée (status 201)
- [ ] **3.2.1** - Route **GET `/api/entries`** :
  - Récupérer toutes les entrées
  - Trier par date décroissante (les plus récentes d'abord)
  - Retourner tableau JSON
- [ ] **3.2.2** - Route **GET `/api/entries/:id`** :
  - Récupérer une entrée par ID
  - Gérer le cas "non trouvée" (404)
- [ ] **3.3.1** - Route **DELETE `/api/entries/:id`** :
  - Supprimer l'entrée par ID
  - Retourner message de confirmation
  - Gérer le cas "non trouvée" (404)
- [ ] **3.4.1** - Monter le router dans `server.js` : `app.use('/api/entries', entriesRouter)`
- [ ] **3.5.1** - Tester avec Postman/Thunder Client :
  - POST : Créer 3 entrées différentes
  - GET : Lister toutes les entrées
  - DELETE : Supprimer une entrée
  - GET : Vérifier qu'elle a disparu

**✅ Résultat attendu :** CRUD complet fonctionnel testé avec Postman

---

### ⏰ **12h00 - 12h30 | PROBLÈME 4 : Validation & Erreurs** (30 min)

#### Micro-tâches :
- [ ] **4.1.1** - Créer dossier `middleware/`
- [ ] **4.1.2** - Créer `middleware/validator.js`
- [ ] **4.1.3** - Fonction `validateEntry` :
  - Vérifier que `type` est valide
  - Vérifier que `title` n'est pas vide
  - Vérifier que `content` n'est pas vide
  - Retourner 400 si erreur
- [ ] **4.1.4** - Ajouter le middleware à la route POST
- [ ] **4.2.1** - Créer `middleware/errorHandler.js`
- [ ] **4.2.2** - Middleware de gestion d'erreurs global
- [ ] **4.2.3** - Ajouter dans `server.js` à la fin
- [ ] **4.3.1** - Améliorer les messages d'erreur (clairs et utiles)
- [ ] **4.4.1** - Tester validation : envoyer données invalides et vérifier erreur 400

**✅ Résultat attendu :** Validation fonctionnelle + erreurs claires

---

### 🍽️ **12h30 - 13h30 | PAUSE DÉJEUNER**

---

## 🌆 **APRÈS-MIDI (13h30 - 18h) - 4h30**

---

### ⏰ **13h30 - 14h30 | PROBLÈME 5 : Setup IA (Gemini)** (1h)

#### Micro-tâches :
- [ ] **5.1.1** - Aller sur https://aistudio.google.com/apikey
- [ ] **5.1.2** - Se connecter avec Google
- [ ] **5.1.3** - Créer une API key
- [ ] **5.1.4** - Copier la clé dans `.env` → `GEMINI_API_KEY=...`
- [ ] **5.2.1** - Installer SDK Gemini : `npm install @google/generative-ai`
- [ ] **5.3.1** - Créer dossier `services/`
- [ ] **5.3.2** - Créer `services/ai.js`
- [ ] **5.3.3** - Importer et configurer Gemini :
  ```javascript
  const { GoogleGenerativeAI } = require("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  ```
- [ ] **5.4.1** - Créer fonction `generateWeeklyPlan(entries)` :
  - Prendre tableau d'entrées en paramètre
  - Construire un prompt
  - Appeler Gemini
  - Retourner la réponse
- [ ] **5.4.2** - Tester avec un appel simple (console.log)
- [ ] **5.5.1** - Gérer erreurs API (try/catch)
- [ ] **5.5.2** - Logger les erreurs

**✅ Résultat attendu :** Appel Gemini fonctionnel

---

### ⏰ **14h30 - 15h30 | PROBLÈME 6 : Prompt Engineering** (1h)

#### Micro-tâches :
- [ ] **6.1.1** - Définir le format JSON attendu :
  ```json
  {
    "days": [
      {
        "day": "Lundi",
        "title": "...",
        "type": "éducatif",
        "angle": "...",
        "description": "..."
      }
    ]
  }
  ```
- [ ] **6.2.1** - Rédiger le prompt dans `services/ai.js`
- [ ] **6.2.2** - Inclure des exemples dans le prompt
- [ ] **6.2.3** - Demander à l'IA de répondre UNIQUEMENT en JSON
- [ ] **6.3.1** - Tester avec 5 entrées différentes
- [ ] **6.3.2** - Vérifier que le JSON est valide
- [ ] **6.3.3** - Ajuster le prompt si nécessaire
- [ ] **6.4.1** - Gérer le cas où il y a peu d'entrées (< 3)

**✅ Résultat attendu :** Prompt qui génère un JSON valide systématiquement

---

### ⏰ **15h30 - 16h30 | PROBLÈME 7 : Route Génération** (1h)

#### Micro-tâches :
- [ ] **7.1.1** - Créer `routes/plans.js`
- [ ] **7.1.2** - Importer modèles Entry et WeeklyPlan
- [ ] **7.1.3** - Importer service AI
- [ ] **7.1.4** - Route **POST `/api/plans/generate`** :
  - Récupérer les 20 dernières entrées
  - Vérifier qu'il y a au moins 3 entrées
  - Si pas assez : retourner erreur 400
- [ ] **7.2.1** - Transformer entrées en format pour le prompt
- [ ] **7.2.2** - Appeler `generateWeeklyPlan(entries)`
- [ ] **7.3.1** - Récupérer la réponse de Gemini
- [ ] **7.4.1** - Parser le JSON retourné
- [ ] **7.4.2** - Extraire le JSON (enlever markdown si présent)
- [ ] **7.5.1** - Gérer erreur de parsing (try/catch)
- [ ] **7.5.2** - Retourner erreur 500 si problème

**✅ Résultat attendu :** Route qui génère le planning JSON

---

### ⏰ **16h30 - 17h15 | PROBLÈME 8 : Sauvegarde Planning** (45 min)

#### Micro-tâches :
- [ ] **8.1.1** - Dans la route `/api/plans/generate` :
  - Créer nouveau WeeklyPlan avec le JSON parsé
  - Sauvegarder dans MongoDB
- [ ] **8.2.1** - Ajouter `generatedAt: new Date()`
- [ ] **8.3.1** - Retourner le planning sauvegardé (status 201)
- [ ] **8.3.2** - Tester : POST /api/plans/generate
- [ ] **8.3.3** - Vérifier dans MongoDB Atlas que le plan existe

**✅ Résultat attendu :** Planning sauvegardé en base

---

### ⏰ **17h15 - 18h00 | PROBLÈME 9 : API Planning** (45 min)

#### Micro-tâches :
- [ ] **9.1.1** - Route **GET `/api/plans`** :
  - Récupérer tous les plannings
  - Trier par date décroissante
  - Limiter à 10 résultats
  - Retourner tableau JSON
- [ ] **9.2.1** - Route **GET `/api/plans/latest`** :
  - Récupérer le dernier planning généré
  - Retourner l'objet JSON
  - Gérer le cas "aucun planning" (404)
- [ ] **9.3.1** - Monter le router dans `server.js` : `app.use('/api/plans', plansRouter)`
- [ ] **9.4.1** - Tester toutes les routes avec Postman :
  - POST /api/plans/generate
  - GET /api/plans
  - GET /api/plans/latest

**✅ Résultat attendu :** API Planning complète testée

---

## ✅ **FIN JOUR 1 - Checklist**

- [ ] Serveur Express fonctionnel
- [ ] Connexion MongoDB Atlas établie
- [ ] Modèles Entry et WeeklyPlan créés
- [ ] API CRUD Entries complète (POST, GET, DELETE)
- [ ] Validation et gestion d'erreurs
- [ ] Gemini API configurée
- [ ] Génération de planning fonctionnelle
- [ ] Planning sauvegardé dans MongoDB
- [ ] Toutes les routes testées avec Postman

---

# 📅 **JOUR 2 - FRONTEND COMPLET**

## 🌅 **MATIN (9h - 13h) - 4h**

---

### ⏰ **9h00 - 9h45 | PROBLÈME 10 : Setup Frontend** (45 min)

#### Micro-tâches :
- [ ] **10.1.1** - Créer app React avec Vite :
  ```bash
  cd dev-journal
  npm create vite@latest frontend -- --template react
  cd frontend
  npm install
  ```
- [ ] **10.1.2** - Installer Axios : `npm install axios`
- [ ] **10.1.3** - Créer structure dossiers :
  - `src/components/`
  - `src/services/`
- [ ] **10.2.1** - Créer `services/api.js`
- [ ] **10.2.2** - Configurer Axios :
  ```javascript
  const API_URL = 'http://localhost:5000/api';
  ```
- [ ] **10.2.3** - Créer fonctions :
  - `getEntries()`
  - `createEntry(data)`
  - `deleteEntry(id)`
  - `generatePlan()`
  - `getLatestPlan()`
- [ ] **10.3.1** - Aller dans backend `server.js`
- [ ] **10.3.2** - Vérifier que CORS est activé : `app.use(cors())`
- [ ] **10.4.1** - Tester appel API depuis React (console.log)

**✅ Résultat attendu :** React + Axios configuré + CORS OK

---

### ⏰ **9h45 - 11h00 | PROBLÈME 11 : Composant EntryForm** (1h15)

#### Micro-tâches :
- [ ] **11.1.1** - Créer `components/EntryForm.jsx`
- [ ] **11.1.2** - Créer state pour le formulaire :
  - `type`, `title`, `content`
- [ ] **11.2.1** - Créer `<select>` pour type avec 5 options :
  - 📚 Apprentissage
  - 💡 Découverte
  - 🧠 Concept
  - 🐛 Bug
  - 🔧 Astuce
- [ ] **11.2.2** - Ajouter icônes/emojis pour chaque type
- [ ] **11.1.3** - Créer `<input>` pour title
- [ ] **11.1.4** - Créer `<textarea>` pour content
- [ ] **11.3.1** - Validation côté client :
  - Tous les champs obligatoires
  - Afficher message d'erreur si vide
- [ ] **11.4.1** - Fonction `handleSubmit` :
  - Appeler `createEntry()` du service API
  - Gérer loading state
  - Afficher message succès
  - Reset formulaire
- [ ] **11.5.1** - Gérer les erreurs API
- [ ] **11.6.1** - Tester : ajouter 3 entrées différentes

**✅ Résultat attendu :** Formulaire fonctionnel + entrées créées en base

---

### ⏰ **11h00 - 12h30 | PROBLÈME 12 : Composant EntryList** (1h30)

#### Micro-tâches :
- [ ] **12.1.1** - Créer `components/EntryCard.jsx`
- [ ] **12.1.2** - Afficher : icône type + title + content + date
- [ ] **12.1.3** - Bouton "Supprimer" sur chaque carte
- [ ] **12.2.1** - Créer `components/EntryList.jsx`
- [ ] **12.2.2** - Fetch entries avec `useEffect` au mount
- [ ] **12.2.3** - Stocker dans state `entries`
- [ ] **12.2.4** - Mapper et afficher EntryCard pour chaque entrée
- [ ] **12.3.1** - Créer filtres par type (5 boutons)
- [ ] **12.3.2** - Filter entries selon type sélectionné
- [ ] **12.4.1** - Fonction `handleDelete(id)` :
  - Demander confirmation (window.confirm)
  - Appeler `deleteEntry(id)`
  - Rafraîchir la liste
- [ ] **12.5.1** - Loading state pendant fetch
- [ ] **12.6.1** - Message "Aucune entrée" si liste vide

**✅ Résultat attendu :** Liste des entrées + filtres + suppression OK

---

### ⏰ **12h30 - 13h00 | Intégration App.jsx** (30 min)

#### Micro-tâches :
- [ ] **13.1.1** - Importer EntryForm et EntryList dans `App.jsx`
- [ ] **13.1.2** - Layout simple avec 2 sections
- [ ] **13.1.3** - Passer callback de rafraîchissement entre composants
- [ ] **13.1.4** - Tester le flow complet :
  - Ajouter entrée → Apparaît dans la liste
  - Supprimer entrée → Disparaît de la liste

**✅ Résultat attendu :** CRUD entries fonctionnel dans React

---

### 🍽️ **13h00 - 14h00 | PAUSE DÉJEUNER**

---

## 🌆 **APRÈS-MIDI (14h - 18h) - 4h**

---

### ⏰ **14h00 - 15h30 | PROBLÈME 13 : Composant WeeklyPlan** (1h30)

#### Micro-tâches :
- [ ] **13.1.1** - Créer `components/DayCard.jsx`
- [ ] **13.1.2** - Afficher : day + title + type + angle + description
- [ ] **13.1.3** - Badge coloré selon type :
  - 📚 éducatif → bleu
  - 🔍 découverte → violet
  - 😄 humoristique → jaune
  - 📖 storytelling → rose
- [ ] **13.2.1** - Créer `components/WeeklyPlan.jsx`
- [ ] **13.2.2** - Bouton "🤖 Générer mon planning hebdomadaire"
- [ ] **13.2.3** - État : `plan`, `loading`, `error`
- [ ] **13.3.1** - Fonction `handleGenerate` :
  - Mettre `loading = true`
  - Appeler `generatePlan()`
  - Mettre le résultat dans `plan`
  - Mettre `loading = false`
- [ ] **13.3.2** - Loading state : Spinner + texte "Génération en cours..."
- [ ] **13.4.1** - Afficher les 7 jours en grille (3 colonnes)
- [ ] **13.4.2** - Mapper `plan.days` sur DayCard
- [ ] **13.5.1** - Gérer erreur si génération échoue
- [ ] **13.6.1** - Fetch dernier plan au mount (`getLatestPlan`)

**✅ Résultat attendu :** Génération + affichage planning OK

---

### ⏰ **15h30 - 16h30 | PROBLÈME 14 : Styling Global** (1h)

#### Micro-tâches :
- [ ] **14.1.1** - Créer `components/Header.jsx`
- [ ] **14.1.2** - Titre + logo/emoji
- [ ] **14.2.1** - Dans `App.css` :
  - Reset CSS
  - Variables CSS pour couleurs
  - Typographie (fonts)
- [ ] **14.2.2** - Layout général :
  - Header en haut
  - Sections avec padding/margin
  - Container max-width
- [ ] **14.3.1** - Palette de couleurs cohérente :
  - Primary color
  - Background colors
  - Text colors
- [ ] **14.4.1** - Responsive :
  - Mobile : 1 colonne
  - Tablet : 2 colonnes
  - Desktop : 3 colonnes
- [ ] **14.5.1** - Animations :
  - Hover sur boutons
  - Fade-in pour les cartes
  - Loading spinner

**✅ Résultat attendu :** Design professionnel et responsive

---

### ⏰ **16h30 - 17h30 | PROBLÈME 15 : UX & Messages** (1h)

#### Micro-tâches :
- [ ] **15.1.1** - Installer react-toastify : `npm install react-toastify`
- [ ] **15.1.2** - Configurer ToastContainer dans App.jsx
- [ ] **15.2.1** - Remplacer alert() par toast.success() et toast.error()
- [ ] **15.3.1** - Messages clairs :
  - "✅ Entrée ajoutée avec succès !"
  - "❌ Erreur lors de la génération du planning"
  - "⚠️ Ajoutez au moins 3 entrées avant de générer"
- [ ] **15.4.1** - Page 404 si route inexistante (optionnel)
- [ ] **15.5.1** - Bouton "Retour en haut" si beaucoup d'entrées
- [ ] **15.6.1** - Confirmer suppression avec modal custom (ou confirm)

**✅ Résultat attendu :** UX fluide avec feedbacks clairs

---

### ⏰ **17h30 - 18h00 | PROBLÈME 16 : Tests & Polish** (30 min)

#### Micro-tâches :
- [ ] **16.1.1** - Tester tout le flow :
  1. Ajouter 5 entrées variées
  2. Filtrer par type
  3. Supprimer une entrée
  4. Générer le planning
  5. Vérifier que les 7 jours s'affichent
- [ ] **16.2.1** - Corriger bugs trouvés
- [ ] **16.3.1** - Vérifier responsive sur mobile
- [ ] **16.4.1** - Créer README.md complet :
  - Description du projet
  - Installation backend
  - Installation frontend
  - Variables d'environnement
  - Lancement
- [ ] **16.5.1** - Screenshots de l'app
- [ ] **16.6.1** - Push sur GitHub (optionnel)

**✅ Résultat attendu :** Application complète et testée

---

## ✅ **FIN JOUR 2 - Checklist Finale**

- [ ] App React fonctionnelle
- [ ] Formulaire d'ajout d'entrées
- [ ] Liste des entrées avec filtres
- [ ] Suppression d'entrées
- [ ] Génération de planning via bouton
- [ ] Affichage du planning en cartes (7 jours)
- [ ] Design professionnel et responsive
- [ ] Messages toast pour feedback
- [ ] Tests complets effectués
- [ ] Documentation README

---

## 🎯 **APPLICATION TERMINÉE !**

Tu as maintenant une app complète :
- Backend Node.js + Express + MongoDB
- Frontend React moderne
- Génération de contenu via IA (Gemini)
- Interface pro et responsive

---

## 📊 **Résumé Temps**

| **Jour** | **Tâches** | **Temps** |
|----------|-----------|-----------|
| Jour 1 | Backend complet | 8h30 |
| Jour 2 | Frontend complet | 8h |
| **TOTAL** | **Application complète** | **16h30** |

---

## 🚀 **Prêt à commencer ?**

**Étape suivante immédiate :**
1. Configure MongoDB Atlas
2. Lance `npm run dev` dans backend
3. Vérifie "MongoDB connecté"

**Dis-moi quand tu es prêt et on commence le Jour 1 !** 💪