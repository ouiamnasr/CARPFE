const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');

// Load env vars
dotenv.config({ path: './.env' });

// Load models
const User = require('./src/models/User');
const Car = require('./src/models/car.model');
const Category = require('./src/models/category.model');
const Reservation = require('./src/models/reservation.model');
const Invoice = require('./src/models/invoice.model');

// Connect to DB
connectDB();

const users = [
    {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@carpfe.com',
        password: 'password123',
        role: 'admin',
        phoneNumber: '1234567890',
    },
    {
        firstName: 'Test',
        lastName: 'User',
        email: 'user@carpfe.com',
        password: 'password123',
        role: 'client',
        phoneNumber: '0987654321',
    }
];

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const categories = [
    { name: 'NASCAR', description: 'Voitures de course américaines.', slug: slugify('NASCAR') },
    { name: 'Sport', description: 'Voitures rapides et agiles.', slug: slugify('Sport') },
    { name: 'Luxe', description: 'Voitures haut de gamme avec tout le confort.', slug: slugify('Luxe') },
    { name: 'SUV', description: 'Véhicules utilitaires sport.', slug: slugify('SUV') },
];

const cars = [
  {
    marque: 'Chevrolet',
    modele: 'Camaro ZL1',
    annee: 2023,
    categorie: 'NASCAR',
    prixParJour: 150,
    prix: 65000,
    kilometrage: 1500,
    transmission: 'manuelle',
    carburant: 'essence',
    puissance: 650,
    couleur: 'Rouge',
    immatriculation: 'NAS-001',
    description: 'Une bête de course directement issue des circuits de NASCAR.',
    localisation: 'Paris',
    statut: 'disponible',
    images: [
      { url: 'https://example.com/camaro1.jpg', alt: 'Vue de face' },
      { url: 'https://example.com/camaro2.jpg', alt: 'Vue de côté' },
    ],
  },
  {
    marque: 'Ferrari',
    modele: '488 GTB',
    annee: 2022,
    categorie: 'Sport',
    prixParJour: 350,
    prix: 250000,
    kilometrage: 5000,
    transmission: 'automatique',
    carburant: 'essence',
    puissance: 670,
    couleur: 'Rouge',
    immatriculation: 'SP-FER-488',
    description: 'L\'expérience de conduite sportive par excellence.',
    localisation: 'Monaco',
    statut: 'disponible',
    images: [
      { url: 'https://example.com/ferrari1.jpg', alt: 'Vue de face' },
    ],
  },
    {
    marque: 'Rolls-Royce',
    modele: 'Phantom',
    annee: 2024,
    categorie: 'Luxe',
    prixParJour: 500,
    prix: 450000,
    kilometrage: 1000,
    transmission: 'automatique',
    carburant: 'essence',
    puissance: 563,
    couleur: 'Noir',
    immatriculation: 'LUXE-RR-1',
    description: 'Le summum du luxe et du confort automobile.',
    localisation: 'Cannes',
    statut: 'disponible',
    images: [],
  },
  {
    marque: 'Lamborghini',
    modele: 'Urus',
    annee: 2023,
    categorie: 'SUV',
    prixParJour: 400,
    prix: 220000,
    kilometrage: 8000,
    transmission: 'automatique',
    carburant: 'essence',
    puissance: 650,
    couleur: 'Jaune',
    immatriculation: 'SUV-LAM-1',
    description: 'Le premier Super SUV au monde.',
    localisation: 'Genève',
    statut: 'réservé',
    images: [],
  },
];


const importData = async () => {
    try {
        await Category.deleteMany();
        await Car.deleteMany();
        await User.deleteMany();
        await Reservation.deleteMany();
        await Invoice.deleteMany();

        console.log('Data destroyed...');

        const createdCategories = await Category.insertMany(categories);
        console.log('Categories imported...');

        const createdUsers = await User.insertMany(users);
        console.log('Users imported...');

        const carsWithCategoryIds = cars.map(car => {
            const category = createdCategories.find(c => c.name === car.categorie);
            const { categorie, ...carData } = car;
            return { ...carData, categorieId: category._id };
        });

        const createdCars = await Car.insertMany(carsWithCategoryIds);
        console.log('Cars imported...');

        // Create reservations
        const userClient = createdUsers.find(u => u.role === 'client');
        const reservedCar = createdCars.find(c => c.statut === 'réservé');

        if(userClient && reservedCar) {
            const reservation = await Reservation.create({
                userId: userClient._id,
                carId: reservedCar._id,
                dateDebut: new Date(),
                dateFin: new Date(new Date().setDate(new Date().getDate() + 3)),
                montantTotal: reservedCar.prixParJour * 3,
                statut: 'confirmée',
            });
            console.log('Reservation created...');

            // Create an invoice for the reservation - COMMENTED OUT FOR NOW
            /*
            await Invoice.create({
                reservationId: reservation._id,
                userId: userClient._id,
                carId: reservedCar._id,
                montantHT: (reservedCar.prixParJour * 3) / 1.2,
                statut: 'payée', 
                détails: {
                    périodeLocation: {
                        début: reservation.dateDebut,
                        fin: reservation.dateFin,
                    },
                    nombreJours: 3,
                    prixJournalier: reservedCar.prixParJour,
                }
            });
            console.log('Invoice created...');
            */
        }

        console.log('Data Imported!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await Category.deleteMany();
        await Car.deleteMany();
        await User.deleteMany();
        await Reservation.deleteMany();
        await Invoice.deleteMany();

        console.log('Data Destroyed!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
} 