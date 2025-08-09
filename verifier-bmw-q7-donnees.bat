@echo off
echo 🔍 Vérification des données BMW Q7

echo.
echo ===============================================
echo 🚨 PROBLÈME DÉTECTÉ
echo ===============================================
echo.
echo BMW Q7 visible côté admin, MAIS avec des données incorrectes:
echo.
echo ❌ Prix affiché: 3 €/jour (au lieu de 2222 €/jour)
echo ❌ Année affichée: 2023 (au lieu de 2022)
echo ❌ Statut affiché: réservé (au lieu de disponible)
echo ❌ Description: "hhggygggggg..." (au lieu de "jsjsjsjsjjwuuw yywgy")
echo.

echo ===============================================
echo 🔍 VÉRIFICATION BASE DE DONNÉES
echo ===============================================
echo.

echo Recherche de TOUTES les BMW Q7 dans la base...
echo.

node -e "
const mongoose = require('mongoose');

async function verifierBMWQ7() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./server/src/models/car.model.js');
    
    console.log('');
    console.log('🔍 Recherche de toutes les BMW Q7...');
    const bmwQ7s = await Car.find({ 
      marque: { \$regex: /BMW/i }, 
      modele: { \$regex: /Q7/i } 
    });
    
    console.log(\`📊 Nombre de BMW Q7 trouvées: \${bmwQ7s.length}\`);
    console.log('');
    
    bmwQ7s.forEach((car, index) => {
      console.log(\`--- BMW Q7 #\${index + 1} ---\`);
      console.log(\`ID: \${car._id}\`);
      console.log(\`Marque: \${car.marque}\`);
      console.log(\`Modèle: \${car.modele}\`);
      console.log(\`Année: \${car.annee}\`);
      console.log(\`Prix/jour: \${car.prixParJour} €\`);
      console.log(\`Statut: \${car.statut}\`);
      console.log(\`Disponible: \${car.disponible}\`);
      console.log(\`Immatriculation: \${car.immatriculation}\`);
      console.log(\`Description: \${car.description}\`);
      console.log(\`Couleur: \${car.couleur}\`);
      console.log(\`Kilométrage: \${car.kilometrage}\`);
      console.log(\`Créée le: \${car.createdAt}\`);
      console.log(\`Modifiée le: \${car.updatedAt}\`);
      console.log('');
    });
    
    // Rechercher spécifiquement celle avec l'ID mentionné par l'utilisateur
    console.log('🎯 Recherche de la BMW Q7 spécifique (ID: 68803bea3aedfec304f35db3)...');
    try {
      const specificBMW = await Car.findById('68803bea3aedfec304f35db3');
      if (specificBMW) {
        console.log('✅ BMW Q7 spécifique trouvée:');
        console.log(\`Prix réel: \${specificBMW.prixParJour} €/jour\`);
        console.log(\`Année réelle: \${specificBMW.annee}\`);
        console.log(\`Statut réel: \${specificBMW.statut}\`);
        console.log(\`Disponible réelle: \${specificBMW.disponible}\`);
        console.log(\`Description réelle: \${specificBMW.description}\`);
      } else {
        console.log('❌ BMW Q7 spécifique non trouvée avec cet ID');
      }
    } catch (idError) {
      console.log('❌ Erreur lors de la recherche par ID:', idError.message);
    }
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

verifierBMWQ7();
"

echo.
echo ===============================================
echo 🔧 SOLUTIONS POSSIBLES
echo ===============================================
echo.
echo Si les données sont incorrectes dans la base:
echo.
echo 1. CORRIGER LES DONNÉES:
echo    • Modifier le prix de 3€ vers 2222€
echo    • Modifier l'année de 2023 vers 2022  
echo    • Modifier le statut de 'réservé' vers 'disponible'
echo    • Corriger la description
echo.
echo 2. SUPPRIMER ET RECRÉER:
echo    • Supprimer la BMW Q7 incorrecte
echo    • Recréer avec les bonnes données
echo.
echo 3. CACHE FRONTEND:
echo    • Le frontend affiche peut-être des données en cache
echo    • Rafraîchir le cache frontend
echo.

pause 