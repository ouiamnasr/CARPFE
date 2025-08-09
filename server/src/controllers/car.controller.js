const Car = require('../models/car.model');
const cloudinary = require('../config/cloudinary');
const responseHandler = require('../utils/response.utils');
const fs = require('fs');
const path = require('path');

// Function to save images locally
const saveImagesLocally = async (files) => {
  const savedImages = [];
  const uploadsDir = path.join(__dirname, '../../uploads');
  
  // Create uploads directory if it doesn't exist
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  for (const file of files) {
    try {
      const timestamp = Date.now();
      const randomNum = Math.floor(Math.random() * 1000000);
      const extension = path.extname(file.originalname);
      const filename = `images-${timestamp}-${randomNum}${extension}`;
      const filepath = path.join(uploadsDir, filename);
      
      // Write file to disk
      fs.writeFileSync(filepath, file.buffer);
      
      console.log(`Image sauvegardée localement: ${filename}`);
      
      savedImages.push({
        url: `/uploads/${filename}`,
        public_id: null,
        local_path: filepath
      });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde locale:', error);
    }
  }
  
  return savedImages.length > 0 ? savedImages : [{
    url: '/placeholder-car.svg',
    public_id: null
  }];
};

// Function to transform car data from server format to client format
const transformCarForClient = (car) => {
  const transformed = {
    _id: car._id,
    // Format pour le formulaire d'édition (noms français)
    marque: car.marque,
    modele: car.modele,
    annee: car.annee,
    couleur: car.couleur,
    kilometrage: car.kilometrage,
    prixParJour: car.prixParJour,
    transmission: car.transmission,
    carburant: car.carburant,
    categorieId: car.categorieId,
    immatriculation: car.immatriculation,
    description: car.description,
    localisation: car.localisation,
    statut: car.statut,
    images: car.images,
    options: car.options,
    disponible: car.disponible,
    maintenanceInfo: car.maintenanceInfo,
    indisponibiliteInfo: car.indisponibiliteInfo,
    reservations: car.reservations,
    createdAt: car.createdAt,
    updatedAt: car.updatedAt,
    // Format pour l'affichage (noms anglais)
    brand: car.marque,
    model: car.modele,
    year: car.annee,
    color: car.couleur,
    mileage: car.kilometrage,
    pricePerDay: car.prixParJour,
    fuelType: car.carburant,
    categoryId: car.categorieId,
    category: car.categorieId && car.categorieId.name ? { _id: car.categorieId._id, name: car.categorieId.name } : null,
    registration: car.immatriculation,
    available: car.disponible,
    status: car.statut,
    seats: 5,
    location: car.localisation
  };
  
  return transformed;
};

// Get all cars
const getCars = async (req, res) => {
  try {
    console.log('🔍 Récupération de toutes les voitures...');
    const cars = await Car.find().populate('categorieId', 'name _id');
    console.log(`✅ ${cars.length} voitures trouvées`);
    
    // Transform data for client
    const transformedCars = cars.map(transformCarForClient);
    console.log('Voitures transformées:', transformedCars.length);
    
    return responseHandler.success(res, transformedCars);
  } catch (error) {
    console.error('❌ Erreur dans getCars:', error);
    return responseHandler.error(res, error);
  }
};

// Get car by ID
const getCarById = async (req, res) => {
  try {
    console.log('🔍 Récupération voiture ID:', req.params.id);
    const car = await Car.findById(req.params.id).populate('categorieId', 'name _id');
    if (!car) {
      return responseHandler.notFound(res, null, 'Voiture non trouvée');
    }
    
    // Transform data for client
    const transformedCar = transformCarForClient(car);
    console.log('✅ Voiture trouvée et transformée');
    
    return responseHandler.success(res, transformedCar);
  } catch (error) {
    console.error('❌ Erreur dans getCarById:', error);
    return responseHandler.error(res, error);
  }
};

