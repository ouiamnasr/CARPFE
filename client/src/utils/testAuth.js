// Utilitaire de test pour l'authentification
const testAuth = async () => {
  console.log('🔍 Test d\'authentification...');
  
  // Nettoyer les anciens tokens
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  
  try {
    const response = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@admin.com',
        password: 'admin123'
      })
    });
    
    const data = await response.json();
    console.log('📤 Réponse du serveur:', data);
    
    if (data.success) {
      console.log('✅ Login réussi !');
      console.log('🎫 Access Token:', data.data.accessToken?.substring(0, 50) + '...');
      console.log('🔄 Refresh Token:', data.data.refreshToken?.substring(0, 50) + '...');
      
      // Stocker les tokens
      sessionStorage.setItem('accessToken', data.data.accessToken);
      sessionStorage.setItem('refreshToken', data.data.refreshToken);
      
      return data.data;
    } else {
      console.error('❌ Login échoué:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur de test:', error);
    return null;
  }
};

// Test du refresh token
const testRefreshToken = async () => {
  console.log('🔄 Test du refresh token...');
  
  const refreshToken = sessionStorage.getItem('refreshToken');
  if (!refreshToken) {
    console.error('❌ Pas de refresh token disponible');
    return null;
  }
  
  try {
    const response = await fetch('http://localhost:5001/api/auth/refresh-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshToken: refreshToken
      })
    });
    
    const data = await response.json();
    console.log('📤 Réponse refresh:', data);
    
    if (data.success) {
      console.log('✅ Refresh réussi !');
      sessionStorage.setItem('accessToken', data.data.accessToken);
      sessionStorage.setItem('refreshToken', data.data.refreshToken);
      return data.data;
    } else {
      console.error('❌ Refresh échoué:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur refresh:', error);
    return null;
  }
};

// Test d'une requête authentifiée
const testAuthenticatedRequest = async () => {
  console.log('🔒 Test requête authentifiée...');
  
  const accessToken = sessionStorage.getItem('accessToken');
  if (!accessToken) {
    console.error('❌ Pas d\'access token disponible');
    return null;
  }
  
  try {
    const response = await fetch('http://localhost:5001/api/auth/me', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    });
    
    const data = await response.json();
    console.log('📤 Réponse /me:', data);
    
    if (response.status === 200) {
      console.log('✅ Requête authentifiée réussie !');
      return data;
    } else {
      console.error('❌ Requête authentifiée échouée:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur requête authentifiée:', error);
    return null;
  }
};

// Export des fonctions de test
export { testAuth, testRefreshToken, testAuthenticatedRequest };

// Pour tester dans la console du navigateur
window.testAuth = testAuth;
window.testRefreshToken = testRefreshToken;
window.testAuthenticatedRequest = testAuthenticatedRequest; 