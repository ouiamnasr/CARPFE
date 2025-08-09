# 🔧 Dépannage des Erreurs de Paiement - NasCar Rental

## 🚨 Erreurs Courantes et Solutions

### ❌ Erreur 422 (Unprocessable Entity)

**Symptômes :**
```
Status: 422
Data: Object
Méthode de paiement non supportée
```

**Causes possibles :**
1. Méthode de paiement non reconnue par le backend
2. Validation échouée côté serveur
3. Données manquantes ou invalides

**Solutions :**

#### 1. Vérifier les méthodes supportées
```javascript
// Dans server/src/utils/validation.utils.js
const validMethods = [
  'carte', 'card', 'paypal', 'apple_pay', 'google_pay', 
  'virement', 'bank_transfer', 'especes', 'cash', 'tpe', 'cheque'
];
```

#### 2. Vérifier le contrôleur de paiement
```javascript
// Dans server/src/controllers/payment.controller.js
switch (method) {
  case 'tpe':
    paymentResult = await this.processTPEPayment(reservation, amount, metadata);
    break;
  case 'especes':
  case 'cash':
    paymentResult = await this.processCashPayment(reservation, amount, metadata);
    break;
  // ... autres méthodes
}
```

### ❌ Erreur de Connexion Refusée

**Symptômes :**
```
Failed to load resource: net::ERR_CONNECTION_REFUSED
Impossible de contacter le serveur. Vérifiez votre connexion.
```

**Solutions :**

#### 1. Démarrer le serveur backend
```bash
# Dans le dossier server/
npm start
```

#### 2. Vérifier le port
```bash
# Vérifier que le port 5001 est libre
netstat -an | findstr :5001
```

#### 3. Script de démarrage automatique
```batch
# start-server-simple.bat
@echo off
echo 🚀 Démarrage du serveur...
npm start
```

### ❌ Erreur PayPal

**Symptômes :**
```
⚠️ [PAYPAL] Paiement annulé par l'utilisateur
INVALID_RESOURCE_ID
```

**Solutions :**

#### 1. Vérifier la configuration PayPal
```javascript
// Dans .env
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
PAYPAL_MODE=sandbox
```

#### 2. Mode simulation activé
```javascript
// Le système fonctionne en mode simulation si PayPal n'est pas configuré
console.log('⚠️ [PAYPAL] Configuration PayPal manquante - mode simulation activé');
```

---

## 🔍 Diagnostic Pas à Pas

### Étape 1 : Vérifier le serveur
```bash
# 1. Aller dans le dossier server
cd server

# 2. Démarrer le serveur
npm start

# 3. Vérifier les logs
# Attendre : "MongoDB Connected: localhost"
```

### Étape 2 : Tester l'API
```bash
# Tester l'endpoint de paiement
curl -X POST http://localhost:5001/api/payments/process/test \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "method": "tpe"}'
```

### Étape 3 : Vérifier les logs
```javascript
// Dans la console du navigateur
// Vérifier les erreurs réseau (Network tab)
// Vérifier les erreurs JavaScript (Console tab)
```

---

## 🛠️ Corrections Appliquées

### ✅ Validation des méthodes de paiement
```javascript
// Ajout de 'tpe' dans les méthodes valides
const validMethods = [
  'carte', 'card', 'paypal', 'apple_pay', 'google_pay', 
  'virement', 'bank_transfer', 'especes', 'cash', 'tpe', 'cheque'
];
```

### ✅ Gestion des statuts de paiement
```javascript
// Ajout du statut 'confirmé_tpe'
if (paymentResult.status === 'payé' || 
    paymentResult.status === 'confirmed' || 
    paymentResult.status === 'confirmé_tpe') {
  reservation.statut = 'confirmée';
}
```

### ✅ Page de confirmation pour paiements sur place
```javascript
// Nouvelle route : /payment-offline-confirmation
// Instructions détaillées pour TPE et espèces
```

---

## 📋 Checklist de Vérification

### ✅ Backend
- [ ] Serveur démarré sur le port 5001
- [ ] MongoDB connecté
- [ ] Routes de paiement accessibles
- [ ] Validation des méthodes mise à jour

### ✅ Frontend
- [ ] Page de paiement accessible
- [ ] Méthodes TPE et espèces visibles
- [ ] Montant total affiché
- [ ] Redirection vers page de confirmation

### ✅ PayPal
- [ ] SDK PayPal chargé
- [ ] Bouton PayPal visible
- [ ] Popup s'ouvre correctement
- [ ] Paiement fonctionne (ou mode simulation)

---

## 🚀 Scripts de Démarrage

### Script PowerShell
```powershell
# start-payment-demo.ps1
Write-Host "🚀 Démarrage NasCar Rental..." -ForegroundColor Green

# Démarrer le backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\server'; npm start"

# Attendre que le backend démarre
Start-Sleep 10

# Démarrer le frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\client'; npm run dev"
```

### Script Batch
```batch
# start-server-simple.bat
@echo off
echo 🚀 Démarrage du serveur...
npm start
```

---

## 📞 Support

### En cas de problème persistant :
1. **Vérifier les logs** : Console du navigateur + Terminal serveur
2. **Tester l'API** : `curl` ou Postman
3. **Redémarrer** : Serveur + Frontend
4. **Vérifier la base** : MongoDB connecté

### Contacts :
- **Développeur** : Assistant IA
- **Logs serveur** : Terminal backend
- **Logs frontend** : Console navigateur

---

*Dernière mise à jour : ${new Date().toLocaleDateString('fr-FR')}* 