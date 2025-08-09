@echo off
echo 🎉 Test PayPal Officiel - Vraie Redirection

echo.
echo ===============================================
echo ✅ PAYPAL OFFICIEL MAINTENANT ACTIVÉ !
echo ===============================================
echo.
echo Avant: Simulation PayPal (paypal_sim_xxxxx)
echo Maintenant: Vraie redirection PayPal.com
echo.

echo =======================================
echo 🔍 Vérification du serveur
echo =======================================
timeout /t 3 /nobreak > nul

echo Test de l'API...
curl -s http://localhost:5001/api/payments-simple/health
echo.
echo.

echo =======================================
echo 🧪 Instructions de test
echo =======================================
echo.
echo 1. Retournez sur votre page de paiement
echo 2. Cliquez sur la carte PayPal (bleue)
echo 3. Cliquez sur "Payer avec PayPal"
echo.
echo ✅ RÉSULTAT ATTENDU :
echo • Redirection vers PayPal.com
echo • Page de connexion PayPal officielle
echo • URL commence par: https://www.paypal.com/checkoutnow
echo.
echo ❌ SI ENCORE EN SIMULATION :
echo • Page reste sur localhost
echo • ID transaction: paypal_sim_xxxxx
echo • Pas de redirection PayPal
echo.

echo =======================================
echo 💳 Comptes de test PayPal Sandbox
echo =======================================
echo.
echo Email: sb-test@business.example.com
echo Password: password123
echo.
echo Ou utilisez vos propres identifiants PayPal
echo (mode sandbox - pas de vrais paiements)
echo.

echo =======================================
echo 🌐 URLs de test
echo =======================================
echo.
echo • Votre page: localhost:5173/payment/[ID]
echo • Après clic PayPal: https://www.paypal.com/checkoutnow...
echo • Retour: localhost:5173/payment-complete
echo.

echo =======================================
echo 🎯 TESTEZ MAINTENANT !
echo =======================================
echo.
echo 1. Ouvrez votre page de paiement
echo 2. Cliquez sur PayPal
echo 3. Vérifiez la redirection vers PayPal.com
echo.
echo Si ça marche: Page PayPal officielle ✅
echo Si ça marche pas: Encore simulation ❌
echo.

start http://localhost:5173

echo.
echo Naviguez vers votre page de paiement et testez PayPal !
echo.
pause 