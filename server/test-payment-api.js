const axios = require('axios');

async function testPaymentAPI() {
  console.log('🧪 Test de l\'API de paiement...\n');

  try {
    // Test 1: TPE
    console.log('1️⃣ Test paiement TPE...');
    const tpeResponse = await axios.post('http://localhost:5001/api/payments/process/test', {
      amount: 150,
      method: 'tpe',
      metadata: {
        test: true,
        timestamp: new Date().toISOString()
      }
    });
    console.log('✅ TPE:', tpeResponse.data);

    // Test 2: Espèces
    console.log('\n2️⃣ Test paiement Espèces...');
    const cashResponse = await axios.post('http://localhost:5001/api/payments/process/test', {
      amount: 150,
      method: 'especes',
      metadata: {
        test: true,
        timestamp: new Date().toISOString()
      }
    });
    console.log('✅ Espèces:', cashResponse.data);

    console.log('\n🎉 Tous les tests réussis !');
    console.log('📝 Le serveur backend fonctionne correctement.');
    console.log('🌐 Vous pouvez maintenant tester les paiements sur place dans l\'application.');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    console.log('\n🔧 Vérifiez que :');
    console.log('   - Le serveur est démarré sur le port 5001');
    console.log('   - MongoDB est connecté');
    console.log('   - Les routes de paiement sont accessibles');
  }
}

testPaymentAPI(); 