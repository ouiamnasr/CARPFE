@echo off
echo 🗑️ Suppression BMW Q7 incorrecte

echo.
echo ===============================================
echo 🎯 PROBLÈME IDENTIFIÉ
echo ===============================================
echo.
echo Vous avez 2 BMW Q7 dans votre base:
echo.
echo ❌ BMW Q7 INCORRECTE (à supprimer):
echo    • ID: 688040cd0d69dc2947aed99a
echo    • Prix: 3€/jour
echo    • Année: 2023
echo    • Immatriculation: BMW-2023-M3
echo    • Description: "hhggygggggg"
echo.
echo ✅ BMW Q7 CORRECTE (à garder):
echo    • ID: 68803bea3aedfec304f35db3
echo    • Prix: 2222€/jour
echo    • Année: 2022
echo    • Immatriculation: TOY-aaaa-CAM
echo    • Description: "jsjsjsjsjjwuuw yywgy"
echo.

echo ===============================================
echo ⚠️ CONFIRMATION REQUISE
echo ===============================================
echo.
echo Ce script va SUPPRIMER définitivement la BMW Q7 incorrecte
echo (celle avec le prix de 3€).
echo.
echo Voulez-vous continuer? (O/N)
set /p confirm="Réponse: "
if /i not "%confirm%"=="O" (
    echo ❌ Suppression annulée par l'utilisateur.
    pause
    exit /b
)

echo.
echo ===============================================
echo 🗑️ SUPPRESSION EN COURS
echo ===============================================
echo.

node -e "
const mongoose = require('mongoose');

async function supprimerBMWIncorrecte() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./server/src/models/car.model.js');
    
    // ID de la BMW Q7 incorrecte (celle avec prix 3€)
    const idIncorrecte = '688040cd0d69dc2947aed99a';
    
    console.log('🔍 Vérification de la BMW Q7 à supprimer...');
    const carToDelete = await Car.findById(idIncorrecte);
    
    if (carToDelete) {
      console.log('❌ BMW Q7 incorrecte trouvée:');
      console.log(\`   Marque: \${carToDelete.marque} \${carToDelete.modele}\`);
      console.log(\`   Prix: \${carToDelete.prixParJour}€/jour\`);
      console.log(\`   Année: \${carToDelete.annee}\`);
      console.log(\`   Immatriculation: \${carToDelete.immatriculation}\`);
      console.log(\`   Description: \${carToDelete.description.substring(0, 20)}...\`);
      console.log('');
      
      // Supprimer la voiture incorrecte
      await Car.findByIdAndDelete(idIncorrecte);
      console.log('🗑️ BMW Q7 incorrecte SUPPRIMÉE avec succès !');
      
    } else {
      console.log('ℹ️ BMW Q7 incorrecte déjà supprimée ou introuvable');
    }
    
    console.log('');
    console.log('🔍 Vérification de la BMW Q7 correcte...');
    const idCorrecte = '68803bea3aedfec304f35db3';
    const carCorrect = await Car.findById(idCorrecte);
    
    if (carCorrect) {
      console.log('✅ BMW Q7 correcte toujours présente:');
      console.log(\`   Marque: \${carCorrect.marque} \${carCorrect.modele}\`);
      console.log(\`   Prix: \${carCorrect.prixParJour}€/jour\`);
      console.log(\`   Année: \${carCorrect.annee}\`);
      console.log(\`   Immatriculation: \${carCorrect.immatriculation}\`);
      console.log(\`   Statut: \${carCorrect.statut}\`);
    } else {
      console.log('❌ ATTENTION: BMW Q7 correcte non trouvée !');
    }
    
    console.log('');
    console.log('📊 Vérification finale - Nombre total de BMW Q7:');
    const totalBMWQ7 = await Car.find({ 
      marque: { \$regex: /BMW/i }, 
      modele: { \$regex: /Q7/i } 
    });
    
    console.log(\`Total BMW Q7 restantes: \${totalBMWQ7.length}\`);
    if (totalBMWQ7.length === 1) {
      console.log('✅ Parfait ! Il ne reste qu\'une seule BMW Q7 (la bonne)');
    } else if (totalBMWQ7.length === 0) {
      console.log('❌ PROBLÈME: Aucune BMW Q7 restante !');
    } else {
      console.log('⚠️ Il reste encore plusieurs BMW Q7');
    }
    
    await mongoose.disconnect();
    console.log('');
    console.log('🎉 Suppression terminée !');
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

supprimerBMWIncorrecte();
"

echo.
echo ===============================================
echo 🔄 RAFRAÎCHISSEMENT FRONTEND
echo ===============================================
echo.

echo Redémarrage du frontend pour appliquer les changements...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

cd client
start "Frontend Clean" cmd /k "npm run dev"

echo Attente du redémarrage...
timeout /t 8 /nobreak > nul

echo.
echo ===============================================
echo ✅ VÉRIFICATION FINALE
echo ===============================================
echo.

echo Ouverture de l'interface admin pour vérifier...
start chrome.exe --new-window http://localhost:5173/admin

echo.
echo 📋 À VÉRIFIER MAINTENANT:
echo.
echo 1. Connectez-vous en tant qu'admin
echo 2. Allez dans "Gestion des voitures"
echo 3. Appuyez sur Ctrl+F5 (vider cache)
echo 4. Cherchez "BMW Q7"
echo.
echo ✅ RÉSULTAT ATTENDU:
echo • Une SEULE BMW Q7 visible
echo • Prix: 2222€/jour
echo • Année: 2022
echo • Statut: disponible
echo • Immatriculation: TOY-aaaa-CAM
echo.
echo ❌ Si vous voyez encore 2 BMW Q7 ou la mauvaise:
echo • Appuyez sur F12 > Application > Storage > Clear Site Data
echo • Rechargez la page
echo.

pause 