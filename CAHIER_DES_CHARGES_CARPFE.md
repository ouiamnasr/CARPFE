# CAHIER DES CHARGES - CARPFE
## Plateforme de Location de Véhicules

---

## 📋 INFORMATIONS GÉNÉRALES

### Nom du Projet
**CarPFE** - Car Platform for Education

### Type de Projet
Application web de location de véhicules avec interface d'administration complète

### Version
1.0.0

### Date de Création
2024

### Équipe
- Développement Full-Stack
- Interface utilisateur moderne
- Système de gestion professionnel

---

## 🎯 CONTEXTE ET OBJECTIFS

### Contexte
Développement d'une plateforme moderne de location de véhicules permettant aux utilisateurs de réserver facilement des voitures et aux administrateurs de gérer efficacement leur flotte.

### Objectifs Principaux
1. **Simplifier le processus de réservation** pour les clients
2. **Automatiser la gestion documentaire** (contrats, pièces d'identité)
3. **Offrir une interface d'administration complète** pour la gestion de flotte
4. **Garantir la sécurité** des transactions et données
5. **Professionnaliser le processus** avec génération automatique de contrats

### Objectifs Secondaires
- Interface utilisateur moderne et responsive
- Système de notifications et alerts
- Tableau de bord analytique
- Gestion des paiements intégrée
- Support multi-documents (carte d'identité, passeport, permis)

---

## 🏗️ ARCHITECTURE TECHNIQUE

### Stack Technologique

#### Frontend
- **Framework** : React 18.x
- **State Management** : Redux Toolkit
- **UI Library** : Material-UI (MUI)
- **Routing** : React Router v6
- **Forms** : React Hook Form
- **Date Picker** : Date-fns + DatePicker
- **HTTP Client** : Axios
- **Build Tool** : Vite

#### Backend
- **Runtime** : Node.js
- **Framework** : Express.js
- **Base de Données** : MongoDB + Mongoose
- **Authentification** : JWT (JSON Web Tokens)
- **Upload Fichiers** : Multer
- **Validation** : Express Validator
- **Sécurité** : Helmet, CORS

#### Stockage et Upload
- **Images Voitures** : Upload local + Cloudinary (optionnel)
- **Documents Utilisateurs** : Stockage sécurisé local
- **Contrats** : Génération HTML + stockage local

### Architecture de Dossiers

```
carpfe/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Composants réutilisables
│   │   ├── pages/         # Pages de l'application
│   │   ├── services/      # Services API
│   │   ├── features/      # Redux slices
│   │   ├── utils/         # Utilitaires
│   │   └── config/        # Configuration
│   └── public/            # Assets statiques
└── server/                # Backend Node.js
    ├── src/
    │   ├── controllers/   # Logique métier
    │   ├── models/        # Modèles MongoDB
    │   ├── routes/        # Routes API
    │   ├── middleware/    # Middleware Express
    │   └── utils/         # Utilitaires serveur
    └── uploads/           # Fichiers uploadés
```

---

## 👥 GESTION DES UTILISATEURS

### Types d'Utilisateurs

#### 1. **Utilisateur Standard** (Client)
- Consultation du catalogue de véhicules
- Réservation de véhicules
- Gestion de ses réservations
- Upload de documents d'identité
- Téléchargement de contrats
- Profil personnel

#### 2. **Administrateur**
- Gestion complète de la flotte
- Gestion des utilisateurs
- Gestion des réservations (toutes)
- Gestion des catégories
- Tableaux de bord et statistiques
- Configuration système

### Fonctionnalités d'Authentification
- **Inscription** avec validation email
- **Connexion** sécurisée
- **Mot de passe oublié** avec reset
- **Sessions sécurisées** avec JWT
- **Gestion des rôles** (User/Admin)
- **Protection des routes** selon les permissions

---

## 🚗 GESTION DES VÉHICULES

### Informations Véhicule
#### Données Obligatoires
- Marque, Modèle, Année
- Catégorie (Economy, Compact, SUV, Luxe, etc.)
- Prix par jour
- Statut (Disponible, Loué, Maintenance, Indisponible)
- Localisation

#### Données Optionnelles
- Description détaillée
- Couleur
- Type de carburant (Essence, Diesel, Électrique, Hybride)
- Transmission (Manuelle, Automatique)
- Nombre de sièges
- Immatriculation
- Kilométrage
- Assurance

#### Gestion des Images
- **Upload multiple** d'images
- **Carousel d'affichage** automatique
- **Compression** et optimisation
- **Formats supportés** : JPG, PNG, WebP
- **Taille maximale** : 5MB par image
- **Preview en temps réel** lors de l'upload

### Fonctionnalités Administrateur
- **CRUD complet** des véhicules
- **Gestion des catégories** de véhicules
- **Import/Export** de données
- **Recherche et filtres** avancés
- **Historique des modifications**
- **Gestion des statuts** en temps réel

---

## 📅 SYSTÈME DE RÉSERVATION

### Processus de Réservation (3 Étapes)

#### Étape 1 : Sélection des Dates
- **Calendrier interactif** avec DatePicker
- **Vérification de disponibilité** en temps réel
- **Calcul automatique** du prix total
- **Validation des dates** (date de début < date de fin)
- **Blocage des dates passées**

#### Étape 2 : Informations Client (NOUVEAU)
##### Informations Personnelles
- Nom, Prénom
- Date et lieu de naissance
- Nationalité
- Email, Téléphone
- Adresse complète (rue, ville, code postal, pays)

##### Documents d'Identité
- **Type de document** : Carte d'identité, Passeport, Permis de conduire
- **Informations** : Numéro, dates de délivrance et expiration, lieu de délivrance
- **Upload recto/verso** des documents
- **Validation automatique** selon le type choisi

##### Permis de Conduire
- **Numéro de permis** obligatoire
- **Catégorie** (A, B, C, D)
- **Dates** de délivrance et expiration
- **Lieu de délivrance**
- **Upload séparé** si différent du document d'identité

##### Contact d'Urgence
- Nom, téléphone, relation avec le locataire

#### Étape 3 : Paiement et Confirmation
- **Récapitulatif complet** de la réservation
- **Conditions générales** à accepter
- **Simulation de paiement** (intégration future Stripe/PayPal)
- **Génération automatique** du contrat
- **Email de confirmation**

### Gestion des Réservations

#### États des Réservations
- **En attente** : Réservation créée, en attente de validation
- **Confirmée** : Réservation validée et payée
- **En cours** : Véhicule actuellement loué
- **Terminée** : Location terminée, véhicule rendu
- **Annulée** : Réservation annulée
- **Refusée** : Réservation refusée par l'admin

#### Actions Utilisateur
- **Consulter** ses réservations avec détails complets
- **Modifier** les dates (si > 24h avant début)
- **Annuler** une réservation (selon conditions)
- **Supprimer** définitivement (si terminée/annulée)
- **Télécharger** le contrat de location
- **Prévisualiser** le contrat avant téléchargement

#### Actions Administrateur
- **Vue globale** de toutes les réservations
- **Filtres avancés** par statut, date, client
- **Validation/Refus** des réservations
- **Modification** des statuts
- **Gestion des conflits** de planning

---

## 📋 GESTION DOCUMENTAIRE

### Upload de Documents
#### Types de Documents Supportés
- **Carte d'identité** : Recto + Verso
- **Passeport** : Page identité + Validité
- **Permis de conduire** : Recto + Verso

#### Spécifications Techniques
- **Formats acceptés** : JPG, PNG, PDF
- **Taille maximale** : 5MB par fichier
- **Résolution minimale** : 300 DPI
- **Stockage sécurisé** avec chiffrement
- **Conservation** selon réglementation RGPD

### Génération de Contrats
#### Contrat Automatique
- **Template HTML professionnel** avec CSS inline
- **Données dynamiques** : Client, véhicule, dates, prix
- **Numéro unique** généré automatiquement
- **Informations légales** complètes
- **Conditions générales** détaillées

#### Contenu du Contrat
1. **En-tête** avec logo et informations société
2. **Informations locataire** complètes
3. **Détails du véhicule** (marque, modèle, immatriculation, etc.)
4. **Période et tarification** détaillée
5. **Documents fournis** (identité, permis)
6. **Conditions générales** de location
7. **Contact d'urgence** si fourni
8. **Signatures** des parties

#### Fonctionnalités Avancées
- **Prévisualisation** avant téléchargement
- **Téléchargement HTML** (conversion PDF future)
- **Archivage automatique** des contrats
- **Numérotation séquentielle** pour suivi

---

## 💻 INTERFACES UTILISATEUR

### Interface Publique (Client)

#### Page d'Accueil
- **Hero section** avec recherche rapide
- **Catalogue** de véhicules populaires
- **Témoignages** clients
- **Avantages** de la plateforme

#### Catalogue de Véhicules
- **Grille responsive** avec cartes véhicules
- **Filtres avancés** :
  - Catégorie, marque, prix
  - Type de carburant, transmission
  - Nombre de sièges, disponibilité
- **Tri** par prix, popularité, note
- **Recherche textuelle** multi-critères

#### Détail Véhicule
- **Carousel d'images** avec zoom
- **Caractéristiques détaillées** organisées par sections
- **Informations techniques** complètes
- **Disponibilité** en temps réel
- **Bouton réservation** prominent

#### Mes Réservations
- **Cartes détaillées** par réservation :
  - Images du véhicule
  - Détails complets du véhicule
  - Période de location avec durée
  - Informations client
  - Prix détaillé
- **Menu d'actions contextuelles** :
  - Prévisualiser contrat
  - Télécharger contrat
  - Modifier réservation
  - Annuler réservation
  - Supprimer réservation

#### Profil Utilisateur
- **Informations personnelles** modifiables
- **Historique** des réservations
- **Documents** uploadés
- **Préférences** de notification

### Interface d'Administration

#### Tableau de Bord
- **Statistiques** temps réel :
  - Nombre de réservations (jour/semaine/mois)
  - Chiffre d'affaires
  - Taux d'occupation des véhicules
  - Nouveaux utilisateurs
- **Graphiques** d'évolution
- **Alertes** et notifications importantes

#### Gestion des Véhicules
- **Liste complète** avec filtres et recherche
- **Formulaire d'ajout/modification** :
  - Informations de base
  - Upload d'images avec preview
  - Gestion des catégories
  - Configuration des prix
- **Actions en lot** (suppression, modification statut)

#### Gestion des Réservations
- **Vue calendrier** et liste
- **Filtres par statut**, date, client
- **Détails complets** de chaque réservation
- **Actions** : Valider, refuser, modifier
- **Historique** des modifications

#### Gestion des Utilisateurs
- **Liste des utilisateurs** avec rôles
- **Création de comptes** admin
- **Gestion des permissions**
- **Blocage/Déblocage** de comptes

---

## 🔐 SÉCURITÉ ET CONFORMITÉ

### Authentification et Autorisation
- **JWT** avec expiration automatique
- **Refresh tokens** pour sessions longues
- **Protection CSRF** avec tokens
- **Validation** côté client et serveur
- **Chiffrement** des mots de passe (bcrypt)

### Protection des Données
- **Conformité RGPD** :
  - Consentement explicite
  - Droit à l'oubli
  - Portabilité des données
  - Notifications de breach
- **Chiffrement** des documents sensibles
- **Logs d'audit** des actions sensibles
- **Sauvegarde** sécurisée des données

### Sécurité Applicative
- **Validation** stricte des entrées
- **Protection XSS** avec sanitisation
- **Protection injection SQL** avec Mongoose
- **Rate limiting** sur les API
- **Headers de sécurité** (Helmet.js)

---

## 📊 FONCTIONNALITÉS AVANCÉES

### Système de Recherche
- **Recherche textuelle** multi-champs
- **Filtres combinables** et persistants
- **Suggestions** automatiques
- **Historique** des recherches
- **Recherche géographique** (futur)

### Notifications
- **Email** automatiques :
  - Confirmation de réservation
  - Rappels avant location
  - Confirmations d'annulation
- **Notifications** in-app temps réel
- **Templates** personnalisables

### Gestion des Images
- **Upload multiple** avec drag & drop
- **Redimensionnement** automatique
- **Compression** optimisée
- **Watermark** automatique (optionnel)
- **CDN** pour performance (Cloudinary)

### API et Intégrations
- **API RESTful** complète
- **Documentation** Swagger (futur)
- **Webhooks** pour intégrations tierces
- **Export** des données (Excel, CSV)

---

## 📱 RESPONSIVE DESIGN

### Breakpoints
- **Mobile** : < 768px
- **Tablette** : 768px - 1024px
- **Desktop** : > 1024px

### Adaptations Mobile
- **Navigation** hamburger menu
- **Cartes** empilées verticalement
- **Formulaires** optimisés touch
- **Images** adaptées à la bande passante
- **Swipe** pour carrousels

---

## 🚀 PERFORMANCE ET OPTIMISATION

### Frontend
- **Code splitting** avec React.lazy
- **Images lazy loading**
- **Minification** et compression
- **Service Worker** pour cache (futur)
- **Bundle analyzer** pour optimisation

### Backend
- **Pagination** des listes longues
- **Indexation** MongoDB optimisée
- **Cache** Redis pour requêtes fréquentes
- **Compression** gzip
- **Monitoring** des performances

---

## 🧪 TESTS ET QUALITÉ

### Tests Frontend
- **Tests unitaires** (Jest + React Testing Library)
- **Tests d'intégration** des composants
- **Tests E2E** avec Cypress (futur)
- **Linting** ESLint + Prettier

### Tests Backend
- **Tests unitaires** des contrôleurs
- **Tests d'intégration** API
- **Tests de charge** (Artillery - futur)
- **Validation** des schémas MongoDB

### Qualité Code
- **Code review** systématique
- **Documentation** JSDoc
- **Convention** de nommage
- **Git hooks** pour validation

---

## 📦 DÉPLOIEMENT ET INFRASTRUCTURE

### Environnements
- **Développement** : Local avec hot reload
- **Test** : Environnement de test automatisé
- **Production** : Serveur de production optimisé

### Technologies de Déploiement
- **Conteneurisation** Docker (futur)
- **CI/CD** GitHub Actions (futur)
- **Monitoring** applicatif
- **Logs** centralisés

### Sauvegarde
- **Base de données** : Sauvegarde quotidienne
- **Fichiers** : Sync cloud automatique
- **Code** : Git avec multiples remotes
- **Recovery** : Plan de reprise d'activité

---

## 📈 ÉVOLUTIONS FUTURES

### Phase 2 - Fonctionnalités Avancées
- **Paiement en ligne** (Stripe/PayPal)
- **Géolocalisation** et cartes interactives
- **Système de notation** et avis clients
- **Programme de fidélité**
- **Application mobile** native

### Phase 3 - Intelligence Artificielle
- **Recommandations** personnalisées
- **Pricing dynamique** selon demande
- **Chatbot** d'assistance
- **Reconnaissance** automatique de documents
- **Maintenance prédictive** des véhicules

### Phase 4 - Écosystème
- **API publique** pour partenaires
- **Marketplace** de services annexes
- **Intégrations** tierces (GPS, assurances)
- **Franchise** et multi-agences
- **Véhicules électriques** et autonomes

---

## 📋 EXIGENCES TECHNIQUES

### Serveur Minimum
- **CPU** : 2 cores, 2.4GHz
- **RAM** : 4GB
- **Stockage** : 50GB SSD
- **Bande passante** : 100 Mbps
- **OS** : Ubuntu 20.04+ ou Windows Server

### Base de Données
- **MongoDB** 5.0+
- **Collections** indexées
- **Réplication** recommandée pour production
- **Backup** automatique quotidien

### Navigateurs Supportés
- **Chrome** 90+
- **Firefox** 88+
- **Safari** 14+
- **Edge** 90+
- **Mobile** : iOS Safari 14+, Chrome Mobile 90+

---

## 🎯 INDICATEURS DE PERFORMANCE (KPI)

### Métriques Techniques
- **Temps de chargement** < 3 secondes
- **Disponibilité** > 99.5%
- **Temps de réponse API** < 500ms
- **Erreurs** < 0.1%

### Métriques Business
- **Taux de conversion** réservation
- **Satisfaction client** (NPS)
- **Utilisation** des véhicules
- **Revenus** par véhicule/mois

---

## 📞 SUPPORT ET MAINTENANCE

### Support Utilisateur
- **Documentation** utilisateur complète
- **FAQ** interactive
- **Support** email et chat
- **Tutoriels** vidéo

### Maintenance Technique
- **Mises à jour** sécurité mensuelles
- **Évolutions** fonctionnelles trimestrielles
- **Monitoring** 24/7
- **Support technique** réactif

---

## 📄 LIVRABLES

### Documentation
- ✅ **Cahier des charges** (ce document)
- ✅ **Documentation technique** développeur
- ✅ **Guide utilisateur** complet
- ✅ **Guide administrateur**

### Code Source
- ✅ **Frontend React** complet et fonctionnel
- ✅ **Backend Node.js** avec API REST
- ✅ **Base de données** MongoDB configurée
- ✅ **Scripts** de déploiement

### Tests et Validation
- ✅ **Application testée** et validée
- ✅ **Jeux de données** de test
- ✅ **Procédures** de validation
- ✅ **Formation** équipe utilisateur

---

## 🎉 CONCLUSION

Le projet **CarPFE** représente une solution complète et moderne de gestion de location de véhicules. Avec ses fonctionnalités avancées de gestion documentaire, sa génération automatique de contrats et son interface utilisateur intuitive, il répond aux besoins actuels du marché de la location automobile.

L'architecture évolutive et les technologies modernes utilisées permettront une montée en charge et des évolutions futures selon les besoins du marché.

---

**Document rédigé le :** 29/12/2024  
**Version :** 1.0.0  
**Statut :** ✅ Validé et Implémenté 