const fs = require('fs');
const path = require('path');
const notificationService = require('../../services/notificationService');

// Générateur de contrat simple en HTML pour PDF
const generateRentalContract = (reservation, car, client) => {
  const contractNumber = `CAR-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  const contractDate = new Date().toLocaleDateString('fr-FR');
  
  // Calcul des dates
  const startDate = new Date(reservation.dateDebut).toLocaleDateString('fr-FR');
  const endDate = new Date(reservation.dateFin).toLocaleDateString('fr-FR');
  const duration = Math.ceil((new Date(reservation.dateFin) - new Date(reservation.dateDebut)) / (1000 * 60 * 60 * 24));

  // Mappe les champs client (fr/en) et fallback depuis reservation.clientInfo
  const ci = reservation.clientInfo || {};
  const firstName = ci.firstName || ci.prenom || client.firstName || client.prenom || '';
  const lastName = ci.lastName || ci.nom || client.lastName || client.nom || '';
  const email = ci.email || client.email || '';
  const phone = ci.phone || ci.telephone || client.phone || client.telephone || '';
  const address = ci.address || ci.adresse || client.address || client.adresse || '';
  const city = ci.city || ci.ville || client.city || client.ville || '';
  const postalCode = ci.postalCode || ci.codePostal || client.postalCode || client.codePostal || '';
  const country = ci.country || ci.pays || client.country || client.pays || '';
  const category = (car.categorieId && (car.categorieId.name || car.categorieId)) || car.categorie || (car.category && car.category.name) || 'Standard';
  const seats = car.seats || 5;

  const contractHTML = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Contrat de Location - ${contractNumber}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 3px solid #0066cc; padding-bottom: 20px; margin-bottom: 30px; }
        .contract-number { background-color: #f0f8ff; padding: 10px; border-left: 4px solid #0066cc; margin: 20px 0; }
        .section { margin: 25px 0; }
        .section-title { background-color: #0066cc; color: white; padding: 10px; margin: 20px 0 10px 0; font-weight: bold; }
        .info-box { border: 1px solid #ddd; padding: 15px; background-color: #f9f9f9; margin: 10px 0; }
        .car-details { background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 15px 0; }
        .price-summary { background-color: #d4edda; border: 1px solid #c3e6cb; padding: 15px; margin: 20px 0; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .signature-section { margin-top: 40px; display: flex; justify-content: space-between; }
        .signature-box { border: 1px solid #ddd; padding: 20px; text-align: center; width: 45%; min-height: 80px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>CONTRAT DE LOCATION DE VÉHICULE</h1>
        <p><strong>CarPFE - Location de Véhicules</strong></p>
    </div>

    <div class="contract-number">
        <strong>Numéro de contrat :</strong> ${contractNumber}<br>
        <strong>Date du contrat :</strong> ${contractDate}
    </div>

    <div class="section">
        <div class="section-title">1er CONDUCTEUR</div>
        <div class="info-box">
            <p><strong>${firstName} ${lastName}</strong><br>
            ${address}<br>
            ${city} ${postalCode}<br>
            Tél: ${phone} | Email: ${email}</p>
        </div>
    </div>

    ${reservation.clientInfo?.conducteurSecondaire ? `
    <div class="section">
        <div class="section-title">2ème CONDUCTEUR</div>
        <div class="info-box">
            <p><strong>${reservation.clientInfo.prenomConducteur2 || ''} ${reservation.clientInfo.nomConducteur2 || ''}</strong><br>
            Tél: ${reservation.clientInfo.telephoneConducteur2 || ''} | Email: ${reservation.clientInfo.emailConducteur2 || ''}<br>
            Permis: ${reservation.clientInfo.numeroPermis2 || ''}</p>
        </div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">VÉHICULE LOUÉ</div>
        <div class="car-details">
            <table>
                <tr><th>Marque</th><td>${car.marque || 'N/A'}</td><th>Modèle</th><td>${car.modele || 'N/A'}</td></tr>
                <tr><th>Année</th><td>${car.annee || 'N/A'}</td><th>Couleur</th><td>${car.couleur || 'N/A'}</td></tr>
                <tr><th>Catégorie</th><td>${category}</td><th>Transmission</th><td>${car.transmission || 'Manuelle'}</td></tr>
                <tr><th>Carburant</th><td>${car.carburant || 'Essence'}</td><th>Immatriculation</th><td>${car.immatriculation || 'N/A'}</td></tr>
                <tr><th>Kilométrage</th><td>${car.kilometrage ? car.kilometrage.toLocaleString() : 'N/A'} km</td><th>Sièges</th><td>${seats}</td></tr>
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title">PÉRIODE ET TARIF</div>
        <table>
            <tr><th>Du</th><td>${startDate}</td><th>Au</th><td>${endDate}</td></tr>
            <tr><th>Durée</th><td>${duration} jour(s)</td><th>Prix/jour</th><td>${car.prixParJour || 0}€</td></tr>
            <tr style="background-color: #d4edda;"><th><strong>TOTAL</strong></th><td colspan="3"><strong>${reservation.montantTotal || 0}€</strong></td></tr>
        </table>
    </div>

    <div class="section">
        <div class="section-title">CONDITIONS</div>
        <p>• Restitution du véhicule dans l'état de remise<br>
        • Respect du Code de la route<br>
        • Signalement immédiat des incidents<br>
        • Responsabilité civile et pénale du locataire</p>
    </div>

    <div class="signature-section">
        <div class="signature-box">
            <p><strong>Signature du Loueur</strong><br><br><br>Date: ${contractDate}</p>
        </div>
        <div class="signature-box">
            <p><strong>Signature du Locataire</strong><br><br><br>Date: ${contractDate}</p>
        </div>
    </div>
</body>
</html>`;

  return { contractHTML, contractNumber, contractDate };
};

const saveContract = (contractHTML, contractNumber) => {
  const contractsDir = path.join(__dirname, '../../uploads/contracts');
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }
  
  const fileName = `contract-${contractNumber}.html`;
  const filePath = path.join(contractsDir, fileName);
  fs.writeFileSync(filePath, contractHTML, 'utf8');
  
  return { fileName, filePath, downloadUrl: `/downloads/contracts/${fileName}` };
};

// Nouvelle fonction qui correspond à l'appel du contrôleur
const generateContract = async (contractData) => {
  const contractsDir = path.join(__dirname, '../../uploads/contracts');
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  const contractNumber = contractData.contractNumber;
  const contractDate = contractData.date.toLocaleDateString('fr-FR');
  
  // Calcul des dates
  const startDate = new Date(contractData.rental.startDate).toLocaleDateString('fr-FR');
  const endDate = new Date(contractData.rental.endDate).toLocaleDateString('fr-FR');
  const duration = Math.ceil((new Date(contractData.rental.endDate) - new Date(contractData.rental.startDate)) / (1000 * 60 * 60 * 24));

  const contractHTML = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Contrat de Location - ${contractNumber}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 3px solid #0066cc; padding-bottom: 20px; margin-bottom: 30px; }
        .contract-number { background-color: #f0f8ff; padding: 10px; border-left: 4px solid #0066cc; margin: 20px 0; }
        .section { margin: 25px 0; }
        .section-title { background-color: #0066cc; color: white; padding: 10px; margin: 20px 0 10px 0; font-weight: bold; }
        .info-box { border: 1px solid #ddd; padding: 15px; background-color: #f9f9f9; margin: 10px 0; }
        .car-details { background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 15px 0; }
        .price-summary { background-color: #d4edda; border: 1px solid #c3e6cb; padding: 15px; margin: 20px 0; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .signature-section { margin-top: 40px; display: flex; justify-content: space-between; }
        .signature-box { border: 1px solid #ddd; padding: 20px; text-align: center; width: 45%; min-height: 80px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>CONTRAT DE LOCATION DE VÉHICULE</h1>
        <p><strong>CarPFE - Location de Véhicules</strong></p>
    </div>

    <div class="contract-number">
        <strong>Numéro de contrat :</strong> ${contractNumber}<br>
        <strong>Date du contrat :</strong> ${contractDate}
    </div>

    <div class="section">
        <div class="section-title">1er CONDUCTEUR</div>
        <div class="info-box">
            <p><strong>${contractData.client.firstName || ''} ${contractData.client.lastName || ''}</strong><br>
            ${contractData.client.address || ''}<br>
            ${contractData.client.city || ''} ${contractData.client.postalCode || ''}<br>
            Tél: ${contractData.client.phone || ''} | Email: ${contractData.client.email || ''}</p>
        </div>
    </div>

    ${contractData.client.conducteurSecondaire ? `
    <div class="section">
        <div class="section-title">2ème CONDUCTEUR</div>
        <div class="info-box">
            <p><strong>${contractData.client.prenomConducteur2 || ''} ${contractData.client.nomConducteur2 || ''}</strong><br>
            Tél: ${contractData.client.telephoneConducteur2 || ''} | Email: ${contractData.client.emailConducteur2 || ''}<br>
            Permis: ${contractData.client.numeroPermis2 || ''}</p>
        </div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">VÉHICULE LOUÉ</div>
        <div class="car-details">
            <table>
                <tr><th>Marque</th><td>${contractData.vehicle.brand || 'N/A'}</td><th>Modèle</th><td>${contractData.vehicle.model || 'N/A'}</td></tr>
                <tr><th>Année</th><td>${contractData.vehicle.year || 'N/A'}</td><th>Couleur</th><td>${contractData.vehicle.color || 'N/A'}</td></tr>
                <tr><th>Catégorie</th><td>${contractData.vehicle.category || 'Standard'}</td><th>Transmission</th><td>${contractData.vehicle.transmission || 'Manuelle'}</td></tr>
                <tr><th>Carburant</th><td>${contractData.vehicle.fuelType || 'Essence'}</td><th>Immatriculation</th><td>${contractData.vehicle.licensePlate || 'N/A'}</td></tr>
                <tr><th>Kilométrage</th><td colspan="3">${(contractData.vehicle.mileage || 0).toLocaleString()} km</td></tr>
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title">PÉRIODE ET TARIF</div>
        <table>
            <tr><th>Du</th><td>${startDate}</td><th>Au</th><td>${endDate}</td></tr>
            <tr><th>Durée</th><td>${duration} jour(s)</td><th>Prix/jour</th><td>${contractData.rental.dailyRate || 0}€</td></tr>
            <tr style="background-color: #d4edda;"><th><strong>TOTAL</strong></th><td colspan="3"><strong>${contractData.rental.totalPrice || 0}€</strong></td></tr>
        </table>
    </div>

    <div class="section">
        <div class="section-title">CONDITIONS</div>
        <p>• Restitution du véhicule dans l'état de remise<br>
        • Respect du Code de la route<br>
        • Signalement immédiat des incidents<br>
        • Responsabilité civile et pénale du locataire</p>
    </div>

    <div class="signature-section">
        <div class="signature-box">
            <p><strong>Signature du Loueur</strong><br><br><br>Date: ${contractDate}</p>
        </div>
        <div class="signature-box">
            <p><strong>Signature du Locataire</strong><br><br><br>Date: ${contractDate}</p>
        </div>
    </div>
</body>
</html>`;

  const fileName = `contract-${contractNumber}.html`;
  const filePath = path.join(contractsDir, fileName);
  fs.writeFileSync(filePath, contractHTML, 'utf8');
  
  return {
    fileName,
    filePath,
    contractHTML,
    contractNumber,
    downloadUrl: `/downloads/contracts/${fileName}`
  };
};

// Génère le HTML du contrat pour prévisualisation (sans sauvegarde fichier)
const generateContractHtml = (contractData) => {
  const contractNumber = contractData.contractNumber;
  const contractDate = contractData.date.toLocaleDateString('fr-FR');
  
  // Calcul des dates
  const startDate = new Date(contractData.rental.startDate).toLocaleDateString('fr-FR');
  const endDate = new Date(contractData.rental.endDate).toLocaleDateString('fr-FR');
  const duration = contractData.rental.duration || Math.ceil((new Date(contractData.rental.endDate) - new Date(contractData.rental.startDate)) / (1000 * 60 * 60 * 24));

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Contrat de Location - ${contractNumber}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 3px solid #1976d2; padding-bottom: 20px; margin-bottom: 30px; }
        .contract-number { background-color: #e3f2fd; padding: 15px; border-left: 4px solid #1976d2; margin: 20px 0; border-radius: 4px; }
        .section { margin: 25px 0; }
        .section-title { background-color: #1976d2; color: white; padding: 12px; margin: 20px 0 10px 0; font-weight: bold; border-radius: 4px; }
        .info-box { border: 1px solid #ddd; padding: 20px; background-color: #f9f9f9; margin: 10px 0; border-radius: 4px; }
        .car-details { background-color: #fff3e0; border: 1px solid #ff9800; padding: 20px; margin: 15px 0; border-radius: 4px; border-left: 5px solid #ff9800; }
        .client-details { background-color: #f5f5f5; border: 1px solid #9e9e9e; padding: 20px; margin: 15px 0; border-radius: 4px; border-left: 5px solid #9e9e9e; }
        .price-summary { background-color: #e8f5e8; border: 1px solid #4caf50; padding: 20px; margin: 20px 0; border-radius: 4px; border-left: 5px solid #4caf50; }
        .documents-section { background-color: #fce4ec; border: 1px solid #e91e63; padding: 20px; margin: 15px 0; border-radius: 4px; border-left: 5px solid #e91e63; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .signature-section { margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr; gap: 30px; border-top: 2px solid #1976d2; padding-top: 30px; }
        .signature-box { border: 1px solid #ddd; padding: 30px; text-align: center; min-height: 100px; border-radius: 4px; background-color: #fafafa; }
        .conditions-list { padding-left: 20px; line-height: 1.8; }
        .total-highlight { background-color: #4caf50; color: white; font-weight: bold; font-size: 18px; }
        .emoji { font-size: 18px; margin-right: 8px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📋 CONTRAT DE LOCATION DE VÉHICULE</h1>
        <p><strong>CarPFE - Location de Véhicules Premium</strong></p>
        <p>123 Rue de la Location, 06000 Nice, France</p>
    </div>

    <div class="contract-number">
        <strong>📄 Numéro de contrat :</strong> ${contractNumber}<br>
        <strong>📅 Date du contrat :</strong> ${contractDate}<br>
        <strong>🆔 Réservation :</strong> ${contractData.reservation?.id || 'N/A'}
    </div>

    <div class="section">
        <div class="section-title">👤 1er CONDUCTEUR</div>
        <div class="client-details">
            <table>
                <tr><th>Nom complet</th><td><strong>${contractData.client.firstName || ''} ${contractData.client.lastName || ''}</strong></td></tr>
                <tr><th>Date de naissance</th><td>${contractData.client.dateOfBirth || 'Non fournie'}</td></tr>
                <tr><th>Lieu de naissance</th><td>${contractData.client.placeOfBirth || 'Non fourni'}</td></tr>
                <tr><th>Nationalité</th><td>${contractData.client.nationality || 'Française'}</td></tr>
                <tr><th>Email</th><td>${contractData.client.email || 'Non fourni'}</td></tr>
                <tr><th>Téléphone</th><td>${contractData.client.phone || 'Non fourni'}</td></tr>
                <tr><th>Adresse</th><td>${contractData.client.address || 'Non fournie'}</td></tr>
                <tr><th>Ville</th><td>${contractData.client.city || 'Non fournie'}</td></tr>
                <tr><th>Code postal</th><td>${contractData.client.postalCode || 'Non fourni'}</td></tr>
                <tr><th>Pays</th><td>${contractData.client.country || 'France'}</td></tr>
            </table>
        </div>
    </div>

    ${contractData.client.conducteurSecondaire ? `
    <div class="section">
        <div class="section-title">👥 2ème CONDUCTEUR</div>
        <div class="client-details">
            <table>
                <tr><th>Nom complet</th><td><strong>${contractData.client.prenomConducteur2 || ''} ${contractData.client.nomConducteur2 || ''}</strong></td></tr>
                <tr><th>Date de naissance</th><td>${contractData.client.dateNaissanceConducteur2 || 'Non fournie'}</td></tr>
                <tr><th>Email</th><td>${contractData.client.emailConducteur2 || 'Non fourni'}</td></tr>
                <tr><th>Téléphone</th><td>${contractData.client.telephoneConducteur2 || 'Non fourni'}</td></tr>
                <tr><th>Numéro de permis</th><td>${contractData.client.numeroPermis2 || 'Non fourni'}</td></tr>
                <tr><th>Date d'obtention du permis</th><td>${contractData.client.dateObtentionPermis2 || 'Non fournie'}</td></tr>
                <tr><th>Catégorie du permis</th><td>${contractData.client.categoriePermis2 || 'B'}</td></tr>
            </table>
        </div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">🚗 VÉHICULE LOUÉ</div>
        <div class="car-details">
            <table>
                <tr><th>Marque</th><td><strong>${contractData.vehicle.brand || 'N/A'}</strong></td><th>Modèle</th><td><strong>${contractData.vehicle.model || 'N/A'}</strong></td></tr>
                <tr><th>Année</th><td>${contractData.vehicle.year || 'N/A'}</td><th>Couleur</th><td>${contractData.vehicle.color || 'N/A'}</td></tr>
                <tr><th>Catégorie</th><td>${contractData.vehicle.category || 'Standard'}</td><th>Transmission</th><td>${contractData.vehicle.transmission || 'Manuelle'}</td></tr>
                <tr><th>Carburant</th><td>${contractData.vehicle.fuelType || 'Essence'}</td><th>Immatriculation</th><td><strong>${contractData.vehicle.licensePlate || 'N/A'}</strong></td></tr>
                <tr><th>Kilométrage</th><td colspan="3">${(contractData.vehicle.mileage || 0).toLocaleString()} km</td></tr>
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title">📋 DOCUMENTS D'IDENTITÉ ET PERMIS</div>
        <div class="documents-section">
            <table>
                <tr><th colspan="2"><strong>Document d'identité</strong></th></tr>
                <tr><th>Type</th><td>${contractData.client.identityDocument?.type || 'Non spécifié'}</td></tr>
                <tr><th>Numéro</th><td>${contractData.client.identityDocument?.number || 'Non fourni'}</td></tr>
                <tr><th>Date d'expiration</th><td>${contractData.client.identityDocument?.expiryDate ? new Date(contractData.client.identityDocument.expiryDate).toLocaleDateString('fr-FR') : 'Non fournie'}</td></tr>
                <tr><th colspan="2"><strong>Permis de conduire</strong></th></tr>
                <tr><th>Numéro</th><td>${contractData.client.drivingLicense?.number || 'Non fourni'}</td></tr>
                <tr><th>Catégorie</th><td>${contractData.client.drivingLicense?.category || 'B'}</td></tr>
                <tr><th>Date d'expiration</th><td>${contractData.client.drivingLicense?.expiryDate ? new Date(contractData.client.drivingLicense.expiryDate).toLocaleDateString('fr-FR') : 'Non fournie'}</td></tr>
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title">📅 PÉRIODE DE LOCATION ET TARIFICATION</div>
        <div class="price-summary">
            <table>
                <tr><th>Date de début</th><td><strong>${startDate}</strong></td></tr>
                <tr><th>Date de fin</th><td><strong>${endDate}</strong></td></tr>
                <tr><th>Durée totale</th><td><strong>${duration} jour(s)</strong></td></tr>
                <tr><th>Prix par jour</th><td>${contractData.rental.dailyRate || 0}€</td></tr>
                <tr class="total-highlight"><th>💰 MONTANT TOTAL</th><td><strong>${contractData.rental.totalPrice || 0}€</strong></td></tr>
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title">⚖️ CONDITIONS GÉNÉRALES DE LOCATION</div>
        <div class="info-box">
            <ul class="conditions-list">
                <li><strong>Utilisation :</strong> Le locataire s'engage à utiliser le véhicule de manière responsable et conforme au code de la route français.</li>
                <li><strong>État du véhicule :</strong> Le véhicule doit être restitué dans l'état de remise initiale, propre et sans dommage.</li>
                <li><strong>Carburant :</strong> Le véhicule doit être rendu avec le même niveau de carburant qu'à la prise en charge.</li>
                <li><strong>Dommages :</strong> Toute dégradation, accident ou vol sera facturé au locataire selon le barème en vigueur.</li>
                <li><strong>Responsabilité :</strong> Le locataire assume la responsabilité civile et pénale du véhicule pendant la période de location.</li>
                <li><strong>Contraventions :</strong> Toute contravention durant la période de location sera à la charge du locataire.</li>
                <li><strong>Assurance :</strong> Le véhicule est assuré tous risques avec une franchise de 500€ en cas de sinistre responsable.</li>
                <li><strong>Âge minimum :</strong> Le locataire doit être âgé d'au moins 21 ans avec 2 ans de permis minimum.</li>
                <li><strong>Permis valide :</strong> Le locataire doit être en possession d'un permis de conduire valide pendant toute la durée de location.</li>
                <li><strong>Résiliation :</strong> Le contrat peut être résilié par le loueur en cas de non-respect des conditions.</li>
            </ul>
        </div>
    </div>

    ${contractData.client.emergencyContact?.name ? `
    <div class="section">
        <div class="section-title">🚨 CONTACT D'URGENCE</div>
        <div class="info-box">
            <p><strong>Nom :</strong> ${contractData.client.emergencyContact.name}<br>
            <strong>Téléphone :</strong> ${contractData.client.emergencyContact.phone || 'Non fourni'}<br>
            <strong>Relation :</strong> ${contractData.client.emergencyContact.relationship || 'Non spécifiée'}</p>
        </div>
    </div>
    ` : ''}

    <div class="signature-section">
        <div class="signature-box">
            <p><strong>📝 Signature du Loueur</strong></p>
            <div style="margin-top: 60px; border-top: 1px solid #000; padding-top: 10px;">
                <strong>CarPFE</strong><br>
                <em>Société de location</em><br>
                Date: ${contractDate}
            </div>
        </div>
        <div class="signature-box">
            <p><strong>✍️ Signature du Locataire</strong></p>
            <div style="margin-top: 60px; border-top: 1px solid #000; padding-top: 10px;">
                <strong>${contractData.client.firstName} ${contractData.client.lastName}</strong><br>
                <em>Locataire</em><br>
                Date: ${contractDate}
            </div>
        </div>
    </div>

    <div style="margin-top: 30px; padding: 20px; background-color: #e3f2fd; border-radius: 4px; text-align: center; border: 1px solid #1976d2;">
        <p><strong>📞 Contact CarPFE :</strong> +33 4 93 XX XX XX | 📧 contact@carpfe.com</p>
        <p><em>Merci de votre confiance pour votre location de véhicule !</em></p>
    </div>
</body>
</html>`;
};

// Nouvelle fonction pour envoyer le contrat par email avec confirmation
const sendContractByEmail = async (reservation, car, client, contractData) => {
  try {
    // Générer le contrat
    const { contractHTML, contractNumber } = generateRentalContract(reservation, car, client);
    
    // Sauvegarder le contrat
    const { filePath } = saveContract(contractHTML, contractNumber);
    
    // Préparer les données pour l'email
    const emailData = {
      id: reservation._id || contractNumber,
      car: {
        marque: car.marque || car.brand,
        modele: car.modele || car.model,
        annee: car.annee || car.year
      },
      startDate: new Date(reservation.dateDebut || reservation.startDate).toLocaleDateString('fr-FR'),
      endDate: new Date(reservation.dateFin || reservation.endDate).toLocaleDateString('fr-FR'),
      totalPrice: reservation.montantTotal || reservation.totalPrice,
      duration: Math.ceil((new Date(reservation.dateFin || reservation.endDate) - new Date(reservation.dateDebut || reservation.startDate)) / (1000 * 60 * 60 * 24))
    };

    const customerData = {
      prenom: client.firstName || client.prenom,
      nom: client.lastName || client.nom,
      email: client.email,
      telephone: client.phone || client.telephone,
      livraisonType: reservation.clientInfo?.livraisonType || 'agence',
      modePaiement: reservation.modePaiement || 'carte',
      conducteurSecondaire: reservation.clientInfo?.conducteurSecondaire || false,
      prenomConducteur2: reservation.clientInfo?.prenomConducteur2 || '',
      nomConducteur2: reservation.clientInfo?.nomConducteur2 || '',
      emailConducteur2: reservation.clientInfo?.emailConducteur2 || '',
      telephoneConducteur2: reservation.clientInfo?.telephoneConducteur2 || '',
      notificationEmail: true, // Forcer l'envoi d'email
      notificationSMS: false
    };

    // Envoyer l'email de confirmation avec le contrat
    const results = await notificationService.sendReservationConfirmation(emailData, customerData);
    
    console.log('📧 Email de confirmation envoyé avec contrat:', results);
    
    return {
      success: true,
      contractNumber,
      filePath,
      emailResults: results
    };
  } catch (error) {
    console.error('❌ Erreur envoi email avec contrat:', error);
    throw error;
  }
};

module.exports = { 
  generateRentalContract, 
  saveContract, 
  generateContract, 
  generateContractHtml,
  sendContractByEmail 
}; 