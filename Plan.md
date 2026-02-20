# 👥 **Plan de Développement en Équipe - 2 JOURS**
## Dev Journal App - 3 Développeurs

---

## 🎯 **Répartition des Rôles**

### **👤 Personne A - Backend Core Developer**
**Responsabilités :**
- Setup environnement backend
- Modèles MongoDB
- API CRUD Entries
- Validation & Gestion d'erreurs

**Compétences requises :** Node.js, Express, MongoDB

---

### **👤 Personne B - Frontend Developer**
**Responsabilités :**
- Setup environnement frontend
- Composants React (EntryForm, EntryList, DayCard)
- Interface utilisateur
- Styling & UX

**Compétences requises :** React, CSS, Axios

---

### **👤 Personne C (Toi) - Chef de Projet & Intégration IA** 🎖️
**Responsabilités :**
- Coordination générale
- Intégration API IA (Gemini)
- Routes Planning (génération + sauvegarde)
- Assemblage final (Backend ↔ Frontend)
- Tests d'intégration

**Compétences requises :** Node.js, API IA, Vision d'ensemble

---

# 📅 **JOUR 1 - BACKEND**

## 🌅 **MATIN (9h - 13h)**

---

### ⏰ **9h00 - 9h30 | KICKOFF MEETING (30 min) - TOUS ENSEMBLE**

#### Actions :
- [ ] **C (Toi)** - Présenter le projet et la vision
- [ ] **C (Toi)** - Expliquer l'architecture globale
- [ ] **C (Toi)** - Distribuer les tâches
- [ ] **Tous** - Questions & clarifications
- [ ] **C (Toi)** - Créer le repo GitHub et inviter A et B
- [ ] **Tous** - Clone du repo

---

### ⏰ **9h30 - 10h30 | SETUP PARALLÈLE (1h)**

#### **👤 Personne A :**
- [ ] **A.1.1** - Créer dossier `backend/`
- [ ] **A.1.2** - `npm init -y`
- [ ] **A.1.3** - Installer dépendances :
  ```bash
  npm install express mongoose dotenv cors
  npm install -D nodemon
  ```
- [ ] **A.1.4** - Créer structure dossiers :
  - `config/`
  - `models/`
  - `routes/`
  - `middleware/`
- [ ] **A.1.5** - Créer `server.js` de base avec Express
- [ ] **A.1.6** - Ajouter scripts dans `package.json` (dev, start)

#### **👤 Personne C (Toi) :**
- [ ] **C.1.1** - Créer compte MongoDB Atlas
- [ ] **C.1.2** - Créer cluster gratuit M0
- [ ] **C.1.3** - Créer utilisateur DB
- [ ] **C.1.4** - Whitelist IP (0.0.0.0/0)
- [ ] **C.1.5** - Obtenir connection string
- [ ] **C.1.6** - Créer fichier `.env` avec :
  ```env
  MONGODB_URI=mongodb+srv://...
  PORT=5000
  GEMINI_API_KEY=
  ```
- [ ] **C.1.7** - Créer `config/db.js`
- [ ] **C.1.8** - Partager `.env.example` avec l'équipe

#### **👤 Personne B :**
- [ ] **B.1.1** - Créer compte Google AI Studio
- [ ] **B.1.2** - Générer clé API Gemini
- [ ] **B.1.3** - Partager la clé avec C
- [ ] **B.1.4** - Préparer maquettes UI (papier/Figma)
- [ ] **B.1.5** - Définir palette de couleurs
- [ ] **B.1.6** - Chercher inspiration design

**✅ Checkpoint 10h30 :** Backend initialisé + MongoDB connecté + Gemini key OK

---

### ⏰ **10h30 - 12h00 | DÉVELOPPEMENT PARALLÈLE (1h30)**

#### **👤 Personne A :**
- [ ] **A.2.1** - Créer `models/Entry.js`
- [ ] **A.2.2** - Définir schéma Entry :
  ```javascript
  type: String (enum: learning/discovery/concept/bug/tip)
  title: String (required)
  content: String (required)
  date: Date (default: now)
  timestamps: true
  ```
- [ ] **A.2.3** - Exporter modèle
- [ ] **A.2.4** - Tester insertion d'une entrée (script test)
- [ ] **A.2.5** - Vérifier dans MongoDB Atlas
- [ ] **A.2.6** - Push sur GitHub (branche `feature/models`)

