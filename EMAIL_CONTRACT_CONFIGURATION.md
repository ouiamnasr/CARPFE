# 📧 Configuration Email avec Contrat - CarPFE

## 🎯 Fonctionnalité

Cette fonctionnalité permet d'envoyer automatiquement un email de confirmation avec le contrat de location en pièce jointe lors de la création d'une réservation.

## ✨ Fonctionnalités

### 📄 Contrat Modifié
- **1er CONDUCTEUR** : Informations du conducteur principal
- **2ème CONDUCTEUR** : Informations du conducteur secondaire (si applicable)
- **VÉHICULE LOUÉ** : Détails du véhicule avec catégorie (sans sièges)
- **PÉRIODE ET TARIF** : Dates et prix
- **CONDITIONS** : Conditions de location

### 📧 Email de Confirmation
- Template HTML moderne et responsive
- Informations détaillées de la réservation
- Section spéciale pour le contrat joint
- Informations des conducteurs
- Instructions pour l'impression du contrat

## 🔧 Configuration

### Variables d'Environnement

Ajoutez ces variables dans votre fichier `.env` :

```env
# Configuration Email SMTP
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_ENABLED=true

# Configuration SMS (optionnel)
SMS_ENABLED=false
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number
```

### Configuration Gmail

1. **Activer l'authentification à 2 facteurs** sur votre compte Gmail
2. **Générer un mot de passe d'application** :
   - Allez dans Paramètres Google > Sécurité
   - Activez l'authentification à 2 facteurs
   - Générez un mot de passe d'application pour "Mail"
3. **Utilisez ce mot de passe** dans `EMAIL_PASS`

## 🚀 Utilisation

### Envoi Automatique

L'email avec contrat est envoyé automatiquement lors de la création d'une réservation via l'API `POST /api/reservations/complete`.

### Test Manuel

Pour tester l'envoi d'email avec contrat :

```bash
# Depuis le dossier server
node test-email-contract.js
```

## 📋 Structure du Contrat

### Section 1er CONDUCTEUR
```
Nom: [Prénom Nom]
Adresse: [Adresse complète]
Téléphone: [Numéro]
Email: [Email]
```

### Section 2ème CONDUCTEUR (si applicable)
```
Nom: [Prénom Nom]
Téléphone: [Numéro]
Email: [Email]
Permis: [Numéro de permis]
```

### Section VÉHICULE LOUÉ
```
Marque: [Marque]
Modèle: [Modèle]
Année: [Année]
Couleur: [Couleur]
Catégorie: [Catégorie]
Transmission: [Manuelle/Automatique]
Carburant: [Essence/Diesel/Électrique]
Immatriculation: [Plaque]
Kilométrage: [Km]
```

## 📧 Template Email

### Contenu de l'Email
- **En-tête** : Logo CarPFE et titre de confirmation
- **Détails de réservation** : Dates, véhicule, prix
- **1er CONDUCTEUR** : Informations principales
- **2ème CONDUCTEUR** : Informations secondaires (si applicable)
- **Section Contrat** : Avis sur le contrat joint
- **Prochaines étapes** : Instructions pour la récupération
- **Contact** : Informations de contact CarPFE

### Pièce Jointe
- **Fichier** : `Contrat_[ID_RESERVATION].html`
- **Format** : HTML avec styles CSS intégrés
- **Contenu** : Contrat complet avec signatures

## 🔍 Dépannage

### Erreurs Courantes

1. **Erreur d'authentification SMTP**
   ```
   ❌ Erreur configuration email: Invalid login
   ```
   **Solution** : Vérifiez `EMAIL_USER` et `EMAIL_PASS`

2. **Email non reçu**
   - Vérifiez le dossier spam
   - Vérifiez la configuration SMTP
   - Testez avec le script de test

3. **Contrat non joint**
   - Vérifiez les permissions du dossier `uploads/contracts`
   - Vérifiez que le fichier est généré

### Logs de Debug

Les logs suivants apparaissent dans la console :

```
📧 [BACKGROUND] Email avec contrat envoyé: {
  success: true,
  contractNumber: "CAR-1234567890-ABC123DEF",
  filePath: "/path/to/contract.html",
  emailResults: { email: { sent: true, error: null } }
}
```

## 🧪 Test en Mode Développement

En mode développement, l'email est simulé :

```
🔧 Mode développement: Email simulé pour user@example.com
```

Pour tester avec un vrai email, configurez les variables d'environnement et redémarrez le serveur.

## 📁 Fichiers Modifiés

1. **`server/src/utils/contractGenerator.js`**
   - Ajout de la fonction `sendContractByEmail`
   - Modification des sections "1er CONDUCTEUR" et "2ème CONDUCTEUR"
   - Suppression du champ "Sièges"
   - Ajout de la catégorie de véhicule

2. **`server/services/notificationService.js`**
   - Ajout du support des pièces jointes
   - Amélioration du template email
   - Ajout de la section contrat

3. **`server/src/controllers/reservation.controller.js`**
   - Intégration de l'envoi d'email avec contrat
   - Traitement en arrière-plan

4. **`server/test-email-contract.js`**
   - Script de test pour l'envoi d'email

## ✅ Vérification

Pour vérifier que tout fonctionne :

1. **Créez une réservation** via l'interface web
2. **Vérifiez les logs** du serveur
3. **Vérifiez votre email** pour la confirmation
4. **Ouvrez le contrat joint** pour vérifier le contenu

## 🔄 Mise à Jour

Pour mettre à jour la configuration :

1. Modifiez les variables d'environnement
2. Redémarrez le serveur
3. Testez avec le script de test
4. Vérifiez l'envoi d'email

---

**CarPFE - Location de Véhicules Premium** 🚗 