// Create new car
const createCar = async (req, res) => {
  try {
    console.log('=== DÉBUT CRÉATION VOITURE ===');
    console.log('Données reçues:', req.body);
    console.log('Fichiers reçus:', req.files);
    console.log('Nombre de champs reçus:', Object.keys(req.body).length);
    
    // Validate required fields
    const requiredFields = ['marque', 'modele', 'annee', 'couleur', 'kilometrage', 'prixParJour', 'transmission', 'carburant', 'categorieId', 'immatriculation', 'description', 'localisation'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return responseHandler.badRequest(res, null, `Champs manquants: ${missingFields.join(', ')}`);
    }

    const carData = { ...req.body };
    
    // Convert string numbers to actual numbers
    if (carData.annee) carData.annee = parseInt(carData.annee);
    if (carData.kilometrage) carData.kilometrage = parseInt(carData.kilometrage);
    if (carData.prixParJour) carData.prixParJour = parseFloat(carData.prixParJour);
    
    carData.images = [];

    // Upload images to Cloudinary if present
    if (req.files && req.files.length > 0) {
      console.log('Début upload des images vers Cloudinary');
      
      // Check if Cloudinary is configured
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        console.warn('Configuration Cloudinary manquante - sauvegarde locale');
        carData.images = await saveImagesLocally(req.files);
      } else {
        const uploadPromises = req.files.map(file => 
          cloudinary.uploader.upload(`data:${file.mimetype};base64,${file.buffer.toString('base64')}`, {
            folder: 'cars',
            resource_type: 'auto'
          })
        );

        try {
          const uploadedImages = await Promise.all(uploadPromises);
          console.log('Images uploadées avec succès:', uploadedImages);
          carData.images = uploadedImages.map(image => ({
            url: image.secure_url,
            public_id: image.public_id
          }));
        } catch (uploadError) {
          console.error('Erreur lors de l\'upload des images:', uploadError);
          console.warn('Échec upload Cloudinary - sauvegarde locale');
          carData.images = await saveImagesLocally(req.files);
        }
      }
    } else {
      // If no images uploaded, create a placeholder
      carData.images = [{
        url: '/placeholder-car.svg',
        public_id: null
      }];
    }

    console.log('Données de la voiture avant création:', carData);
    const car = new Car(carData);
    await car.save();
    console.log('Voiture créée avec succès:', car);

    return responseHandler.created(res, car);
  } catch (error) {
    console.error('Erreur détaillée dans createCar:', error);
    
    // Handle validation errors specifically
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return responseHandler.badRequest(res, null, `Erreurs de validation: ${validationErrors.join(', ')}`);
    }
    
    // Handle duplicate key error (unique constraint)
    if (error.code === 11000) {
      return responseHandler.badRequest(res, null, 'Cette immatriculation existe déjà');
    }
    
    return responseHandler.error(res, error);
  }
};

