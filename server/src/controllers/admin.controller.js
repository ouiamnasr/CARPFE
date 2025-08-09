const Car = require('../models/car.model');
const User = require('../models/User');
const Reservation = require('../models/reservation.model');
const Invoice = require('../models/invoice.model');
const responseHandler = require('../utils/response.utils');

class AdminController {
  // Get admin dashboard statistics
  async getStats(req, res) {
    try {
      console.log('🔍 Récupération des statistiques admin...');

      // Get available cars count
      const availableCars = await Car.countDocuments({ statut: 'disponible' });
      console.log('Voitures disponibles:', availableCars);

      // Get active reservations count
      const activeReservations = await Reservation.countDocuments({
        statut: { $in: ['en attente', 'confirmée', 'en cours'] }
      });
      console.log('Réservations actives:', activeReservations);

      // Get total customers count (excluding admins)
      const totalCustomers = await User.countDocuments({ role: 'client' });
      console.log('Total clients:', totalCustomers);

      // Get monthly revenue
      const today = new Date();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      console.log('Période pour le calcul du revenu:', firstDayOfMonth, 'à', lastDayOfMonth);

      const monthlyRevenue = await Reservation.aggregate([
        {
          $match: {
            dateDebut: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
            statut: { $in: ['confirmée', 'en cours', 'terminée'] }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$montantTotal' }
          }
        }
      ]);

      console.log('Revenu mensuel calculé:', monthlyRevenue);

      // Get recent cars
      const recentCars = await Car.find()
        .sort({ createdAt: -1 })
        .limit(5);

      console.log('Voitures récentes:', recentCars.length);

      // Get recent reservations with populated data
      const recentReservations = await Reservation.find()
        .populate('userId', 'firstName lastName email')
        .populate('carId', 'marque modele')
        .sort({ createdAt: -1 })
        .limit(5);

      console.log('Réservations récentes:', recentReservations.length);

      const stats = {
        availableCars,
        activeReservations,
        totalCustomers,
        monthlyRevenue: monthlyRevenue[0]?.total || 0,
        recentCars,
        recentReservations
      };

      console.log('✅ Statistiques calculées:', stats);

      return responseHandler.success(res, stats);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des statistiques admin:', error);
      return responseHandler.error(res, error);
    }
  }

  /**
   * GET /api/admin/revenue?period=6m|12m|30d
   * Retourne une série temporelle de revenus agrégés (basée sur Reservation.montantTotal)
   * - 30d: par jour sur 30 jours
   * - 6m/12m: par mois
   */
  async getRevenueSeries(req, res) {
    try {
      const { period = '6m' } = req.query;

      const now = new Date();
      let startDate;
      let groupStage;

      if (period === '30d') {
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 29);
        // group by day
        groupStage = {
          _id: {
            year: { $year: '$dateDebut' },
            month: { $month: '$dateDebut' },
            day: { $dayOfMonth: '$dateDebut' },
          },
          total: { $sum: '$montantTotal' },
        };
      } else {
        // default monthly grouping
        const monthsBack = period === '12m' ? 11 : 5; // 6m default
        startDate = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
        groupStage = {
          _id: {
            year: { $year: '$dateDebut' },
            month: { $month: '$dateDebut' },
          },
          total: { $sum: '$montantTotal' },
        };
      }

      const pipeline = [
        {
          $match: {
            dateDebut: { $gte: startDate, $lte: now },
            statut: { $in: ['confirmée', 'en cours', 'terminée'] },
          },
        },
        { $group: groupStage },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      ];

      const data = await Reservation.aggregate(pipeline);

      // Adapter au format front: { name, revenue }
      const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
      const adapted = data.map((row) => {
        const { year, month, day } = row._id;
        const name = day ? `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}` : monthNames[month - 1];
        return {
          label: name,
          revenue: row.total || 0,
          year,
          month,
          day: day || null,
        };
      });

      return responseHandler.success(res, adapted);
    } catch (error) {
      console.error('❌ Erreur getRevenueSeries:', error);
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new AdminController(); 