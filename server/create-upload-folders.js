const fs = require('fs');
const path = require('path');

// Créer les dossiers nécessaires pour les uploads
const createUploadFolders = () => {
  const folders = [
    'uploads',
    'uploads/contracts',
    'uploads/documents',
    'uploads/invoices',
    'uploads/temp'
  ];

  folders.forEach(folder => {
    const folderPath = path.join(__dirname, folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      console.log(`✅ Dossier créé: ${folderPath}`);
    } else {
      console.log(`📁 Dossier existe déjà: ${folderPath}`);
    }
  });

  console.log('\n🎉 Tous les dossiers d\'upload sont prêts !');
};

createUploadFolders(); 