const mongoose = require('mongoose');

async function verifierBasesDonnees() {
  try {
    console.log('🔍 === VÉRIFICATION DES BASES DE DONNÉES MONGODB ===\n');
    
    // Connexion à MongoDB sans spécifier de base de données
    const client = await mongoose.connect('mongodb://localhost:27017');
    
    console.log('✅ Connexion à MongoDB réussie');
    
    // Lister toutes les bases de données
    const adminDb = client.connection.db.admin();
    const dbs = await adminDb.listDatabases();
    
    console.log(`📊 ${dbs.databases.length} bases de données trouvées:\n`);
    
    let carpfeBases = [];
    let nascarrentalBases = [];
    let autresBases = [];
    
    for (const db of dbs.databases) {
      if (db.name.toLowerCase().includes('carpfe')) {
        carpfeBases.push(db);
      } else if (db.name.toLowerCase().includes('nascarrental')) {
        nascarrentalBases.push(db);
      } else {
        autresBases.push(db);
      }
    }
    
    // Afficher les bases "carpfe"
    if (carpfeBases.length > 0) {
      console.log('🔴 BASES DE DONNÉES "CARPFE":');
      carpfeBases.forEach(db => {
        console.log(`   - ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
      });
      console.log('');
    }
    
    // Afficher les bases "nascarrental"
    if (nascarrentalBases.length > 0) {
      console.log('🟢 BASES DE DONNÉES "NASCARRENTAL":');
      nascarrentalBases.forEach(db => {
        console.log(`   - ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
      });
      console.log('');
    }
    
    // Afficher les autres bases
    if (autresBases.length > 0) {
      console.log('🔵 AUTRES BASES DE DONNÉES:');
      autresBases.forEach(db => {
        console.log(`   - ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
      });
      console.log('');
    }
    
    // Vérifier la configuration actuelle
    console.log('⚙️ CONFIGURATION ACTUELLE:');
    console.log(`   - MONGODB_URI: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe'}`);
    console.log('');
    
    // Recommandations
    console.log('💡 RECOMMANDATIONS:');
    if (carpfeBases.length > 0) {
      console.log('   ✅ Bases "carpfe" trouvées - vos données sont sauvegardées');
      console.log('   💡 Vous pouvez migrer ces données vers "nascarrental" si nécessaire');
    }
    
    if (carpfeBases.length > 0) {
      console.log('   ✅ Base "carpfe" trouvée - configuration actuelle correcte');
    } else {
      console.log('   ⚠️ Base "carpfe" non trouvée - sera créée au premier démarrage');
    }
    
    console.log('\n✅ Vérification terminée');
    
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Connexion fermée');
    process.exit(0);
  }
}

verifierBasesDonnees(); 