require('dotenv').config();

console.log('🔍 Variables d\'environnement:');
console.log('PORT:', process.env.PORT);
console.log('MONGODB_URI:', process.env.MONGODB_URI);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Défini' : 'Non défini');

// Démarrer le serveur
try {
  require('./src/server.js');
} catch (error) {
  console.error('❌ Erreur lors du démarrage:', error);
  process.exit(1);
} 