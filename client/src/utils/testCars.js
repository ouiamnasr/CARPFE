// Utilitaire de test pour diagnostiquer les problèmes de récupération des voitures

const testCarsAPI = async () => {
  console.log('🔍 Test de l\'API des voitures...');
  
  try {
    // Test 1: Appel direct sans authentification
    console.log('📞 Test 1: Appel direct /api/cars...');
    const response1 = await fetch('http://localhost:5001/api/cars', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    const data1 = await response1.json();
    console.log('📤 Réponse sans auth:', {
      status: response1.status,
      success: data1.success,
      dataLength: data1.data?.length || 0,
      data: data1.data?.slice(0, 2) // Afficher seulement les 2 premiers
    });
    
    // Test 2: Avec token d'authentification
    const accessToken = sessionStorage.getItem('accessToken');
    if (accessToken) {
      console.log('📞 Test 2: Appel avec token d\'auth...');
      const response2 = await fetch('http://localhost:5001/api/cars', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      const data2 = await response2.json();
      console.log('📤 Réponse avec auth:', {
        status: response2.status,
        success: data2.success,
        dataLength: data2.data?.length || 0,
        data: data2.data?.slice(0, 2)
      });
    } else {
      console.log('⚠️ Pas de token d\'accès disponible');
    }
    
    // Test 3: Vérifier le Redux store
    console.log('📞 Test 3: État Redux...');
    if (window.__REDUX_DEVTOOLS_EXTENSION__) {
      const state = window.store?.getState();
      if (state) {
        console.log('📤 État cars Redux:', {
          cars: state.cars?.cars?.length || 0,
          loading: state.cars?.loading,
          error: state.cars?.error
        });
      } else {
        console.log('⚠️ Store Redux non accessible');
      }
    }
    
    // Test 4: Vérifier les voitures directement en base
    console.log('📞 Test 4: Appel admin stats pour voir les voitures...');
    if (accessToken) {
      const response4 = await fetch('http://localhost:5001/api/admin/stats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (response4.ok) {
        const data4 = await response4.json();
        console.log('📤 Stats admin:', {
          availableCars: data4.data?.availableCars,
          recentCars: data4.data?.recentCars?.length || 0
        });
      } else {
        console.log('❌ Pas d\'accès admin ou erreur');
      }
    }
    
  } catch (error) {
    console.error('❌ Erreur dans testCarsAPI:', error);
  }
};

// Test des voitures avec différents rôles
const testUserVsAdminCars = async () => {
  console.log('🔍 Test utilisateur vs admin...');
  
  // Vérifier le rôle actuel
  const accessToken = sessionStorage.getItem('accessToken');
  if (!accessToken) {
    console.log('❌ Pas de token, connectez-vous d\'abord');
    return;
  }
  
  try {
    // Décoder le token pour voir le rôle
    const tokenParts = accessToken.split('.');
    if (tokenParts.length === 3) {
      const payload = JSON.parse(atob(tokenParts[1]));
      console.log('👤 Utilisateur actuel:', {
        userId: payload.userId,
        role: payload.role,
        exp: new Date(payload.exp * 1000).toISOString()
      });
    }
    
    // Test du endpoint /api/auth/me
    const meResponse = await fetch('http://localhost:5001/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    if (meResponse.ok) {
      const meData = await meResponse.json();
      console.log('👤 Données utilisateur:', meData.data);
    }
    
  } catch (error) {
    console.error('❌ Erreur test utilisateur:', error);
  }
};

// Test complet de diagnostic
const diagnosticComplet = async () => {
  console.log('🔍 === DIAGNOSTIC COMPLET DES VOITURES ===');
  
  await testCarsAPI();
  console.log('');
  await testUserVsAdminCars();
  
  // Recommandations
  console.log('');
  console.log('💡 RECOMMANDATIONS:');
  console.log('1. Vérifiez que le serveur répond sur http://localhost:5001');
  console.log('2. Connectez-vous avec un compte utilisateur');
  console.log('3. Vérifiez que les voitures existent en base');
  console.log('4. Testez avec un compte admin pour comparer');
};

// Export des fonctions
export { testCarsAPI, testUserVsAdminCars, diagnosticComplet };

// Rendre disponible dans la console
window.testCarsAPI = testCarsAPI;
window.testUserVsAdminCars = testUserVsAdminCars;
window.diagnosticComplet = diagnosticComplet; 