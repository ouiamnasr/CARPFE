# 🚗 NASCAR Rental - Système de Location de Voitures

## 🔧 Diagnostic du Problème de Réservation

### Problème signalé
- Le bouton "Confirmer la réservation" ne fonctionne pas
- Le client ne peut pas payer
- Erreur affichée : "[object Object]"

### Corrections apportées

#### 1. 🔍 Amélioration de la gestion des erreurs
- Correction du slice Redux pour éviter l'affichage "[object Object]"
- Ajout de logs détaillés pour diagnostiquer les problèmes
- Meilleure gestion des erreurs HTTP et réseau

#### 2. 🧪 Test du système

##### Étape 1 : Démarrer les serveurs
```bash
# Terminal 1 - Serveur backend
cd server
npm run dev

# Terminal 2 - Client React
cd client
npm start
```

##### Étape 2 : Tester la connexion
1. Ouvrir http://localhost:3000
2. Se connecter avec : `admin@admin.com` / `admin123`
3. Vérifier que l'authentification fonctionne

##### Étape 3 : Tester une réservation
1. Aller sur la page "Voitures"
2. Sélectionner une voiture
3. Cliquer sur "Réserver"
4. Suivre le processus complet

### 📋 Liste de vérification

#### Vérifications techniques
- [ ] Serveur backend démarré (port 5000)
- [ ] Client React démarré (port 3000)
- [ ] Base de données MongoDB connectée
- [ ] Utilisateur authentifié
- [ ] Console du navigateur ouverte pour voir les logs

#### Vérifications du processus
- [ ] Sélection des dates fonctionne
- [ ] Passage aux informations personnelles
- [ ] Validation des champs obligatoires
- [ ] Soumission du formulaire
- [ ] Création de la réservation
- [ ] Redirection vers la confirmation

### 🐛 Debugging

#### Messages d'erreur attendus dans la console
```
🔄 [SLICE] Appel createCompleteReservation avec données:
📦 [SLICE] Réponse reçue:
✅ [SLICE] Réservation créée avec succès:
```

#### En cas d'erreur
```
❌ [SLICE] Erreur dans la réponse:
💥 [SLICE] Erreur dans createCompleteReservation:
```

### 🚀 Test rapide (mode développement)
En mode développement, un bouton "🧪 Test Rapide" est disponible pour tester rapidement le système avec des données pré-remplies.

### 📞 Support
Si le problème persiste, veuillez :
1. Ouvrir la console du navigateur (F12)
2. Reproduire le problème
3. Copier tous les messages d'erreur
4. Fournir les étapes exactes pour reproduire

# NASCAR Car Rental Platform 🚗

A professional car rental platform built with React.js and Node.js.

## Features

### For Clients
- User authentication and registration
- Browse available cars with filtering options
- Make reservations with online payment
- View rental history and invoices
- Rate and review rented cars

### For Administrators
- Complete dashboard for car management
- Category management
- Reservation oversight
- Client management
- Invoice access

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js with Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **File Storage**: Multer for image uploads
- **Payment Processing**: Stripe integration
- **PDF Generation**: PDFKit for invoices

## Project Structure

```
nascar-rental/
├── client/          # React frontend
├── server/          # Express backend
└── README.md        # This file
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
```

2. Install dependencies for both client and server
```bash
# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

3. Set up environment variables
- Create `.env` files in both client and server directories
- Fill in the required environment variables

4. Start the development servers
```bash
# Start the backend server
cd server
npm run dev

# Start the frontend client
cd client
npm start
```

## Environment Variables

### Server
```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret
```

### Client
```env
REACT_APP_API_URL=http://localhost:5001
REACT_APP_STRIPE_PUBLIC_KEY=your_stripe_public_key
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details 