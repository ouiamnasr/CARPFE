const dotenv = require('dotenv');
const path = require('path');

// Construire le chemin vers le fichier .env qui est à la racine du dossier `server`
const envPath = path.resolve(__dirname, '../../.env');

// Charger le fichier .env
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Erreur critique : Impossible de charger le fichier .env depuis le chemin :', envPath);
  console.error(result.error);
} else {
  console.log('✅ Fichier .env chargé avec succès.');
  console.log('📋 Variables chargées par dotenv:', result.parsed);
  console.log('🔍 MONGODB_URI dans process.env:', process.env.MONGODB_URI);
} 