# 🧪 Guide de Test - Email Confirmation de Réservation CarPFE

## 🎯 Objectif

Tester le système d'email de confirmation de réservation pour s'assurer qu'il fonctionne correctement.

## ✅ État Actuel

Le système d'email est **déjà implémenté** et fonctionnel. En mode développement, l'email est simulé.

## 🧪 Méthodes de Test

### 1. Test Rapide (Recommandé)

```bash
# Depuis le dossier server
cd server
node test-email-quick.js
```

**Résultat attendu :**
```
🔧 Mode développement: Email sera simulé
🧪 Test rapide d'envoi d'email de confirmation...
✅ Résultats:
  - Email envoyé: false (normal en mode développement)
  - SMS envoyé: false
  - Erreur email: null
  - Erreur SMS: null
❌ Email non envoyé (normal en mode développement)
```

### 2. Test Simple

```bash
# Depuis le dossier server
cd server
node test-email-simple.js
```

### 3. Test avec Contrat (Avancé)

```bash
# Depuis le dossier server
cd server
node test-email-contract.js
```

## 🚀 Test en Mode Production

### 1. Configurer Gmail

1. **Allez sur** https://myaccount.google.com/security
2. **Activez l'authentification à 2 facteurs**
3. **Générez un mot de passe d'application** :
   - Cliquez sur "Mots de passe d'application"
   - Sélectionnez "Mail" comme application
   - Copiez le mot de passe généré

### 2. Créer le fichier .env

Créez un fichier `.env` dans le dossier `server/` :

```env
# Configuration Email SMTP pour CarPFE
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre_email@gmail.com
EMAIL_PASS=votre_mot_de_passe_application
EMAIL_ENABLED=true
NODE_ENV=production

# Configuration SMS (optionnel)
SMS_ENABLED=false
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# URL du frontend
FRONTEND_URL=http://localhost:5173
```

### 3. Tester avec un vrai email

```bash
# Depuis le dossier server
cd server
node test-email-quick.js
```

**Résultat attendu en production :**
```
📧 Email envoyé avec succès. Message ID: [ID]
🎉 Email de confirmation envoyé avec succès !
```

## 🔍 Test via l'Interface Web

### 1. Démarrer le serveur

```bash
# Depuis le dossier server
cd server
npm start
```

### 2. Créer une réservation

1. **Ouvrez** http://localhost:5173
2. **Connectez-vous** avec un compte client
3. **Sélectionnez** une voiture
4. **Remplissez** le formulaire de réservation
5. **Soumettez** la réservation

### 3. Vérifier les logs

Dans la console du serveur, vous devriez voir :

```
📧 [BACKGROUND] Email avec contrat envoyé: {
  success: true,
  contractNumber: "CAR-1234567890-ABC123DEF",
  filePath: "/path/to/contract.html",
  emailResults: { email: { sent: true, error: null } }
}
```

### 4. Vérifier l'email

- **Vérifiez** votre boîte email
- **Ouvrez** l'email de confirmation
- **Téléchargez** le contrat joint

## 📋 Contenu de l'Email de Test

### Template HTML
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

## 🧪 Scripts de Test Disponibles

### 1. Test Rapide
```bash
node test-email-quick.js
```

### 2. Test Simple
```bash
node test-email-simple.js
```

### 3. Test avec Contrat
```bash
node test-email-contract.js
```

### 4. Test de Notification
```bash
node test-notifications.js
```

## ✅ Vérification Complète

Pour une vérification complète :

1. **Testez en mode développement** :
   ```bash
   node test-email-quick.js
   ```

2. **Configurez Gmail** et testez en production :
   ```bash
   # Configurez le fichier .env
   node test-email-quick.js
   ```

3. **Testez via l'interface web** :
   - Créez une réservation
   - Vérifiez les logs
   - Vérifiez l'email reçu

4. **Vérifiez le contrat** :
   - Ouvrez le fichier joint
   - Vérifiez les informations
   - Imprimez le contrat

## 🎉 Résultat Attendu

### Mode Développement
```
🔧 Mode développement: Email simulé pour user@example.com
✅ Résultats:
  - Email envoyé: false (normal)
  - SMS envoyé: false
```

### Mode Production
```
📧 Email envoyé avec succès. Message ID: [ID]
🎉 Email de confirmation envoyé avec succès !
📧 Vérifiez votre boîte email pour voir la confirmation.
```

## 📞 Support

Si vous rencontrez des problèmes :

1. **Vérifiez la configuration Gmail**
2. **Testez avec le script de test**
3. **Vérifiez les logs du serveur**
4. **Consultez la documentation**

---

**CarPFE - Location de Véhicules Premium** 🚗

*Le système d'email de confirmation est prêt à être testé !* 