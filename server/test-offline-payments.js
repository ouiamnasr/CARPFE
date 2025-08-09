const axios = require('axios');

async function testOfflinePayments() {
  console.log('🧪 Test spécifique des paiements sur place...\n');

  try {
    // Test 1: TPE
    console.log('1️⃣ Test paiement TPE...');
    const tpeData = {
      amount: 150,
      method: 'tpe',
      metadata: {
        test: true,
        timestamp: new Date().toISOString(),
        selectedMethod: 'tpe',
        status: 'pending_offline'
      }
    };

    const tpeResponse = await axios.post('http://localhost:5001/api/payments/process/test', tpeData);
    console.log('✅ TPE - Status:', tpeResponse.status);
    console.log('✅ TPE - Data:', tpeResponse.data);

    // Test 2: Espèces
    console.log('\n2️⃣ Test paiement Espèces...');
    const cashData = {
      amount: 150,
      method: 'especes',
      metadata: {
        test: true,
        timestamp: new Date().toISOString(),
        selectedMethod: 'cash',
        status: 'pending_offline'
      }
    };

    const cashResponse = await axios.post('http://localhost:5001/api/payments/process/test', cashData);
    console.log('✅ Espèces - Status:', cashResponse.status);
    console.log('✅ Espèces - Data:', cashResponse.data);

    console.log('\n🎉 Tests des paiements sur place réussis !');
    console.log('📝 Le backend fonctionne correctement.');
    console.log('🌐 Vous pouvez maintenant tester dans l\'application frontend.');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    console.log('\n🔧 Vérifiez que :');
    console.log('   - Le serveur est démarré sur le port 5001');
    console.log('   - MongoDB est connecté');
    console.log('   - Les routes de paiement sont accessibles');
    console.log('   - Les méthodes tpe et especes sont validées');
  }
}

testOfflinePayments(); 