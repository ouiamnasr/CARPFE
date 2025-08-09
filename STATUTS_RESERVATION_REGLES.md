# 📋 Règles de Statut des Réservations selon le Mode de Paiement

## ✅ **Règles mises en place**

### **💳 Paiement PayPal**
- **Lors de l'initiation** : Statut réservation → `confirmée`
- **Lors de la capture réussie** : Statut réservation → `confirmée` (confirmé)
- **Paiement** : `statut = 'payé'`

### **💰 Paiement en Espèces (Cash)**
- **Lors de la sélection** : Statut réservation → `en attente`
- **Paiement** : `statut = 'pending_offline'`
- **Après confirmation admin** : Statut réservation → `confirmée`

---

## 🛠 **Modifications apportées**

### **1. Dans `payment.controller.simple.js`**

#### **Méthode `processPayment`** :
```js
// Mettre à jour le statut de la réservation selon le mode de paiement
if (method === 'paypal') {
  // PayPal : Si le paiement est initié avec succès, on met "confirmée"
  if (paymentResult.status === 'en_attente' || paymentResult.status === 'created') {
    reservation.statut = 'confirmée'; // PayPal = statut confirmé dès la création
  }
} else if (method === 'especes' || method === 'cash') {
  // Espèces : Statut "en attente" car le paiement se fait à l'agence
  reservation.statut = 'en attente';
}
```

#### **Méthode `confirmCashPayment`** :
- Garde la logique admin pour confirmer/rejeter le cash
- Cash confirmé → `reservation.statut = 'confirmée'`
- Cash rejeté → `reservation.statut = 'annulée'`

### **2. Dans `paypal.routes.js`**

#### **Route `/capture-paypal-order`** :
```js
// Mettre à jour la réservation avec le statut confirmé
const reservation = await Reservation.findById(reservationId);

if (reservation) {
  // Mettre à jour les informations de paiement
  reservation.paiement.statut = 'payé';
  reservation.paiement.dateConfirmation = new Date();
  
  // PayPal capturé avec succès = réservation confirmée
  reservation.statut = 'confirmée';
  
  await reservation.save();
}
```

---

## 📊 **Flux complet**

### **Flux PayPal** :
1. User clique "PayPal" → `reservation.statut = 'confirmée'`
2. User paie sur PayPal → Retour sur le site
3. Capture automatique → `reservation.statut = 'confirmée'` (confirmé)
4. `paiement.statut = 'payé'`

### **Flux Espèces** :
1. User clique "Espèces" → `reservation.statut = 'en attente'`
2. `paiement.statut = 'pending_offline'`
3. **Admin confirme manuellement** → `reservation.statut = 'confirmée'`
4. `paiement.statut = 'payé'`

---

## 🎯 **Statuts de réservation utilisés**

Selon le modèle `reservation.model.js` :
- `'en attente'` : Paiement espèces sélectionné
- `'confirmée'` : PayPal payé OU espèces confirmé par admin
- `'annulée'` : Paiement espèces rejeté par admin

---

## ✅ **Résultat final**

- **PayPal** → Réservation **confirmée** automatiquement après paiement
- **Espèces** → Réservation **en attente** jusqu'à confirmation admin
- **Cohérence** avec les règles métier souhaitées

---

**Les modifications sont actives immédiatement après redémarrage du serveur !** 🚀 