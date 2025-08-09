# 🧪 Test des Paiements sur Place - NasCar Rental

## 🎯 Objectif
Tester les méthodes de paiement TPE et Espèces directement dans l'application.

## ✅ Prérequis
- ✅ Serveur backend démarré (port 5001)
- ✅ MongoDB connecté
- ✅ Frontend démarré (port 5173)

## 🚀 Instructions de Test

### 1. Démarrer le serveur backend
```bash
# Dans le dossier server/
npm start
# ou
node start-server-debug.js
```

**Attendre :**
```
✅ Serveur démarré avec succès sur le port 5001
MongoDB Connected: localhost
```

### 2. Démarrer le frontend
```bash
# Dans le dossier client/
npm run dev
```

### 3. Tester les paiements sur place

#### 🏧 Test Terminal de Paiement (TPE)
1. **Aller sur** : `http://localhost:5173/payment/[reservationId]`
2. **Cliquer sur** : "Terminal de paiement"
3. **Attendu** :
   - ✅ Plus d'erreur "Méthode de paiement non supportée"
   - ✅ Plus d'erreur "ERR_CONNECTION_REFUSED"
   - ✅ Redirection vers page de confirmation
   - ✅ Instructions détaillées affichées

#### 💵 Test Espèces
1. **Aller sur** : `http://localhost:5173/payment/[reservationId]`
2. **Cliquer sur** : "Espèces"
3. **Attendu** :
   - ✅ Calcul automatique de l'acompte (20%)
   - ✅ Plus d'erreur "ERR_CONNECTION_REFUSED"
   - ✅ Redirection vers page de confirmation
   - ✅ Instructions détaillées affichées

## 🔍 Diagnostic des Erreurs

### ❌ Erreur "ERR_CONNECTION_REFUSED"
**Cause** : Serveur backend non démarré
**Solution** :
```bash
cd server
npm start
```

### ❌ Erreur "Méthode de paiement non supportée"
**Cause** : Validation backend incorrecte
**Solution** : ✅ Déjà corrigée dans `validation.utils.js`

### ❌ Erreur "422 Unprocessable Entity"
**Cause** : Données invalides
**Solution** : ✅ Déjà corrigée dans `payment.controller.js`

## 📋 Checklist de Vérification

### ✅ Backend
- [ ] Serveur démarré sur port 5001
- [ ] MongoDB connecté
- [ ] Routes de paiement accessibles
- [ ] Validation des méthodes mise à jour

### ✅ Frontend
- [ ] Page de paiement accessible
- [ ] Méthodes TPE et espèces visibles
- [ ] Montant total affiché
- [ ] Redirection vers page de confirmation

### ✅ Test Fonctionnel
- [ ] TPE : Enregistrement en base avec statut `confirmé_tpe`
- [ ] Espèces : Enregistrement en base avec statut `en_attente`
- [ ] Page de confirmation accessible
- [ ] Instructions détaillées affichées

## 🛠️ Corrections Appliquées

### ✅ Validation des méthodes
```javascript
// server/src/utils/validation.utils.js
const validMethods = [
  'carte', 'card', 'paypal', 'apple_pay', 'google_pay', 
  'virement', 'bank_transfer', 'especes', 'cash', 'tpe', 'cheque'
];
```

### ✅ Gestion des statuts
```javascript
// server/src/controllers/payment.controller.js
if (paymentResult.status === 'payé' || 
    paymentResult.status === 'confirmed' || 
    paymentResult.status === 'confirmé_tpe') {
  reservation.statut = 'confirmée';
}
```

### ✅ Page de confirmation
```javascript
// client/src/pages/payments/PaymentOfflineConfirmationPage.jsx
// Instructions détaillées pour TPE et espèces
```

## 🎯 Résultats Attendus

### 🏧 Terminal de Paiement
- **Statut** : `confirmé_tpe`
- **Réservation** : `confirmée`
- **Redirection** : `/payment-offline-confirmation`
- **Instructions** : Détailées pour paiement sur place

### 💵 Espèces
- **Statut** : `en_attente`
- **Réservation** : `en attente de paiement`
- **Acompte** : 20% calculé automatiquement
- **Redirection** : `/payment-offline-confirmation`
- **Instructions** : Détailées pour paiement en espèces

## 📞 Support

### En cas de problème :
1. **Vérifier les logs** : Console du navigateur + Terminal serveur
2. **Redémarrer** : Serveur backend + Frontend
3. **Tester l'API** : `curl` ou Postman
4. **Vérifier la base** : MongoDB connecté

### Contacts :
- **Développeur** : Assistant IA
- **Logs serveur** : Terminal backend
- **Logs frontend** : Console navigateur

---

*Dernière mise à jour : ${new Date().toLocaleDateString('fr-FR')}* 