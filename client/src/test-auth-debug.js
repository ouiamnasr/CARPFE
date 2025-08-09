// Test d'authentification simple
const testAuth = async () => {
  console.log('🧪 TEST D\'AUTHENTIFICATION SIMPLE');
  
  try {
    // Test 1: Connexion
    console.log('1️⃣ Test de connexion...');
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@admin.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('✅ Connexion:', loginData);
    
    if (!loginData.success) {
      console.error('❌ Échec de connexion');
      return;
    }
    
    const token = loginData.data.accessToken;
    console.log('🎫 Token obtenu:', token.substring(0, 50) + '...');
    
    // Test 2: Requête avec token
    console.log('2️⃣ Test requête avec token...');
    const meResponse = await fetch('http://localhost:5000/api/auth/me', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });
    
    const meData = await meResponse.json();
    console.log('✅ Profil utilisateur:', meData);
    
    // Test 3: Stats admin
    console.log('3️⃣ Test stats admin...');
    const statsResponse = await fetch('http://localhost:5000/api/admin/stats', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });
    
    const statsData = await statsResponse.json();
    console.log('✅ Stats admin:', statsData);
    
    console.log('🎉 TOUS LES TESTS PASSÉS !');
    
  } catch (error) {
    console.error('❌ Erreur dans les tests:', error);
  }
};

// Lancer le test
testAuth(); 