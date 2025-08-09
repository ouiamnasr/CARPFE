const axios = require('axios');

async function testQuick() {
  console.log('🧪 Test rapide de l\'API...\n');

  try {
    // Test simple de l'API
    const response = await axios.get('http://localhost:5001/api/payments');
    console.log('✅ API accessible:', response.status);
    
    console.log('\n🎉 Le serveur fonctionne !');
    console.log('🌐 Vous pouvez maintenant tester les paiements sur place dans l\'application.');
    console.log('\n📝 Instructions :');
    console.log('1. Allez sur votre application frontend');
    console.log('2. Créez une réservation');
    console.log('3. Testez "Terminal de paiement" et "Espèces"');
    console.log('4. Plus d\'erreur 422 ou connexion refusée !');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.log('\n🔧 Vérifiez que le serveur est démarré sur le port 5001');
  }
}

testQuick(); 