// Update car
const updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return responseHandler.notFound(res, null, 'Voiture non trouvée');
    }

    const updateData = { ...req.body };

    console.log('=== DÉBUT UPDATE CAR ===');
    console.log('updateData reçu:', updateData);
    console.log('req.files:', req.files);
    console.log('req.body.imagesToKeep:', req.body.imagesToKeep);
    console.log('Images actuelles de la voiture:', car.images);

    // 🔧 NOUVELLE LOGIQUE: Gérer les images à conserver
    let imagesToKeep = [];
    
    if (req.body.imagesToKeep) {
      try {
        // Si c'est un array, traiter chaque élément
        if (Array.isArray(req.body.imagesToKeep)) {
          imagesToKeep = req.body.imagesToKeep.map(img => 
            typeof img === 'string' ? JSON.parse(img) : img
          );
        } else {
          // Si c'est un seul élément
          imagesToKeep = [JSON.parse(req.body.imagesToKeep)];
        }
        console.log('🔧 Images à conserver:', imagesToKeep.length);
      } catch (e) {
        console.error('Erreur parsing imagesToKeep:', e);
        imagesToKeep = [];
      }
    }

    // 🗑️ Identifier les images à supprimer
    const currentImages = car.images || [];
    const imagesToDelete = currentImages.filter(currentImg => 
      !imagesToKeep.some(keepImg => 
        (currentImg._id && keepImg._id && currentImg._id.toString() === keepImg._id.toString()) ||
        (currentImg.url === keepImg.url)
      )
    );

    console.log('🗑️ Images à supprimer:', imagesToDelete.length);
    
    // 🗑️ Supprimer les images de Cloudinary
    for (const image of imagesToDelete) {
      if (image.public_id) {
        try {
          await cloudinary.uploader.destroy(image.public_id);
          console.log('✅ Image supprimée de Cloudinary:', image.public_id);
        } catch (deleteError) {
          console.error('❌ Erreur suppression Cloudinary:', deleteError);
        }
      }
    }
    
    // Supprimer images du updateData pour éviter les conflits
    delete updateData.images;
    delete updateData.imagesToKeep;

    // Handle image uploads if present
    if (req.files && req.files.length > 0) {
      let newImages = [];
      
      // Try Cloudinary first, fallback to local storage
      if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        const uploadPromises = req.files.map(file => 
          cloudinary.uploader.upload(`data:${file.mimetype};base64,${file.buffer.toString('base64')}`, {
            folder: 'cars',
            resource_type: 'auto'
          })
        );

        try {
          const uploadedImages = await Promise.all(uploadPromises);
          newImages = uploadedImages.map(image => ({
            url: image.secure_url,
            public_id: image.public_id
          }));
        } catch (uploadError) {
          console.error('Erreur lors de l\'upload Cloudinary:', uploadError);
          console.warn('Fallback vers sauvegarde locale');
          newImages = await saveImagesLocally(req.files);
        }
      } else {
        console.warn('Configuration Cloudinary manquante - sauvegarde locale');
        newImages = await saveImagesLocally(req.files);
      }

      // 🔧 CORRECTION FINALE: Combiner images à conserver + nouvelles images
      console.log('🖼️ Ajout de', newImages.length, 'nouvelles images aux', imagesToKeep.length, 'images à conserver');
      updateData.images = [...imagesToKeep, ...newImages];
    } else {
      // 🔧 IMPORTANT: Conserver seulement les images à garder
      updateData.images = imagesToKeep;
      console.log('🖼️ Aucune nouvelle image, conservation des', imagesToKeep.length, 'images sélectionnées');
    }

    const updatedCar = await Car.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return responseHandler.success(res, updatedCar);
  } catch (error) {
    console.error('Erreur dans updateCar:', error);
    return responseHandler.error(res, error);
  }
};

// Delete car
const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return responseHandler.notFound(res, null, 'Voiture non trouvée');
    }

    // Delete images from Cloudinary
    for (const image of car.images) {
      if (image.public_id) {
        try {
          await cloudinary.uploader.destroy(image.public_id);
        } catch (deleteError) {
          console.error('Erreur lors de la suppression de l\'image:', deleteError);
        }
      }
    }

    await Car.findByIdAndDelete(req.params.id);
    return responseHandler.success(res, null, 'Voiture supprimée avec succès');
  } catch (error) {
    console.error('Erreur dans deleteCar:', error);
    return responseHandler.error(res, error);
  }
};

// Check car availability
const checkAvailability = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return responseHandler.notFound(res, null, 'Voiture non trouvée');
    }

    return responseHandler.success(res, {
      disponible: car.disponible,
      statut: car.statut
    });
  } catch (error) {
    console.error('Erreur dans checkAvailability:', error);
    return responseHandler.error(res, error);
  }
};

