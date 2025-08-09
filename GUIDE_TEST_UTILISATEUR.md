# Guide de Test - Fonctionnalités Utilisateur

## 🚀 Démarrage de l'application

1. **Serveur Backend** : `cd server && npm start` (Port 5001)
2. **Client Frontend** : `cd client && npm start` (Port 5173)
3. **Accès** : http://localhost:5173

## 👤 Test des Fonctionnalités Utilisateur

### 1. **Inscription et Connexion**
- [ ] Aller sur `/register`
- [ ] Créer un compte utilisateur avec :
  - Prénom, Nom
  - Email valide
  - Mot de passe (min 6 caractères)
  - Numéro de téléphone
- [ ] Se connecter avec les identifiants créés
- [ ] Vérifier la redirection vers `/dashboard`

### 2. **Dashboard Utilisateur**
- [ ] Vérifier l'affichage du nom d'utilisateur
- [ ] Voir les statistiques (réservations, voitures favorites, etc.)
- [ ] Cliquer sur "Réserver une voiture" → redirection vers `/cars`
- [ ] Navigation vers "Mes réservations"

### 3. **Consultation des Voitures**
- [ ] Page `/cars` : voir toutes les voitures de l'admin
- [ ] Cartes de voitures avec :
  - Image, marque, modèle
  - Prix par jour
  - Statut (disponible/indisponible)
  - Boutons "Détails" et "Réserver"
- [ ] Cliquer sur "Détails" → `/cars/:id`
- [ ] Page détail avec toutes les informations

### 4. **Processus de Réservation**
- [ ] Cliquer sur "Réserver" → `/reservation/:carId`
- [ ] Formulaire avec :
  - Sélection date de début (pas dans le passé)
  - Sélection date de fin (après début)
  - Calcul automatique du prix total
- [ ] Validation des dates
- [ ] Cliquer "Procéder au paiement" → `/payment/:reservationId`

### 5. **Système de Paiement**
- [ ] Page paiement avec résumé de réservation
- [ ] Méthodes de paiement :
  - [ ] Carte bancaire (formulaire complet)
  - [ ] PayPal (message informatif)
  - [ ] Virement bancaire (instructions)
- [ ] Validation carte bancaire :
  - Numéro formaté (1234 5678 9012 3456)
  - Date expiration (MM/AA)
  - CVV (3 chiffres)
  - Nom titulaire
- [ ] Cliquer "Payer" → `/payment-complete`

### 6. **Confirmation de Paiement**
- [ ] Page de succès avec icône verte
- [ ] Détails de transaction
- [ ] Actions disponibles :
  - [ ] Télécharger facture
  - [ ] Envoyer par email
  - [ ] Voir mes réservations
- [ ] Navigation vers dashboard ou nouvelles réservations

### 7. **Gestion des Réservations**
- [ ] Page `/mes-reservations`
- [ ] Liste des réservations avec :
  - Image de la voiture
  - Dates de location
  - Prix total
  - Statut (confirmée, en attente, annulée)
- [ ] Possibilité d'annuler (si future et confirmée)
- [ ] Dialog de confirmation d'annulation

### 8. **Profil Utilisateur**
- [ ] Page `/profile`
- [ ] Section informations personnelles :
  - [ ] Mode lecture par défaut
  - [ ] Bouton "Modifier" pour édition
  - [ ] Sauvegarde des modifications
- [ ] Section documents :
  - [ ] Upload permis de conduire
  - [ ] Upload pièce d'identité
  - [ ] Upload justificatif domicile
  - [ ] Statuts : Vérifié, En attente, Manquant

### 9. **Statistiques Utilisateur**
- [ ] Page `/stats`
- [ ] Cartes de statistiques :
  - [ ] Nombre total de réservations
  - [ ] Montant total dépensé
  - [ ] Jours de location
  - [ ] Durée moyenne par location
- [ ] Graphique évolution mensuelle
- [ ] Marque favorite
- [ ] Catégories de voitures louées
- [ ] Historique des réservations récentes

### 10. **Navigation et Interface**
- [ ] Navbar responsive avec menu utilisateur
- [ ] Menu desktop avec tous les liens
- [ ] Menu mobile (burger) fonctionnel
- [ ] Profil dropdown avec :
  - [ ] Mon profil
  - [ ] Statistiques
  - [ ] Déconnexion
- [ ] Breadcrumbs et navigation intuitive

## 🔍 Tests de Validation

### Sécurité et Autorisation
- [ ] Redirection `/login` si non connecté
- [ ] Protection des routes utilisateur
- [ ] Impossible d'accéder aux routes admin
- [ ] Déconnexion fonctionne correctement

### Gestion d'Erreurs
- [ ] Messages d'erreur clairs
- [ ] Validation des formulaires
- [ ] Gestion des erreurs réseau
- [ ] Loading states pendant les requêtes

### Responsive Design
- [ ] Interface mobile adaptée
- [ ] Navigation mobile fonctionnelle
- [ ] Formulaires utilisables sur mobile
- [ ] Images et cartes bien affichées

## 📱 Scénario Complet de Test

1. **Inscription** → **Connexion** → **Dashboard**
2. **Consulter voitures** → **Choisir une voiture** → **Voir détails**
3. **Réserver** → **Sélectionner dates** → **Paiement**
4. **Confirmer paiement** → **Voir réservation**
5. **Gérer profil** → **Upload documents**
6. **Consulter statistiques** → **Analyser habitudes**
7. **Gérer réservations** → **Annuler si besoin**

## ✅ Résultat Attendu

L'utilisateur doit pouvoir :
- ✅ Créer un compte et se connecter
- ✅ Voir toutes les voitures disponibles
- ✅ Faire des réservations avec paiement
- ✅ Gérer ses réservations et profil
- ✅ Consulter ses statistiques personnelles
- ✅ Naviguer intuitivement dans l'application

---

**Note** : Toutes les fonctionnalités sont maintenant implémentées et prêtes à être testées ! 