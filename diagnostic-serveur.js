const axios = require('axios');

async function diagnosticServeur() {
  console.log('🔍 [DIAGNOSTIC] Début du diagnostic du serveur...');
  
  try {
    // Test 1: Vérifier si le serveur répond
    console.log('📡 [DIAGNOSTIC] Test 1: Vérification de la connectivité...');
    const healthResponse = await axios.get('http://localhost:5001/api/health');
    console.log('✅ [DIAGNOSTIC] Serveur accessible:', healthResponse.status);
    
    // Test 2: Vérifier les conversations
    console.log('💬 [DIAGNOSTIC] Test 2: Vérification des conversations...');
    try {
      const conversationsResponse = await axios.get('http://localhost:5001/api/messages/conversations');
      console.log('✅ [DIAGNOSTIC] Conversations accessibles:', conversationsResponse.status);
    } catch (error) {
      console.log('❌ [DIAGNOSTIC] Erreur conversations:', error.response?.status, error.response?.data);
    }
    
    // Test 3: Vérifier les voitures
    console.log('🚗 [DIAGNOSTIC] Test 3: Vérification des voitures...');
    try {
      const carsResponse = await axios.get('http://localhost:5001/api/cars');
      console.log('✅ [DIAGNOSTIC] Voitures accessibles:', carsResponse.status);
      console.log('📊 [DIAGNOSTIC] Nombre de voitures:', carsResponse.data?.data?.length || 0);
    } catch (error) {
      console.log('❌ [DIAGNOSTIC] Erreur voitures:', error.response?.status, error.response?.data);
    }
    
  } catch (error) {
    console.log('❌ [DIAGNOSTIC] Erreur générale:', error.message);
  }
}

diagnosticServeur(); 