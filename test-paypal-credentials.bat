@echo off
echo 🧪 Test des Credentials PayPal

echo.
echo ===============================================
echo 🔍 VÉRIFICATION DES CREDENTIALS PAYPAL
echo ===============================================

cd server

echo.
echo Configuration actuelle dans .env:
echo =====================================
echo.
findstr "PAYPAL" .env 2>nul || echo ❌ Aucune configuration PayPal trouvée
echo.

echo ===============================================
echo 🚀 TEST DE CONNEXION PAYPAL API
echo ===============================================
echo.

echo Test de l'API PayPal avec vos credentials...
echo.

node -e "
const fs = require('fs');
const axios = require('axios');
require('dotenv').config();

async function testPayPal() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const mode = process.env.PAYPAL_MODE || 'sandbox';
  
  console.log('🔧 Configuration détectée:');
  console.log('Client ID:', clientId ? clientId.substring(0, 20) + '...' : '❌ MANQUANT');
  console.log('Client Secret:', clientSecret ? '✅ PRÉSENT' : '❌ MANQUANT');
  console.log('Mode:', mode);
  console.log('');
  
  if (!clientId || !clientSecret) {
    console.log('❌ ERREUR: Credentials PayPal manquants !');
    console.log('');
    console.log('Exécutez: configurer-paypal-vrais-credentials.bat');
    return;
  }
  
  const baseURL = mode === 'sandbox' 
    ? 'https://api.sandbox.paypal.com' 
    : 'https://api.paypal.com';
    
  console.log('🌐 URL API:', baseURL);
  console.log('');
  
  try {
    console.log('🔐 Test d\'authentification...');
    
    const auth = Buffer.from(\`\${clientId}:\${clientSecret}\`).toString('base64');
    
    const response = await axios.post(\`\${baseURL}/v1/oauth2/token\`, 
      'grant_type=client_credentials', 
      {
        headers: {
          'Authorization': \`Basic \${auth}\`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );
    
    console.log('✅ SUCCÈS : Authentification PayPal réussie !');
    console.log('Token reçu:', response.data.access_token.substring(0, 30) + '...');
    console.log('');
    console.log('🎉 VOS CREDENTIALS PAYPAL SONT VALIDES !');
    console.log('');
    console.log('Résultat attendu:');
    console.log('• Vraie redirection vers PayPal.com');
    console.log('• Page de connexion PayPal officielle'); 
    console.log('• Transaction IDs réels PayPal');
    console.log('• Plus de paypal_fallback_xxxxx');
    
  } catch (error) {
    console.log('❌ ÉCHEC : Authentification PayPal échouée !');
    console.log('');
    console.log('Erreur:', error.response?.data || error.message);
    console.log('');
    
    if (error.response?.data?.error === 'invalid_client') {
      console.log('💡 SOLUTION:');
      console.log('1. Vos credentials sont invalides');
      console.log('2. Allez sur https://developer.paypal.com/');
      console.log('3. Créez une nouvelle App Sandbox');
      console.log('4. Copiez les VRAIS Client ID et Secret');
      console.log('5. Exécutez: configurer-paypal-vrais-credentials.bat');
    } else {
      console.log('Vérifiez votre connexion internet et réessayez.');
    }
  }
}

testPayPal().catch(console.error);
"

echo.
echo ===============================================
echo 📊 RÉSUMÉ DU TEST
echo ===============================================
echo.

echo Si le test est RÉUSSI ✅ :
echo • Vos credentials PayPal sont valides
echo • PayPal va rediriger vers la vraie page
echo • Plus de simulation automatique
echo.

echo Si le test ÉCHOUE ❌ :
echo • Credentials invalides ou manquants
echo • Exécutez: configurer-paypal-vrais-credentials.bat
echo • Consultez: GUIDE_PAYPAL_DEVELOPER.md
echo.

echo ===============================================
echo 🎯 PROCHAINES ÉTAPES
echo ===============================================
echo.

echo 1. Si test réussi: Redémarrez serveur et client
echo 2. Testez PayPal sur votre page de paiement
echo 3. Vérifiez la redirection vers PayPal.com
echo.

echo Scripts disponibles:
echo • configurer-paypal-vrais-credentials.bat (configuration)
echo • test-paypal-credentials.bat (ce script)
echo • activer-paypal-officiel.bat (redémarrage complet)
echo.

pause 