#### **👤 Personne C (Toi) :**
- [ ] **C.2.1** - Créer `models/WeeklyPlan.js`
- [ ] **C.2.2** - Définir schéma WeeklyPlan :
  ```javascript
  generatedAt: Date
  days: [
    {
      day: String,
      title: String,
      type: String,
      angle: String,
      description: String
    }
  ]
  timestamps: true
  ```
- [ ] **C.2.3** - Exporter modèle
- [ ] **C.2.4** - Push sur GitHub (branche `feature/weekly-plan-model`)

#### **👤 Personne B :**
- [ ] **B.2.1** - Créer wireframes basse fidélité :
  - Layout EntryForm
  - Layout EntryList
  - Layout WeeklyPlan
- [ ] **B.2.2** - Définir composants nécessaires
- [ ] **B.2.3** - Préparer structure de dossiers frontend

**✅ Checkpoint 12h00 :** Modèles MongoDB créés et testés

---

### ⏰ **12h00 - 12h30 | SYNC MEETING (30 min) - TOUS**

- [ ] **Tous** - Démo des avancées
- [ ] **C (Toi)** - Review du code
- [ ] **C (Toi)** - Merge des branches
- [ ] **Tous** - Questions & blocages
- [ ] **C (Toi)** - Ajustements planning si nécessaire

---

### 🍽️ **12h30 - 13h30 | PAUSE DÉJEUNER**

---

## 🌆 **APRÈS-MIDI (13h30 - 18h)**

---

### ⏰ **13h30 - 15h30 | DÉVELOPPEMENT PARALLÈLE (2h)**

#### **👤 Personne A :**
- [ ] **A.3.1** - Créer `routes/entries.js`
- [ ] **A.3.2** - Route POST `/api/entries` :
  - Récupérer body (type, title, content)
  - Créer Entry
  - Sauvegarder
  - Retourner 201
- [ ] **A.3.3** - Route GET `/api/entries` :
  - Récupérer toutes
  - Trier par date desc
  - Retourner array
- [ ] **A.3.4** - Route GET `/api/entries/:id`
- [ ] **A.3.5** - Route DELETE `/api/entries/:id`
- [ ] **A.3.6** - Monter router dans `server.js`
- [ ] **A.3.7** - Tester avec Postman :
  - POST 3 entrées
  - GET toutes
  - DELETE une
- [ ] **A.3.8** - Push (branche `feature/entries-routes`)

#### **👤 Personne C (Toi) :**
- [ ] **C.3.1** - Installer Gemini SDK : `npm install @google/generative-ai`
- [ ] **C.3.2** - Créer `services/ai.js`
- [ ] **C.3.3** - Configurer Gemini :
  ```javascript
  const { GoogleGenerativeAI } = require("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  ```
- [ ] **C.3.4** - Créer fonction `generateWeeklyPlan(entries)`
- [ ] **C.3.5** - Rédiger le prompt (voir doc détaillée)
- [ ] **C.3.6** - Tester avec 5 entrées mockées
- [ ] **C.3.7** - Vérifier JSON valide
- [ ] **C.3.8** - Gérer erreurs API
- [ ] **C.3.9** - Push (branche `feature/ai-service`)

#### **👤 Personne B :**
- [ ] **B.3.1** - Recherche de librairies CSS :
  - Tailwind ou CSS modules ?
  - react-toastify pour notifications
  - lucide-react pour icônes
- [ ] **B.3.2** - Créer palette de couleurs finale :
  ```css
  --primary: #...
  --secondary: #...
  --bg: #...
  --text: #...
  ```
- [ ] **B.3.3** - Définir typographie (fonts)
- [ ] **B.3.4** - Créer design system (couleurs types, badges)

**✅ Checkpoint 15h30 :** Routes CRUD OK + Service IA fonctionnel

---

### ⏰ **15h30 - 17h00 | DÉVELOPPEMENT PARALLÈLE (1h30)**

#### **👤 Personne A :**
- [ ] **A.4.1** - Créer `middleware/validator.js`
- [ ] **A.4.2** - Fonction `validateEntry` :
  - Vérifier type valide
  - Vérifier title non vide
  - Vérifier content non vide
  - Retourner 400 si erreur
- [ ] **A.4.3** - Créer `middleware/errorHandler.js`
- [ ] **A.4.4** - Ajouter validator à POST route
- [ ] **A.4.5** - Ajouter errorHandler dans server.js
- [ ] **A.4.6** - Tester validation (données invalides)
- [ ] **A.4.7** - Push (branche `feature/validation`)

