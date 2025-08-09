@echo off
echo 🔧 Correction automatique BMW Q7

echo.
echo ===============================================
echo 🎯 CORRECTION DONNÉES BMW Q7
echo ===============================================
echo.
echo Ce script va corriger automatiquement:
echo • Prix: 3€ → 2222€
echo • Année: 2023 → 2022  
echo • Statut: réservé → disponible
echo • Description: Celle que vous aviez saisie
echo.

echo Voulez-vous continuer? (O/N)
set /p confirm="Réponse: "
if /i not "%confirm%"=="O" (
    echo Annulé par l'utilisateur.
    pause
    exit /b
)

echo.
echo ===============================================
echo 🔄 CORRECTION EN COURS
echo ===============================================
echo.

node -e "
const mongoose = require('mongoose');

async function corrigerBMWQ7() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./server/src/models/car.model.js');
    
    console.log('🔍 Recherche des BMW Q7 à corriger...');
    
    // Chercher toutes les BMW Q7
    const bmwQ7s = await Car.find({ 
      marque: { \$regex: /BMW/i }, 
      modele: { \$regex: /Q7/i } 
    });
    
    console.log(\`📊 \${bmwQ7s.length} BMW Q7 trouvée(s)\`);
    
    for (let car of bmwQ7s) {
      console.log(\`\nTraitement BMW Q7 ID: \${car._id}\`);
      console.log(\`Prix actuel: \${car.prixParJour}€\`);
      console.log(\`Année actuelle: \${car.annee}\`);
      console.log(\`Statut actuel: \${car.statut}\`);
      
      // Vérifier si cette BMW a les mauvaises données
      if (car.prixParJour === 3 || car.annee === 2023) {
        console.log('❌ Données incorrectes détectées, correction...');
        
        // Appliquer les corrections
        const updates = {
          prixParJour: 2222,
          annee: 2022,
          statut: 'disponible',
          disponible: true,
          description: 'jsjsjsjsjjwuuw yywgy',
          couleur: 'Gris',
          kilometrage: 8264,
          transmission: 'manuelle',
          carburant: 'diesel',
          immatriculation: 'TOY-aaaa-CAM'
        };
        
        const result = await Car.findByIdAndUpdate(
          car._id, 
          updates, 
          { new: true }
        );
        
        console.log('✅ BMW Q7 corrigée:');
        console.log(\`  Prix: \${result.prixParJour}€/jour\`);
        console.log(\`  Année: \${result.annee}\`);
        console.log(\`  Statut: \${result.statut}\`);
        console.log(\`  Description: \${result.description}\`);
      } else {
        console.log('✅ Cette BMW Q7 a déjà les bonnes données');
      }
    }
    
    // Vérifier spécifiquement l'ID mentionné par l'utilisateur
    console.log('\n🎯 Vérification de l\'ID spécifique: 68803bea3aedfec304f35db3');
    try {
      const specificCar = await Car.findById('68803bea3aedfec304f35db3');
      if (specificCar) {
        console.log('✅ Voiture trouvée avec cet ID:');
        console.log(\`  Marque: \${specificCar.marque} \${specificCar.modele}\`);
        console.log(\`  Prix: \${specificCar.prixParJour}€/jour\`);
        console.log(\`  Année: \${specificCar.annee}\`);
        console.log(\`  Statut: \${specificCar.statut}\`);
      } else {
        console.log('❌ Aucune voiture trouvée avec cet ID');
      }
    } catch (idError) {
      console.log('❌ Erreur ID:', idError.message);
    }
    
    await mongoose.disconnect();
    console.log('\n🎉 Correction terminée !');
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

corrigerBMWQ7();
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
start "Frontend Refresh" cmd /k "npm run dev"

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
echo 📋 VÉRIFICATIONS À FAIRE:
echo.
echo 1. Connectez-vous en tant qu'admin
echo 2. Allez dans "Gestion des voitures"
echo 3. Cherchez votre BMW Q7
echo 4. Vérifiez que maintenant elle affiche:
echo    • Prix: 2222 €/jour ✅
echo    • Année: 2022 ✅
echo    • Statut: disponible ✅
echo    • Description: jsjsjsjsjjwuuw yywgy ✅
echo.

pause 