// Update car status
const updateCarStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut, dateDebut, dateFin, raison } = req.body;

    console.log('🔧 [CAR-STATUS] Mise à jour statut voiture:', { id, statut, dateDebut, dateFin, raison });

    const car = await Car.findById(id);
    if (!car) {
      return responseHandler.notFound(res, null, 'Voiture non trouvée');
    }

    // 🔧 AMÉLIORATION : Vérifier les conflits avec réservations clients existantes
    if ((statut === 'maintenance' || statut === 'indisponible' || statut === 'réservé') && dateDebut && dateFin) {
      const start = new Date(dateDebut);
      const end = new Date(dateFin);

      // Vérifier s'il y a des réservations clients qui entrent en conflit
      const Reservation = require('../models/reservation.model');
      const conflictingReservation = await Reservation.findOne({
        carId: id,
        statut: { $ne: 'annulée' },
        $or: [
          {
            dateDebut: { $lte: end },
            dateFin: { $gte: start }
          }
        ]
      });

      if (conflictingReservation) {
        console.log('❌ [CAR-STATUS] Conflit avec réservation client existante:', conflictingReservation._id);
        return responseHandler.conflict(res, {
          conflictingReservation: {
            id: conflictingReservation._id,
            dateDebut: conflictingReservation.dateDebut,
            dateFin: conflictingReservation.dateFin,
            statut: conflictingReservation.statut
          }
        }, `Impossible de définir ce statut : il y a une réservation client du ${conflictingReservation.dateDebut.toLocaleDateString('fr-FR')} au ${conflictingReservation.dateFin.toLocaleDateString('fr-FR')}`);
      }
    }

    switch (statut) {
      case 'maintenance':
        if (!dateDebut || !dateFin) {
          return responseHandler.badRequest(res, null, 'Les dates de début et fin sont requises pour la maintenance');
        }
        await car.setMaintenance(dateDebut, dateFin, raison);
        console.log('✅ [CAR-STATUS] Statut maintenance défini avec dates');
        break;
      
      case 'indisponible':
        if (!dateDebut || !dateFin) {
          return responseHandler.badRequest(res, null, 'Les dates de début et fin sont requises pour l\'indisponibilité');
        }
        await car.setIndisponible(dateDebut, dateFin, raison);
        console.log('✅ [CAR-STATUS] Statut indisponible défini avec dates');
        break;
      
      case 'réservé':
        if (!dateDebut || !dateFin) {
          return responseHandler.badRequest(res, null, 'Les dates de début et fin sont requises pour la réservation');
        }
        await car.setReserve(dateDebut, dateFin, raison);
        console.log('✅ [CAR-STATUS] Statut réservé défini avec dates');

        // 🔧 NOUVEAU : Créer une réservation admin dans la collection Reservation
        try {
          const Reservation = require('../models/reservation.model');
          
          // Vérifier s'il n'y a pas déjà une réservation admin pour cette période
          const existingAdminReservation = await Reservation.findOne({
            carId: id,
            'clientInfo.isAdminReservation': true,
            dateDebut: new Date(dateDebut),
            dateFin: new Date(dateFin)
          });

          if (!existingAdminReservation) {
            const adminReservation = new Reservation({
              userId: req.user._id, // Admin qui fait la réservation
              carId: id,
              dateDebut: new Date(dateDebut),
              dateFin: new Date(dateFin),
              montantTotal: 0, // Réservation admin = gratuite
              statut: 'confirmée', // Réservation admin directement confirmée
              clientInfo: {
                isAdminReservation: true,
                adminReasonType: 'réservé',
                adminReason: raison || 'Réservation administrative',
                adminDate: new Date(),
                firstName: 'Administration',
                lastName: 'Système',
                email: req.user.email || 'admin@carpfe.com',
                phone: 'N/A'
              }
            });

            await adminReservation.save();
            console.log('✅ [CAR-STATUS] Réservation admin créée:', adminReservation._id);
          } else {
            console.log('ℹ️ [CAR-STATUS] Réservation admin déjà existante pour cette période');
          }
        } catch (adminReservationError) {
          console.error('❌ [CAR-STATUS] Erreur création réservation admin:', adminReservationError);
          // Ne pas faire échouer la mise à jour du statut si la réservation admin échoue
        }
        break;
      
      case 'disponible':
        console.log('🔄 [CAR-STATUS] Remise en statut disponible - nettoyage des périodes');
        
        // Nettoyer toutes les informations de période
        car.statut = 'disponible';
        car.maintenanceInfo = { dateDebut: null, dateFin: null, raison: '' };
        car.indisponibiliteInfo = { dateDebut: null, dateFin: null, raison: '' };
        car.reservationInfo = { dateDebut: null, dateFin: null, raison: '' };
        await car.save();

        // 🔧 NOUVEAU : Supprimer les réservations admin correspondantes
        try {
          const Reservation = require('../models/reservation.model');
          const deletedReservations = await Reservation.deleteMany({
            carId: id,
            'clientInfo.isAdminReservation': true,
            statut: { $in: ['confirmée', 'en attente'] }
          });
          
          if (deletedReservations.deletedCount > 0) {
            console.log(`✅ [CAR-STATUS] ${deletedReservations.deletedCount} réservation(s) admin supprimée(s)`);
          }
        } catch (cleanupError) {
          console.error('❌ [CAR-STATUS] Erreur nettoyage réservations admin:', cleanupError);
        }
        break;
      
      default:
        return responseHandler.badRequest(res, null, 'Statut invalide');
    }

    // Recharger la voiture pour avoir les données mises à jour
    const updatedCar = await Car.findById(id);
    console.log('✅ [CAR-STATUS] Statut mis à jour avec succès');

    return responseHandler.success(res, updatedCar, 'Statut mis à jour avec succès');
  } catch (error) {
    console.error('❌ [CAR-STATUS] Erreur dans updateCarStatus:', error);
    return responseHandler.error(res, error);
  }
};

