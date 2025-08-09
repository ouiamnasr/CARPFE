// Timestamp de démarrage du serveur
const SERVER_START_TIME = Date.now();

// Fonction pour obtenir le timestamp de démarrage
const getServerStartTime = () => {
  return SERVER_START_TIME;
};

// Fonction pour vérifier si un token est antérieur au démarrage du serveur
const isTokenValidForCurrentSession = (tokenIssuedAt) => {
  // Le token doit être émis APRÈS le démarrage du serveur
  return tokenIssuedAt >= SERVER_START_TIME;
};

// Logs pour debugging
console.log('🚀 [SERVER SESSION] Serveur démarré à:', new Date(SERVER_START_TIME).toISOString());
console.log('🚀 [SERVER SESSION] Timestamp:', SERVER_START_TIME);

module.exports = {
  SERVER_START_TIME,
  getServerStartTime,
  isTokenValidForCurrentSession
}; 