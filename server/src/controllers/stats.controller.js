const Car = require('../models/car.model');
const Reservation = require('../models/reservation.model');
const User = require('../models/User');
const responseHandler = require('../utils/response.utils');

class StatsController {
  // Statistiques pour l'admin
  async getAdminStats(req, res) {
    try {
      // Compter les voitures disponibles
      const availableCars = await Car.countDocuments({ statut: 'disponible' });
      
      // Compter les réservations actives
      const activeReservations = await Reservation.countDocuments({ 
        statut: { $in: ['confirmée', 'en_cours'] } 
      });
      
      // Compter le total des clients
      const totalCustomers = await User.countDocuments({ role: 'user' });
      
      // Calculer les revenus du mois (approximatif)
      const currentMonth = new Date();
      currentMonth.setDate(1);
      const nextMonth = new Date(currentMonth);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      const monthlyReservations = await Reservation.find({
        createdAt: { $gte: currentMonth, $lt: nextMonth },
        statut: 'confirmée'
      });
      
      const monthlyRevenue = monthlyReservations.reduce((total, reservation) => {
        return total + (reservation.montantTotal || 0);
      }, 0);
      
      // Récupérer les voitures récentes
      const recentCars = await Car.find()
        .sort({ createdAt: -1 })
        .limit(6);
      
      // Récupérer les réservations récentes
      const recentReservations = await Reservation.find()
        .populate('userId', 'firstName lastName')
        .populate('carId', 'marque modele')
        .sort({ createdAt: -1 })
        .limit(10);

      const stats = {
        availableCars,
        activeReservations,
        totalCustomers,
        monthlyRevenue,
        recentCars,
        recentReservations
      };

      return responseHandler.success(res, stats);
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques admin:', error);
      return responseHandler.error(res, error);
    }
  }

  // Statistiques pour l'utilisateur
  async getUserStats(req, res) {
    try {
      const userId = req.user._id;
      
      // Compter les réservations totales de l'utilisateur
      const totalReservations = await Reservation.countDocuments({ userId });
      
      // Compter les réservations actives
      const activeReservations = await Reservation.countDocuments({ 
        userId,
        statut: { $in: ['confirmée', 'en_cours'] } 
      });
      
      // Pour l'instant, pas de système de favoris, donc on met 0
      const favoritesCars = 0;
      
      // Récupérer la dernière réservation
      const lastReservation = await Reservation.findOne({ userId })
        .populate('carId', 'marque modele')
        .sort({ createdAt: -1 });

      const stats = {
        totalReservations,
        activeReservations,
        favoritesCars,
        lastReservation: lastReservation ? {
          _id: lastReservation._id,
          carBrand: lastReservation.carId?.marque,
          carModel: lastReservation.carId?.modele,
          startDate: lastReservation.dateDebut,
          endDate: lastReservation.dateFin,
          totalPrice: lastReservation.montantTotal,
          status: lastReservation.statut,
          description: ''
        } : null
      };

      return responseHandler.success(res, stats);
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques utilisateur:', error);
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new StatsController(); 