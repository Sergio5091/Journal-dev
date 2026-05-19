# 📬 RecrutAuto — App de recrutement automatisé

Application web pour répondre automatiquement aux candidatures Gmail.  
**Coût total : 0 $**

---

## 🏗️ Structure du projet

```
recruitement-app/
├── backend/          ← API Node.js + Express
│   ├── routes/       ← auth, mails, reply
│   ├── services/     ← gmailService, geminiService
│   ├── server.js     ← point d'entrée
│   └── .env.example  ← config à copier
│
└── frontend/         ← Interface Next.js
    └── src/app/
        ├── page.js           ← page de connexion
        └── dashboard/page.js ← tableau de bord RH
```

---

## ⚙️ Configuration initiale

### Étape 1 — Google Cloud Console (Gmail API)

1. Va sur https://console.cloud.google.com
2. Crée un nouveau projet (ex: "RecrutAuto")
3. Active l'API **Gmail API** (APIs & Services → Library)
4. Crée des identifiants OAuth 2.0 :
   - Type : Application Web
   - URI de redirection autorisée : `http://localhost:4000/auth/google/callback`
5. Copie le **Client ID** et **Client Secret**

### Étape 2 — Clé Gemini (IA)

1. Va sur https://aistudio.google.com
2. Clique sur "Get API key" → "Create API key"
3. Copie la clé (format : `AIzaSy...`)
4. ⚠️ Ne partage jamais cette clé publiquement

### Étape 3 — Supabase (base de données)

1. Va sur https://supabase.com → "New project"
2. Settings → API → copie l'URL et la clé anon

### Étape 4 — Fichiers .env

**Backend** — copie `.env.example` en `.env` :
```bash
cd backend
cp .env.example .env
# Remplis les valeurs dans .env
```

**Frontend** — copie `.env.example` en `.env.local` :
```bash
cd frontend
cp .env.example .env.local
```

---

## 🚀 Lancement en développement

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run dev
# ✅ Backend sur http://localhost:4000
```

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev
# ✅ Frontend sur http://localhost:3000
```

Ouvre http://localhost:3000 dans ton navigateur.

---

## 📋 Routes API backend

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /auth/google | Connexion Google OAuth |
| GET | /auth/google/callback | Callback après connexion |
| GET | /auth/status | Vérifie si connecté |
| POST | /auth/logout | Déconnexion |
| GET | /mails | Récupère mails + extraction IA |
| POST | /reply/generate | Génère une réponse (sans envoyer) |
| POST | /reply/send | Envoie la réponse validée |

---

## 🧪 Mode démo (sans clés API)

Le frontend fonctionne avec des données mock intégrées.  
Tu peux tester tout le flux (affichage, validation, modal de réponse) sans configurer les clés.

Pour activer les vraies données : clique sur "Actualiser Gmail" dans le tableau de bord.

---

## 📊 Limites gratuites

| Service | Limite gratuite | Utilisation estimée |
|---------|----------------|---------------------|
| Gmail API | Illimité | 200 mails/jour |
| Gemini 2.0 Flash | 1 500 req/jour | 200 req/jour (13%) |
| Vercel | 100 GB bandwidth | Largement suffisant |
| Supabase | 500 MB storage | Largement suffisant |

---

## 🚢 Déploiement en production

### Frontend → Vercel
```bash
cd frontend
npx vercel
# Ajoute les variables d'env dans le dashboard Vercel
```

### Backend → Render (gratuit)
1. Va sur https://render.com
2. New → Web Service → connecte ton repo GitHub
3. Ajoute les variables d'environnement
4. Met à jour `GOOGLE_REDIRECT_URI` avec l'URL Render

---

## ❓ Problèmes fréquents

**"Non connecté" à chaque rechargement**  
→ Vérifie que `SESSION_SECRET` est défini dans `.env`

**"Quota exceeded" Gemini**  
→ Tu as dépassé 1 500 req/jour — attends le lendemain (quota reset à minuit)

**Mails non récupérés**  
→ Vérifie que "Gmail API" est bien activée dans Google Cloud Console

---

## 🛠️ Prochaines améliorations possibles

- [ ] Modèle de réponse personnalisable par poste
- [ ] Notification en temps réel (nouveaux mails)
- [ ] Export CSV des candidats
- [ ] Statistiques par poste
- [ ] Filtrage avancé par période
