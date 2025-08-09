# 🧪 Guide de Test PayPal - CarPFE

## ✅ Configuration Appliquée

### 🔧 Backend (server/start-server-dev.bat)
```bash
PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R
PAYPAL_CLIENT_SECRET=EFC0MP3iM88oD3AQs5T7XP9xfVLWtA1S6ry0TfZ2Xefoj0FbsMcK0NqCfi3OAhKtQjBibZ4NHqDyVxDZ
PAYPAL_MODE=sandbox
```

### 🌐 Frontend (client/.env)
```bash
VITE_PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R
VITE_API_URL=http://localhost:5001/api
VITE_APP_NAME=CarPFE
```

---

## 🚀 Comment Tester PayPal

### 1. Redémarrer les Serveurs
```bash
# Option 1 : Script automatique
.\redemarrer-avec-paypal.bat

# Option 2 : Manuel
# Terminal 1 - Backend
cd server
start-server-dev.bat

# Terminal 2 - Frontend
cd client
npm run dev
```

### 2. Vérifier les Logs
**Backend (Terminal 1) :**
```
✅ Fichier .env chargé avec succès.
✅ [PAYPAL] Service PayPal initialisé en mode sandbox
```

**Frontend (Terminal 2) :**
```
✅ [PAYPAL] SDK PayPal chargé avec succès
```

### 3. Test de l'Interface
1. **Aller sur** : http://localhost:5173
2. **Se connecter** : admin@admin.com / admin123
3. **Créer une réservation** : Choisir une voiture
4. **Aller au paiement** : Cliquer sur "Payer"
5. **Choisir PayPal** : Onglet "Toutes cartes"
6. **Vérifier le bouton** : Le bouton PayPal devrait s'afficher

---

## 🎯 Résultat Attendu

### ✅ Succès
- **Bouton PayPal visible** : Bouton bleu "PayPal"
- **Pas d'erreur** : Pas de message "Configuration PayPal manquante"
- **Popup PayPal** : Clic sur le bouton ouvre une popup PayPal

### ❌ Problèmes Possibles
- **Erreur de configuration** : Vérifier les fichiers .env
- **SDK non chargé** : Vérifier la console (F12)
- **CORS** : Vérifier que le backend tourne sur le port 5001

---

## 🔍 Diagnostic

### Vérifier la Configuration
```bash
# Backend
cd server
node -e "console.log('PAYPAL_CLIENT_ID:', process.env.PAYPAL_CLIENT_ID)"

# Frontend
cd client
node -e "console.log('VITE_PAYPAL_CLIENT_ID:', process.env.VITE_PAYPAL_CLIENT_ID)"
```

### Vérifier les Logs Console
1. **Ouvrir F12** dans le navigateur
2. **Aller à l'onglet Console**
3. **Rechercher** :
   - `✅ [PAYPAL] SDK PayPal chargé avec succès`
   - `🔄 [PAYPAL] Chargement SDK avec Client ID`

---

## 🧪 Comptes de Test PayPal

### Compte Personnel (Sandbox)
- **Email** : sb-hc5ls44809494@personal.example.com
- **Mot de passe** : 2]y-aYXw

### Compte Business (Sandbox)
- **Email** : sb-personal-test@business.example.com
- **Mot de passe** : test123456

### Carte de Test
- **Numéro** : 4111111111111111
- **Date** : 12/25
- **CVV** : 123

---

## 🛠️ Dépannage

### Problème : "Configuration PayPal manquante"
**Solution :**
1. Vérifier que le fichier `client/.env` existe
2. Redémarrer le client : `npm run dev`
3. Vider le cache : Ctrl+Shift+R

### Problème : "Things don't appear to be working"
**Solution :**
1. Utiliser un autre compte sandbox
2. Vérifier la connectivité internet
3. Désactiver les bloqueurs de publicité

### Problème : Bouton ne s'affiche pas
**Solution :**
1. Vérifier les logs console (F12)
2. Redémarrer les serveurs
3. Vérifier que le SDK se charge

---

## 📊 Test Complet

### Étape 1 : Configuration
- [ ] Backend démarre sans erreur
- [ ] Frontend démarre sans erreur
- [ ] Fichiers .env présents

### Étape 2 : Interface
- [ ] Page de paiement accessible
- [ ] Onglet PayPal disponible
- [ ] Bouton PayPal visible

### Étape 3 : Fonctionnalité
- [ ] Clic sur bouton PayPal
- [ ] Popup PayPal s'ouvre
- [ ] Connexion possible

### Étape 4 : Paiement
- [ ] Connexion avec compte sandbox
- [ ] Confirmation du paiement
- [ ] Retour à l'application

---

## 🎉 Succès !

Si toutes les étapes sont validées, **PayPal fonctionne correctement** avec votre application CarPFE !

**Configuration finale :**
- ✅ Base de données : **carpfe**
- ✅ PayPal : **Configuré et fonctionnel**
- ✅ Interface : **Bouton PayPal visible**
- ✅ Test : **Prêt pour les paiements**

---

*Guide créé le ${new Date().toLocaleString()}* 