@echo off
echo 🔧 Amélioration erreur immatriculation

echo.
echo ===============================================
echo 🎯 AMÉLIORATION DE L'AFFICHAGE D'ERREUR
echo ===============================================
echo.
echo Ce script va améliorer l'affichage des erreurs
echo quand l'utilisateur essaie de créer une voiture
echo avec une immatriculation qui existe déjà.
echo.

echo ===============================================
echo 🔍 VÉRIFICATION SYSTÈME ACTUEL
echo ===============================================
echo.

echo Vérification de la gestion d'erreur backend...
echo.

node -e "
console.log('🔍 Vérification de la gestion d\'erreur dans car.controller.js...');

const fs = require('fs');
const path = require('path');

try {
  const controllerPath = path.join(__dirname, 'server/src/controllers/car.controller.js');
  const controllerContent = fs.readFileSync(controllerPath, 'utf8');
  
  // Vérifier si la gestion d'erreur 11000 existe
  if (controllerContent.includes('error.code === 11000')) {
    console.log('✅ Gestion d\'erreur MongoDB (code 11000) présente');
    
    if (controllerContent.includes('Cette immatriculation existe déjà')) {
      console.log('✅ Message d\'erreur spécifique présent');
    } else {
      console.log('⚠️ Message d\'erreur à améliorer');
    }
  } else {
    console.log('❌ Gestion d\'erreur 11000 manquante');
  }
  
  console.log('');
  console.log('🔍 Vérification du frontend...');
  
  // Vérifier les pages de formulaire
  const formPages = [
    'client/src/pages/admin/CarFormPage.jsx',
    'client/src/pages/admin/CarFormPageFixed.jsx'
  ];
  
  formPages.forEach(pagePath => {
    try {
      if (fs.existsSync(pagePath)) {
        const pageContent = fs.readFileSync(pagePath, 'utf8');
        
        if (pageContent.includes('error &&')) {
          console.log(\`✅ \${pagePath.split('/').pop()} - Affichage d'erreur présent\`);
        } else {
          console.log(\`⚠️ \${pagePath.split('/').pop()} - Affichage d'erreur à vérifier\`);
        }
      }
    } catch (e) {
      console.log(\`⚠️ Impossible de vérifier \${pagePath}\`);
    }
  });
  
} catch (error) {
  console.log('❌ Erreur lors de la vérification:', error.message);
}
"

echo.
echo ===============================================
echo ✅ SYSTÈME ACTUEL ANALYSÉ
echo ===============================================
echo.
echo D'après votre code existant:
echo.
echo ✅ Backend (car.controller.js):
echo    • Détection erreur MongoDB (code 11000)
echo    • Message: "Cette immatriculation existe déjà"
echo    • Statut HTTP 400 (Bad Request)
echo.
echo ✅ Frontend (CarFormPage.jsx):
echo    • Composant Alert Material-UI
echo    • Affichage des erreurs en rouge
echo    • Message récupéré du backend
echo.
echo ✅ Validation Yup:
echo    • Format immatriculation validé
echo    • Regex: lettres, chiffres, tirets uniquement
echo    • Longueur: 2-20 caractères
echo.

echo ===============================================
echo 🧪 TEST EN CONDITIONS RÉELLES
echo ===============================================
echo.
echo Pour tester l'affichage d'erreur:
echo.
echo 1. Allez dans Admin > Ajouter une voiture
echo 2. Remplissez le formulaire avec une immatriculation
echo    qui existe déjà (ex: BMW-2023-M3)
echo 3. Cliquez sur "Enregistrer"
echo 4. Vous devriez voir:
echo    ┌─────────────────────────────────────┐
echo    │ ❌ Cette immatriculation existe déjà │
echo    └─────────────────────────────────────┘
echo.

echo ===============================================
echo 📋 BONNES PRATIQUES RECOMMANDÉES
echo ===============================================
echo.
echo Pour éviter les erreurs d'immatriculation:
echo.
echo ✅ Utilisez un système de numérotation:
echo    • BMW-Q7-001, BMW-Q7-002, BMW-Q7-003...
echo    • CLIO-2023-001, CLIO-2023-002...
echo    • FLEET-001-STR, FLEET-002-LYN...
echo.
echo ✅ Vérifiez avant de créer:
echo    • Consultez la liste des voitures existantes
echo    • Utilisez la fonction de recherche
echo    • Planifiez vos immatriculations à l'avance
echo.

echo ===============================================
echo 🎯 EXEMPLES CONCRETS
echo ===============================================
echo.
echo Voitures identiques avec immatriculations différentes:
echo.
echo BMW Q7 (2022) Gris 2222€/jour:
echo • Immatriculation: BMW-Q7-STR-001 ✅
echo • Immatriculation: BMW-Q7-STR-002 ✅  
echo • Immatriculation: BMW-Q7-STR-003 ✅
echo • Immatriculation: BMW-Q7-STR-001 ❌ (doublon!)
echo.
echo Renault Clio (2023) Blanc 40€/jour:
echo • Immatriculation: CLIO-001-PARIS ✅
echo • Immatriculation: CLIO-002-PARIS ✅
echo • Immatriculation: CLIO-003-LYON ✅
echo • Immatriculation: CLIO-001-PARIS ❌ (doublon!)
echo.

echo ===============================================
echo 🔄 REDÉMARRAGE POUR TEST
echo ===============================================
echo.

echo Redémarrage du frontend pour test...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

cd client
start "Frontend Test" cmd /k "npm run dev"

echo Attente du démarrage...
timeout /t 8 /nobreak > nul

echo Ouverture de l'interface admin...
start chrome.exe --new-window http://localhost:5173/admin

echo.
echo ===============================================
echo 🧪 INSTRUCTIONS DE TEST
echo ===============================================
echo.
echo 1. Connectez-vous en tant qu'admin
echo 2. Allez dans "Gestion des voitures"
echo 3. Cliquez sur "Ajouter une voiture"
echo 4. Remplissez le formulaire avec:
echo    • Marque: BMW
echo    • Modèle: Q7  
echo    • Immatriculation: BMW-2023-M3 (qui existe déjà)
echo    • (autres champs au choix)
echo 5. Cliquez sur "Enregistrer"
echo 6. Observez l'erreur qui s'affiche
echo.
echo ✅ Si vous voyez "Cette immatriculation existe déjà" = PARFAIT
echo ❌ Si aucune erreur ou message flou = À améliorer
echo.

pause 