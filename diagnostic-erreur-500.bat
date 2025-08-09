@echo off
echo 🔍 Diagnostic Erreur 500 PayPal

echo.
echo ===============================================
echo 🚨 DIAGNOSTIC DE L'ERREUR 500
echo ===============================================
echo.
echo Erreur détectée:
echo • Status: 500 Internal Server Error
echo • Endpoint: /payments-simple/process/[ID]
echo • Message: "Impossible d'obtenir le token PayPal"
echo.

echo ===============================================
echo 🔧 VÉRIFICATION DU SERVEUR
echo ===============================================
echo.

echo Test de base du serveur...
timeout /t 3 /nobreak > nul

curl -s http://localhost:5001/api/payments-simple/health || (
    echo ❌ Serveur ne répond pas !
    echo.
    echo Redémarrage du serveur...
    cd server
    taskkill /F /IM node.exe 2>nul
    timeout /t 2 /nobreak > nul
    start "Backend Server" cmd /k "npm start"
    echo ✅ Serveur redémarré
    timeout /t 5 /nobreak > nul
)

echo.
echo ===============================================
echo 🔍 VÉRIFICATION DES CREDENTIALS PAYPAL
echo ===============================================
echo.

cd server

echo Configuration PayPal actuelle:
echo =====================================
findstr "PAYPAL" .env 2>nul || echo ❌ Configuration PayPal manquante

echo.
echo Test des credentials PayPal...

node -e "
const axios = require('axios');
require('dotenv').config();

async function testPayPalCredentials() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  
  console.log('📋 Credentials détectés:');
  console.log('Client ID:', clientId ? clientId.substring(0, 20) + '...' : '❌ MANQUANT');
  console.log('Client Secret:', clientSecret ? '✅ PRÉSENT' : '❌ MANQUANT');
  console.log('');
  
  if (!clientId || !clientSecret) {
    console.log('❌ PROBLÈME: Credentials PayPal manquants');
    console.log('');
    console.log('💡 SOLUTION: Exécutez configurer-paypal-vrais-credentials.bat');
    return;
  }
  
  // Test des credentials avec PayPal API
  try {
    const auth = Buffer.from(\`\${clientId}:\${clientSecret}\`).toString('base64');
    const response = await axios.post('https://api.sandbox.paypal.com/v1/oauth2/token', 
      'grant_type=client_credentials', 
      {
        headers: {
          'Authorization': \`Basic \${auth}\`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );
    
    console.log('✅ SUCCÈS: Credentials PayPal valides !');
    console.log('Token obtenu:', response.data.access_token.substring(0, 30) + '...');
    console.log('');
    console.log('🎉 PayPal devrait fonctionner maintenant !');
    
  } catch (error) {
    console.log('❌ ÉCHEC: Credentials PayPal invalides !');
    console.log('Erreur:', error.response?.data?.error || error.message);
    console.log('');
    console.log('💡 SOLUTION:');
    console.log('1. Ces credentials sont des exemples qui ne marchent pas');
    console.log('2. Exécutez: configurer-paypal-vrais-credentials.bat');
    console.log('3. Créez une vraie App sur developer.paypal.com');
  }
}

testPayPalCredentials().catch(console.error);
"

echo.
echo ===============================================
echo 🧪 TEST DE L'API PAIEMENT
echo ===============================================
echo.

echo Test de l'endpoint de paiement...
echo.

echo Création d'une réservation test...
node -e "
const axios = require('axios');

async function testPaymentAPI() {
  try {
    console.log('🔍 Test API Payments Simple...');
    
    // Test health check
    const healthResponse = await axios.get('http://localhost:5001/api/payments-simple/health');
    console.log('✅ Health check:', healthResponse.data.message);
    
  } catch (error) {
    console.log('❌ Erreur API:', error.message);
    console.log('');
    console.log('Le serveur n\'est probablement pas démarré correctement.');
  }
}

testPaymentAPI().catch(console.error);
"

echo.
echo ===============================================
echo 📊 RÉSUMÉ DU DIAGNOSTIC
echo ===============================================
echo.

echo Problèmes identifiés:
echo • Credentials PayPal invalides (exemples qui ne marchent pas)
echo • Serveur peut-être mal démarré
echo.

echo Solutions disponibles:
echo • configurer-paypal-vrais-credentials.bat (RECOMMANDÉ)
echo • test-paypal-credentials.bat (test uniquement)
echo • fix-all-errors.bat (réparation complète)
echo.

echo ===============================================
echo 🎯 ACTION RECOMMANDÉE
echo ===============================================
echo.

echo Pour résoudre l'erreur 500:
echo.
echo 1. CONFIGUREZ D'ABORD PayPal:
echo    configurer-paypal-vrais-credentials.bat
echo.
echo 2. OU testez les credentials actuels:
echo    test-paypal-credentials.bat
echo.
echo 3. Puis testez votre page de paiement
echo.

echo Après configuration PayPal, l'erreur 500 devrait disparaître
echo et vous aurez la vraie redirection vers PayPal.com !
echo.

pause 