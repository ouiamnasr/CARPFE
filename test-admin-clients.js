const axios = require('axios');

async function testAdminClients() {
  try {
    console.log('🧪 Test de l\'API Admin Clients');
    console.log('================================');

    // 1. Connexion admin
    console.log('\n1️⃣ Connexion admin...');
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'admin@nascar.com',
      password: 'admin123'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Connexion admin réussie');

    // 2. Test de l'API getAllUsers
    console.log('\n2️⃣ Test de l\'API /api/users/admin/all...');
    const usersResponse = await axios.get('http://localhost:5001/api/users/admin/all', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ API getAllUsers fonctionne');
    console.log(`📊 Nombre d'utilisateurs: ${usersResponse.data.data.length}`);

    // Afficher les détails des utilisateurs
    usersResponse.data.data.forEach((user, index) => {
      console.log(`\n👤 Utilisateur ${index + 1}:`);
      console.log(`   Nom: ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rôle: ${user.role}`);
      console.log(`   Vérifié: ${user.isVerified ? '✅' : '❌'}`);
      console.log(`   Documents: ${user.documents ? user.documents.length : 0}`);
      console.log(`   Réservations: ${user.reservations ? user.reservations.length : 0}`);
    });

    console.log('\n🎉 Test réussi! L\'API admin clients fonctionne correctement.');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    
    if (error.response?.status === 500) {
      console.log('\n🔧 Détails de l\'erreur 500:');
      console.log('Status:', error.response.status);
      console.log('Message:', error.response.data?.message);
      console.log('Stack:', error.response.data?.stack);
    }
  }
}

testAdminClients(); 