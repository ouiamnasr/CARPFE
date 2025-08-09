# 📧 Guide d'Activation Email Confirmation de Réservation - CarPFE

## 🎯 Objectif

Activer l'envoi automatique d'email de confirmation avec contrat de location lorsque le client complète une réservation.

## ✅ État Actuel

Le système d'email de confirmation est **déjà implémenté** et fonctionnel ! Il inclut :

- ✅ Email de confirmation automatique
- ✅ Contrat de location en pièce jointe
- ✅ Template HTML moderne et responsive
- ✅ Support du 2ème conducteur
- ✅ Notifications SMS (optionnel)
- ✅ Traitement en arrière-plan (non-bloquant)

## 🔧 Configuration Requise

### 1. Créer le fichier de configuration

Créez un fichier `.env` dans le dossier `server/` avec le contenu suivant :

```env
# Configuration Email SMTP pour CarPFE
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre_email@gmail.com
EMAIL_PASS=votre_mot_de_passe_application
EMAIL_ENABLED=true

# Configuration SMS (optionnel)
SMS_ENABLED=false
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# Configuration de l'environnement
NODE_ENV=development

# URL du frontend
FRONTEND_URL=http://localhost:5173
```

### 2. Configurer Gmail

1. **Allez sur** https://myaccount.google.com/security
2. **Activez l'authentification à 2 facteurs** sur votre compte Gmail
3. **Générez un mot de passe d'application** :
   - Cliquez sur "Mots de passe d'application"
   - Sélectionnez "Mail" comme application
   - Copiez le mot de passe généré
4. **Utilisez ce mot de passe** dans `EMAIL_PASS`

### 3. Tester la configuration

```bash
# Depuis le dossier server
cd server
node test-email-contract.js
```

## 🚀 Utilisation

### Envoi Automatique

L'email de confirmation est envoyé **automatiquement** lors de la création d'une réservation via :

- L'API `POST /api/reservations/complete`
- L'interface web de réservation

### Contenu de l'Email

L'email de confirmation contient :

1. **En-tête** : Logo CarPFE et titre de confirmation
2. **Détails de réservation** : Dates, véhicule, prix
3. **1er CONDUCTEUR** : Informations principales
4. **2ème CONDUCTEUR** : Informations secondaires (si applicable)
5. **Section Contrat** : Avis sur le contrat joint
6. **Prochaines étapes** : Instructions pour la récupération
7. **Contact** : Informations de contact CarPFE

### Pièce Jointe

- **Fichier** : `Contrat_[ID_RESERVATION].html`
- **Format** : HTML avec styles CSS intégrés
- **Contenu** : Contrat complet avec signatures

## 📋 Fonctionnalités Détaillées

### Template Email Moderne

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Confirmation de réservation</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .reservation-box { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #667eea; }
    .info-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0; border-bottom: 1px solid #eee; }
    .info-label { font-weight: bold; color: #666; }
    .info-value { color: #333; }
    .price { font-size: 24px; font-weight: bold; color: #28a745; }
    .footer { text-align: center; margin-top: 30px; color: #666; }
    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
    .contract-notice { background: #e3f2fd; border: 1px solid #1976d2; padding: 15px; border-radius: 5px; margin: 20px 0; }
    .driver-section { background: #fff3e0; border: 1px solid #ff9800; padding: 15px; border-radius: 5px; margin: 15px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 CarPFE - Location de Véhicules</h1>
      <h2>Confirmation de réservation</h2>
      <p>Votre réservation a été confirmée avec succès !</p>
    </div>
    
    <div class="content">
      <!-- Détails de la réservation -->
      <!-- Informations des conducteurs -->
      <!-- Section contrat -->
      <!-- Prochaines étapes -->
    </div>
  </div>
</body>
</html>
```

### Contrat de Location

Le contrat inclut :

1. **1er CONDUCTEUR** : Informations complètes
2. **2ème CONDUCTEUR** : Informations secondaires (si applicable)
3. **VÉHICULE LOUÉ** : Détails du véhicule
4. **PÉRIODE ET TARIF** : Dates et prix
5. **CONDITIONS** : Conditions de location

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

## 📁 Fichiers Implémentés

1. **`server/services/notificationService.js`**
   - Service d'envoi d'email et SMS
   - Templates HTML modernes
   - Support des pièces jointes

2. **`server/src/controllers/reservation.controller.js`**
   - Intégration de l'envoi d'email
   - Traitement en arrière-plan

3. **`server/src/utils/contractGenerator.js`**
   - Génération du contrat de location
   - Envoi d'email avec contrat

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

## 🚀 Scripts de Configuration

### Script Batch (Windows)
```bash
activate-email-confirmation.bat
```

### Script PowerShell
```powershell
.\configure-email-confirmation.ps1
```

## 📞 Support

Si vous rencontrez des problèmes :

1. Vérifiez la configuration Gmail
2. Testez avec le script de test
3. Vérifiez les logs du serveur
4. Consultez la documentation

---

**CarPFE - Location de Véhicules Premium** 🚗

*Le système d'email de confirmation est prêt à être utilisé !* 