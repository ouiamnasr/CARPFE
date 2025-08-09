const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Route de test pour les réservations admin
app.get('/api/reservations/admin/all', (req, res) => {
  console.log('📞 Appel vers /api/reservations/admin/all reçu');
  console.log('Headers:', req.headers);
  
  // Données de test hardcodées
  const testReservations = [
    {
      _id: '6760000000000000000001',
      userId: {
        _id: '6760000000000000000010',
        firstName: 'Ouiam',
        lastName: 'Nas',
        email: 'ouiamnsr@gmail.com'
      },
      carId: {
        _id: '6760000000000000000020',
        brand: 'Mercedes',
        model: 'Classe S',
        year: 2024,
        images: ['https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&h=600&fit=crop']
      },
      dateDebut: new Date('2025-06-30'),
      dateFin: new Date('2025-07-31'),
      montantTotal: 4800,
      statut: 'en attente',
      clientInfo: {
        firstName: 'Ouiam',
        lastName: 'Nas',
        email: 'ouiamnsr@gmail.com',
        phone: '+33 6 12 34 56 78'
      },
      createdAt: new Date('2025-06-29T01:58:00Z')
    },
    {
      _id: '6760000000000000000002', 
      userId: {
        _id: '6760000000000000000010',
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean.dupont@email.com'
      },
      carId: {
        _id: '6760000000000000000021',
        brand: 'BMW',
        model: 'X5',
        year: 2023,
        images: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop']
      },
      dateDebut: new Date('2025-07-15'),
      dateFin: new Date('2025-07-20'),
      montantTotal: 600,
      statut: 'confirmée',
      clientInfo: {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean.dupont@email.com',
        phone: '+33 6 98 76 54 32'
      },
      createdAt: new Date('2025-06-28T10:30:00Z')
    },
    {
      _id: '6760000000000000000003',
      userId: {
        _id: '6760000000000000000010',
        firstName: 'Marie',
        lastName: 'Martin',
        email: 'marie.martin@email.com'
      },
      carId: {
        _id: '6760000000000000000022',
        brand: 'Audi',
        model: 'A8',
        year: 2024,
        images: ['https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&h=600&fit=crop']
      },
      dateDebut: new Date('2025-08-01'),
      dateFin: new Date('2025-08-07'),
      montantTotal: 980,
      statut: 'terminée',
      clientInfo: {
        firstName: 'Marie',
        lastName: 'Martin',
        email: 'marie.martin@email.com',
        phone: '+33 6 11 22 33 44'
      },
      createdAt: new Date('2025-06-27T14:15:00Z')
    }
  ];

  console.log('✅ Retour de', testReservations.length, 'réservations de test');
  
  res.json({
    success: true,
    data: testReservations
  });
});

// Route pour une réservation spécifique
app.get('/api/reservations/:id', (req, res) => {
  console.log('📞 Appel vers /api/reservations/' + req.params.id);
  
  const reservationId = req.params.id;
  const testReservation = {
    _id: reservationId,
    userId: {
      _id: '6760000000000000000010',
      firstName: 'Ouiam',
      lastName: 'Nas',
      email: 'ouiamnsr@gmail.com'
    },
    carId: {
      _id: '6760000000000000000020',
      brand: 'Mercedes',
      model: 'Classe S',
      year: 2024,
      pricePerDay: 150,
      images: ['https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&h=600&fit=crop'],
      transmission: 'automatique',
      fuelType: 'essence',
      seats: 5,
      description: 'Mercedes Classe S luxueuse avec tout le confort moderne'
    },
    dateDebut: new Date('2025-06-30'),
    dateFin: new Date('2025-07-31'),
    montantTotal: 4800,
    statut: 'en attente',
    clientInfo: {
      firstName: 'Ouiam',
      lastName: 'Nas',
      email: 'ouiamnsr@gmail.com',
      phone: '+33 6 12 34 56 78'
    },
    createdAt: new Date('2025-06-29T01:58:00Z')
  };

  res.json({
    success: true,
    data: testReservation
  });
});

// Route pour mettre à jour le statut
app.put('/api/reservations/:id/status', (req, res) => {
  console.log('📞 Mise à jour statut pour réservation', req.params.id, 'vers', req.body.statut);
  
  res.json({
    success: true,
    data: {
      _id: req.params.id,
      statut: req.body.statut
    },
    message: 'Statut mis à jour avec succès'
  });
});

// Route pour supprimer une réservation
app.delete('/api/reservations/:id', (req, res) => {
  console.log('📞 Suppression réservation', req.params.id);
  
  res.json({
    success: true,
    message: 'Réservation supprimée avec succès'
  });
});

// Route de stats admin pour éviter les erreurs
app.get('/api/admin/stats', (req, res) => {
  console.log('📞 Appel vers /api/admin/stats');
  
  res.json({
    success: true,
    data: {
      availableCars: 8,
      activeReservations: 3,
      totalCustomers: 25,
      monthlyRevenue: 4500,
      recentCars: [],
      recentReservations: [
        {
          _id: '6760000000000000000001',
          clientInfo: { firstName: 'Ouiam', lastName: 'Nas' },
          carId: { brand: 'Mercedes', model: 'Classe S' },
          dateDebut: '2025-06-30',
          dateFin: '2025-07-31',
          statut: 'en attente',
          montantTotal: 4800
        }
      ]
    }
  });
});

// Route d'authentification simple
app.post('/api/auth/login', (req, res) => {
  console.log('📞 Tentative de connexion');
  
  res.json({
    success: true,
    data: {
      user: {
        id: '6760000000000000000010',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@test.com',
        role: 'admin'
      },
      accessToken: 'fake-jwt-token',
      refreshToken: 'fake-refresh-token'
    }
  });
});

// Route pour obtenir les infos utilisateur
app.get('/api/auth/me', (req, res) => {
  console.log('📞 Appel vers /api/auth/me');
  
  res.json({
    success: true,
    data: {
      id: '6760000000000000000010',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@test.com',
      role: 'admin'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur de test lancé sur le port ${PORT}`);
  console.log('📋 Routes disponibles:');
  console.log('  GET  /api/reservations/admin/all');
  console.log('  GET  /api/reservations/:id'); 
  console.log('  PUT  /api/reservations/:id/status');
  console.log('  DELETE /api/reservations/:id');
  console.log('  GET  /api/admin/stats');
  console.log('  POST /api/auth/login');
  console.log('  GET  /api/auth/me');
}); 