#### **👤 Personne C (Toi) :**
- [ ] **C.4.1** - Créer `routes/plans.js`
- [ ] **C.4.2** - Route POST `/api/plans/generate` :
  - Récupérer 20 dernières entrées
  - Vérifier min 3 entrées
  - Appeler `generateWeeklyPlan()`
  - Parser JSON
  - Créer WeeklyPlan
  - Sauvegarder
  - Retourner 201
- [ ] **C.4.3** - Route GET `/api/plans` (tous)
- [ ] **C.4.4** - Route GET `/api/plans/latest`
- [ ] **C.4.5** - Monter router dans server.js
- [ ] **C.4.6** - Tester avec Postman
- [ ] **C.4.7** - Push (branche `feature/plans-routes`)

#### **👤 Personne B :**
- [ ] **B.4.1** - Attendre fin backend pour tester les routes
- [ ] **B.4.2** - Créer collection Postman pour tests
- [ ] **B.4.3** - Tester toutes les routes
- [ ] **B.4.4** - Reporter bugs à A et C
- [ ] **B.4.5** - Préparer mockups finaux

**✅ Checkpoint 17h00 :** Backend complet fonctionnel

---

### ⏰ **17h00 - 18h00 | INTÉGRATION & TESTS (1h) - TOUS**

#### **👤 Personne C (Toi) - Coordination :**
- [ ] **C.5.1** - Merger toutes les branches sur `main`
- [ ] **C.5.2** - Résoudre conflits si nécessaire
- [ ] **C.5.3** - Vérifier que tout compile

#### **Tous ensemble :**
- [ ] **Test complet du flow backend** :
  1. POST 5 entrées variées
  2. GET toutes les entrées
  3. DELETE une entrée
  4. POST /api/plans/generate
  5. GET /api/plans/latest
  6. Vérifier JSON avec 7 jours
- [ ] **Corriger bugs trouvés**
- [ ] **Documentation API (README.md)**

**✅ FIN JOUR 1 :** Backend 100% fonctionnel et testé

---

# 📅 **JOUR 2 - FRONTEND & INTÉGRATION**

## 🌅 **MATIN (9h - 13h)**

---

### ⏰ **9h00 - 9h30 | DAILY STANDUP (30 min) - TOUS**

- [ ] **Tous** - Recap Jour 1
- [ ] **C (Toi)** - Plan du Jour 2
- [ ] **C (Toi)** - Distribution tâches frontend
- [ ] **Tous** - Questions

---

### ⏰ **9h30 - 11h00 | SETUP FRONTEND (1h30)**

#### **👤 Personne B :**
- [ ] **B.5.1** - Créer app React avec Vite :
  ```bash
  npm create vite@latest frontend -- --template react
  cd frontend
  npm install
  ```
- [ ] **B.5.2** - Installer dépendances :
  ```bash
  npm install axios react-toastify
  ```
- [ ] **B.5.3** - Créer structure :
  ```
  src/
  ├── components/
  ├── services/
  ├── App.jsx
  └── App.css
  ```
- [ ] **B.5.4** - Créer `services/api.js` avec Axios
- [ ] **B.5.5** - Définir `API_URL = 'http://localhost:5000/api'`
- [ ] **B.5.6** - Créer fonctions API :
  - `getEntries()`
  - `createEntry(data)`
  - `deleteEntry(id)`
- [ ] **B.5.7** - Push (branche `feature/frontend-setup`)

#### **👤 Personne A :**
- [ ] **A.5.1** - Ajouter CORS dans backend si pas fait
- [ ] **A.5.2** - Vérifier que toutes les routes fonctionnent
- [ ] **A.5.3** - Commencer `components/EntryCard.jsx`
- [ ] **A.5.4** - Afficher : icône + title + content + date
- [ ] **A.5.5** - Bouton "Supprimer"
- [ ] **A.5.6** - Styling de base

#### **👤 Personne C (Toi) :**
- [ ] **C.5.1** - Ajouter dans `services/api.js` :
  - `generatePlan()`
  - `getLatestPlan()`