// Check if car is available for specific dates
const checkCarAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return responseHandler.badRequest(res, null, 'Les dates de début et fin sont requises');
    }

    const car = await Car.findById(id);
    if (!car) {
      return responseHandler.notFound(res, null, 'Voiture non trouvée');
    }

    console.log('🔍 [AVAILABILITY CHECK] Vérification disponibilité:');
    console.log('  - Voiture:', car.marque, car.modele);
    console.log('  - Date début:', startDate);
    console.log('  - Date fin:', endDate);

    // Importer le modèle Reservation
    const Reservation = require('../models/reservation.model');
    
    // Convertir les dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Vérifier d'abord les statuts administratifs de la voiture
    const carAvailable = car.isAvailableForDate(startDate, endDate);
    if (!carAvailable) {
      console.log('❌ [AVAILABILITY] Voiture indisponible (maintenance/admin)');
      return responseHandler.success(res, {
        disponible: false,
        statut: car.statut,
        raison: 'Voiture en maintenance ou indisponible administrativement',
        maintenanceInfo: car.maintenanceInfo,
        indisponibiliteInfo: car.indisponibiliteInfo,
        reservationInfo: car.reservationInfo
      });
    }

    // Vérifier les réservations existantes (MÊME LOGIQUE que createCompleteReservation)
    const existingReservation = await Reservation.findOne({
      carId: id,
      statut: { $ne: 'annulée' },
      $or: [
        {
          dateDebut: { $lte: end },
          dateFin: { $gte: start }
        }
      ]
    });

    if (existingReservation) {
      console.log('❌ [AVAILABILITY] Conflit avec réservation existante:', {
        reservationId: existingReservation._id,
        dateDebut: existingReservation.dateDebut,
        dateFin: existingReservation.dateFin,
        statut: existingReservation.statut
      });
      
      return responseHandler.success(res, {
        disponible: false,
        statut: car.statut,
        raison: 'Voiture déjà réservée pour cette période',
        conflictingReservation: {
          id: existingReservation._id,
          dateDebut: existingReservation.dateDebut,
          dateFin: existingReservation.dateFin,
          statut: existingReservation.statut
        }
      });
    }

    console.log('✅ [AVAILABILITY] Voiture disponible');
    
    return responseHandler.success(res, {
      disponible: true,
      statut: car.statut,
      raison: 'Voiture disponible pour cette période',
      maintenanceInfo: car.maintenanceInfo,
      indisponibiliteInfo: car.indisponibiliteInfo,
      reservationInfo: car.reservationInfo
    });
  } catch (error) {
    console.error('Erreur dans checkCarAvailability:', error);
    return responseHandler.error(res, error);
  }
};

module.exports = {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
  checkAvailability,
  updateCarStatus,
  checkCarAvailability
};