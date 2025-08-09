console.log('🔍 DEBUG BOUTON PAYPAL - CarPFE');
console.log('================================');

// Vérifier les variables d'environnement
console.log('\n📋 CONFIGURATION CLIENT:');
console.log('VITE_PAYPAL_CLIENT_ID:', process.env.VITE_PAYPAL_CLIENT_ID || 'MANQUANT');
console.log('VITE_API_URL:', process.env.VITE_API_URL || 'MANQUANT');

// Vérifier si on est dans le navigateur
if (typeof window !== 'undefined') {
  console.log('\n🌐 ENVIRONNEMENT NAVIGATEUR:');
  console.log('URL actuelle:', window.location.href);
  console.log('PayPal SDK chargé:', typeof window.paypal !== 'undefined');
  
  // Vérifier les éléments PayPal dans le DOM
  const paypalElements = document.querySelectorAll('[id*="paypal"], [class*="paypal"]');
  console.log('Éléments PayPal trouvés:', paypalElements.length);
  
  if (paypalElements.length > 0) {
    console.log('Éléments PayPal:');
    paypalElements.forEach((el, index) => {
      console.log(`  ${index + 1}. ${el.tagName} - ID: ${el.id} - Classes: ${el.className}`);
    });
  }
  
  // Vérifier les erreurs dans la console
  console.log('\n🔍 RECHERCHE DE MESSAGES PAYPAL DANS LA CONSOLE:');
  console.log('Ouvrez la console (F12) et recherchez:');
  console.log('- "✅ [PAYPAL] SDK PayPal chargé avec succès"');
  console.log('- "❌ [PAYPAL] Client ID manquant"');
  console.log('- "🔄 [PAYPAL] Chargement SDK avec Client ID"');
  
} else {
  console.log('\n🖥️ ENVIRONNEMENT NODE.JS (Serveur):');
  console.log('Ce script fonctionne côté serveur');
}

console.log('\n🛠️ SOLUTIONS RAPIDES:');
console.log('1. Vérifier que vous êtes sur la page de paiement');
console.log('2. Chercher l\'onglet "Toutes cartes" ou "PayPal"');
console.log('3. Cliquer sur l\'option PayPal');
console.log('4. Vérifier la console (F12) pour les erreurs');
console.log('5. Vider le cache du navigateur (Ctrl+Shift+R)');

console.log('\n✅ Configuration attendue:');
console.log('Client ID: AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R');
console.log('API URL: http://localhost:5001/api');

console.log('\n🆘 Si le problème persiste:');
console.log('1. Redémarrer les serveurs');
console.log('2. Vérifier que le backend fonctionne sur le port 5001');
console.log('3. Vérifier que la réservation existe');

console.log('\n================================');
console.log('�� DEBUG TERMINÉ'); 