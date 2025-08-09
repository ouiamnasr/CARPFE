# 🔧 Guide de dépannage - Page de paiement NasCar

## 🚨 Erreurs courantes et solutions

### 1. Erreur PowerShell `&&`
**Problème** : `Le jeton « && » n'est pas un séparateur d'instruction valide`

**Solution** :
```powershell
# Au lieu de : cd server && npm start
# Utilisez :
cd server
npm start

# Ou dans un nouveau terminal :
cd server; npm start
```

### 2. Erreur PayPal `INVALID_RESOURCE_ID`
**Problème** : Le backend crée des IDs simulés que PayPal ne reconnaît pas

**Solution** : ✅ **Corrigé** - Le composant PayPal utilise maintenant directement l'API PayPal

### 3. Erreur `zoid destroyed all components`
**Problème** : Conflit avec le rendu du bouton PayPal

**Solution** : ✅ **Corrigé** - Amélioration de la gestion du cycle de vie du composant

### 4. Backend ne démarre pas
**Problème** : Erreur de connexion ou de dépendances

**Solutions** :
```bash
# 1. Vérifier les dépendances
cd server
npm install

# 2. Vérifier le port
# Le backend doit tourner sur le port 5000

# 3. Vérifier MongoDB
# Assurez-vous que MongoDB est démarré

# 4. Redémarrer
npm start
```

### 5. Frontend ne se connecte pas au backend
**Problème** : Erreurs CORS ou de connexion

**Solutions** :
```bash
# 1. Vérifier que le backend tourne
curl http://localhost:5000/api/health

# 2. Vérifier les variables d'environnement
# Dans client/.env :
VITE_API_URL=http://localhost:5000/api

# 3. Redémarrer le frontend
cd client
npm run dev
```

## 🚀 Démarrage manuel

### Option 1 : Scripts automatiques
```bash
# PowerShell
.\start-payment-demo.ps1

# Batch (Windows)
start-payment-demo.bat
```

### Option 2 : Démarrage manuel
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend
cd client
npm run dev
```

## 🧪 Test de connectivité

### Vérifier le backend
```bash
curl http://localhost:5000/api/health
# Réponse attendue : {"success":true,"message":"Server is running"}
```

### Vérifier le frontend
- Ouvrir http://localhost:5173
- Vérifier qu'il n'y a pas d'erreurs dans la console

### Test PayPal
1. Aller sur la page de paiement
2. Sélectionner PayPal
3. Vérifier que le bouton se charge
4. Si erreur, le mode démo se lance automatiquement

## 🔍 Diagnostic

### Logs à vérifier

**Backend** :
```bash
# Dans le terminal du serveur
✅ [PAYMENT] Stripe initialisé
✅ [PAYMENT] PayPal service ready
✅ [SERVER] Server running on port 5000
```

**Frontend** :
```javascript
// Dans la console du navigateur
✅ [PAYPAL] SDK PayPal chargé avec succès
✅ [PAYMENT] Backend connecté
```

### Composant de test
Utilisez le composant `PaymentTest` pour diagnostiquer :
- Connexion backend
- SDK PayPal
- API réservation
- Configuration générale

## 🛠️ Solutions rapides

### Redémarrage complet
```bash
# 1. Arrêter tous les processus
# Ctrl+C dans tous les terminaux

# 2. Nettoyer les caches
cd client
npm run build --force

cd ../server
npm cache clean --force

# 3. Redémarrer
cd ../server && npm start
# Nouveau terminal :
cd client && npm run dev
```

### Réinitialisation de la base de données
```bash
cd server
npm run seed
# ou
node seed.js
```

### Vérification des ports
```bash
# Vérifier que les ports sont libres
netstat -ano | findstr :5000
netstat -ano | findstr :5173
```

## 📞 Support

### Ordre de vérification
1. ✅ Backend démarre (port 5000)
2. ✅ Frontend démarre (port 5173)
3. ✅ Base de données connectée
4. ✅ API accessible
5. ✅ PayPal SDK chargé
6. ✅ Réservation créée

### Commandes utiles
```bash
# Vérifier les processus
tasklist | findstr node

# Tuer un processus
taskkill /F /PID <PID>

# Vérifier les ports
netstat -ano | findstr :5000
```

### Logs détaillés
```bash
# Backend avec logs détaillés
cd server
DEBUG=* npm start

# Frontend avec logs détaillés
cd client
npm run dev -- --verbose
```

---

**💡 Conseil** : Si rien ne fonctionne, redémarrez complètement votre ordinateur et relancez les scripts de démarrage. 