- [ ] **C.5.2** - Tester appels API depuis frontend
- [ ] **C.5.3** - Vérifier CORS fonctionne
- [ ] **C.5.4** - Créer `components/DayCard.jsx` (carte d'un jour)
- [ ] **C.5.5** - Afficher : day, title, type, angle, description
- [ ] **C.5.6** - Badge coloré selon type

**✅ Checkpoint 11h00 :** Frontend setup + API service OK

---

### ⏰ **11h00 - 12h30 | DÉVELOPPEMENT PARALLÈLE (1h30)**

#### **👤 Personne B :**
- [ ] **B.6.1** - Créer `components/EntryForm.jsx`
- [ ] **B.6.2** - State : `type`, `title`, `content`
- [ ] **B.6.3** - Select avec 5 types + emojis
- [ ] **B.6.4** - Input title
- [ ] **B.6.5** - Textarea content
- [ ] **B.6.6** - Validation client
- [ ] **B.6.7** - Fonction `handleSubmit` :
  - Loading state
  - Appel `createEntry()`
  - Toast success
  - Reset form
- [ ] **B.6.8** - Gérer erreurs
- [ ] **B.6.9** - Push (branche `feature/entry-form`)

#### **👤 Personne A :**
- [ ] **A.6.1** - Créer `components/EntryList.jsx`
- [ ] **A.6.2** - useEffect fetch entries au mount
- [ ] **A.6.3** - State `entries`, `loading`
- [ ] **A.6.4** - Mapper EntryCard
- [ ] **A.6.5** - Filtres par type (5 boutons)
- [ ] **A.6.6** - Filter logic
- [ ] **A.6.7** - Fonction `handleDelete` :
  - Confirm
  - Appel deleteEntry()
  - Refresh liste
- [ ] **A.6.8** - Message si liste vide
- [ ] **A.6.9** - Push (branche `feature/entry-list`)

#### **👤 Personne C (Toi) :**
- [ ] **C.6.1** - Créer `components/WeeklyPlan.jsx`
- [ ] **C.6.2** - State : `plan`, `loading`, `error`
- [ ] **C.6.3** - Bouton "Générer planning"
- [ ] **C.6.4** - Fonction `handleGenerate` :
  - loading = true
  - Appel generatePlan()
  - Stocker résultat
  - loading = false
- [ ] **C.6.5** - Loading state (spinner)
- [ ] **C.6.6** - Afficher grille de 7 DayCard
- [ ] **C.6.7** - useEffect fetch latest plan au mount
- [ ] **C.6.8** - Gérer erreurs
- [ ] **C.6.9** - Push (branche `feature/weekly-plan`)

**✅ Checkpoint 12h30 :** 3 composants principaux créés

---

### ⏰ **12h30 - 13h00 | SYNC MEETING (30 min) - TOUS**

- [ ] **Tous** - Démo composants
- [ ] **C (Toi)** - Review code
- [ ] **Tous** - Discuter intégration

---

### 🍽️ **13h00 - 14h00 | PAUSE DÉJEUNER**

---

## 🌆 **APRÈS-MIDI (14h - 18h)**

---

### ⏰ **14h00 - 15h30 | INTÉGRATION APP (1h30) - TOUS ENSEMBLE**

#### **👤 Personne C (Toi) - Lead :**
- [ ] **C.7.1** - Merger toutes branches frontend
- [ ] **C.7.2** - Créer `components/Header.jsx`
- [ ] **C.7.3** - Intégrer dans `App.jsx` :
  ```jsx
  <Header />
  <EntryForm onEntryAdded={refreshEntries} />
  <EntryList entries={entries} onDelete={handleDelete} />
  <WeeklyPlan />
  ```
- [ ] **C.7.4** - Gérer communication entre composants
- [ ] **C.7.5** - Tester flow complet :
  - Ajouter entrée → Apparaît
  - Supprimer → Disparaît
  - Générer planning → Affiche 7 jours

#### **👤 Personne B :**
- [ ] **B.7.1** - Configurer react-toastify
- [ ] **B.7.2** - Remplacer alerts par toasts
- [ ] **B.7.3** - Messages clairs :
  - "✅ Entrée ajoutée !"
  - "❌ Erreur génération"
  - "⚠️ Min 3 entrées requises"

#### **👤 Personne A :**
- [ ] **A.7.1** - Aider à débugger erreurs
- [ ] **A.7.2** - Vérifier backend répond bien
- [ ] **A.7.3** - Logger requêtes/réponses

**✅ Checkpoint 15h30 :** App intégrée et fonctionnelle

---

### ⏰ **15h30 - 17h00 | STYLING & UX (1h30)**

#### **👤 Personne B - Lead Styling :**
- [ ] **B.8.1** - Créer `App.css` global :
  - Reset CSS
  - Variables couleurs
  - Fonts
- [ ] **B.8.2** - Layout général :
  - Header fixe
  - Sections padding
  - Container max-width
- [ ] **B.8.3** - Styling Header
- [ ] **B.8.4** - Styling EntryForm
- [ ] **B.8.5** - Styling EntryList/EntryCard
- [ ] **B.8.6** - Styling WeeklyPlan/DayCard
- [ ] **B.8.7** - Responsive (mobile, tablet, desktop)
- [ ] **B.8.8** - Animations hover/transitions

#### **👤 Personne A :**
- [ ] **A.8.1** - Aider B avec CSS
- [ ] **A.8.2** - Tester responsive
- [ ] **A.8.3** - Optimiser performances

#### **👤 Personne C (Toi) :**
- [ ] **C.8.1** - Superviser design
- [ ] **C.8.2** - Valider UX
- [ ] **C.8.3** - Faire tests utilisateurs (simulés)

**✅ Checkpoint 17h00 :** Design professionnel

---

### ⏰ **17h00 - 18h00 | TESTS FINAUX & POLISH (1h) - TOUS**

#### **Flow de test complet :**
1. **A** - Ajouter 5 entrées variées
2. **B** - Filtrer par type
3. **C** - Supprimer une entrée
4. **A** - Générer le planning
5. **B** - Vérifier 7 jours affichés
6. **C** - Tester sur mobile
7. **Tous** - Noter bugs
8. **Tous** - Corriger bugs

#### **Documentation :**
- [ ] **C.9.1** - Créer README.md racine :
  - Description projet
  - Installation backend
  - Installation frontend
  - Variables .env
  - Lancement
  - Screenshots
- [ ] **A.9.1** - README backend (API endpoints)
- [ ] **B.9.1** - README frontend (composants)

#### **Finitions :**
- [ ] **C.9.2** - Vérifier .gitignore
- [ ] **C.9.3** - Clean code (console.log, commentaires)
- [ ] **C.9.4** - Commit final
- [ ] **C.9.5** - Tag version v1.0.0

**✅ FIN JOUR 2 :** Application complète, testée et documentée

---

## 📊 **Résumé Répartition des Tâches**

### **👤 Personne A - Backend Core (40%)**
- Setup backend initial
- Modèles Entry
- Routes CRUD Entries
- Validation & Middlewares
- EntryCard & EntryList (frontend)

**Total : ~7h de dev**

---

### **👤 Personne B - Frontend & Design (40%)**
- Gemini API key
- Wireframes & Design system
- Setup React
- EntryForm
- Styling global & UX
- Responsive

**Total : ~7h de dev**

---

### **👤 Personne C (Toi) - Chef de Projet & IA (20% + Coordination)**
- MongoDB Atlas setup
- Modèle WeeklyPlan
- Service IA (Gemini)
- Routes Planning
- DayCard & WeeklyPlan
- Intégration finale
- Coordination générale
- Tests & Documentation

**Total : ~5h de dev + 3h de coordination/tests**

---

## ✅ **Checklist Finale pour Toi (Chef de Projet)**

### **Avant le projet :**
- [ ] Créer repo GitHub
- [ ] Inviter A et B
- [ ] Préparer ce plan
- [ ] Setup MongoDB Atlas

### **Jour 1 :**
- [ ] Kickoff meeting réussi
- [ ] MongoDB partagé avec équipe
- [ ] Service IA fonctionnel
- [ ] Routes Planning OK
- [ ] Merge des branches
- [ ] Backend 100% testé

### **Jour 2 :**
- [ ] Daily standup
- [ ] API frontend complète
- [ ] Intégration App.jsx
- [ ] Tests d'intégration
- [ ] Validation design
- [ ] README complet
- [ ] Déploiement (optionnel)

---

## 🚀 **Communication & Outils**

### **Outils recommandés :**
- **GitHub** - Code & versioning
- **Slack/Discord** - Communication
- **Trello/Notion** - Suivi tâches
- **Postman** - Tests API
- **Figma** - Design (optionnel)

### **Meetings quotidiens :**
- **Matin** - Standup 30 min
- **Midi** - Sync 30 min
- **Soir** - Review 30 min

### **Règles de travail :**
- [ ] Branches par feature
- [ ] Pull requests obligatoires
- [ ] Code review par C (toi)
- [ ] Tests avant merge
- [ ] Communication proactive

---

## 🎯 **PROJET PRÊT À DÉMARRER !**

**Next steps :**
1. Partager ce plan avec A et B
2. Créer le repo GitHub
3. Organiser le kickoff meeting
4. Let's go ! 🚀