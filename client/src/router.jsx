import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/admin/DashboardPage';
import CarsListPage from './pages/admin/CarsListPage';
import CarFormPage from './pages/admin/CarFormPage';
import AdminCarDetailsPage from './pages/admin/CarDetailsPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import AdminReservationsPage from './pages/admin/AdminReservationsPage';
import AdminReservationDetailsPage from './pages/admin/AdminReservationDetailsPage';
import ClientsPage from './pages/admin/ClientsPage';
import CategoriesManagementPage from './pages/admin/CategoriesManagementPage';
import MessagesPage from './pages/admin/MessagesPage';
import ReservationsSummaryPage from './pages/admin/ReservationsSummaryPage';
import ChatPage from './pages/user/ChatPage';
import ImageTest from './components/debug/ImageTest';
import CarImageTest from './components/debug/CarImageTest';
import UserDashboardPage from './pages/user/DashboardPage';
import UserReservationsPage from './pages/reservations/UserReservationsPage';
import UserStatsPage from './pages/user/UserStatsPage';
import CarsPage from './pages/cars/CarsPage';
import CarDetailsPage from './pages/cars/CarDetailsPage';
import ReservationPage from './pages/ReservationPage';
import PaymentPageNew from './pages/payments/PaymentPageNew';
import PaymentSimplePage from './pages/payments/PaymentSimplePage';
import PaymentCompleteSimplePage from './pages/payments/PaymentCompleteSimplePage';
import PayPalTestPage from './pages/payments/PayPalTestPage';
import PaymentCompletePage from './pages/payments/PaymentCompletePage';
import PaymentOfflineConfirmationPage from './pages/payments/PaymentOfflineConfirmationPage';
import PaymentMethodsPage from './pages/PaymentMethodsPage';
import ProfilePage from './pages/ProfilePage';
import ReservationConfirmationPage from './pages/ReservationConfirmationPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import PayPalDebug from './components/payments/PayPalDebug';
import DiagnosticPage from './pages/DiagnosticPage';
import NotFoundPage from './pages/NotFoundPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      // Pages publiques
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'cars',
        element: <CarsPage />,
      },
      {
        path: 'cars/:id',
        element: <CarDetailsPage />,
      },
      {
        path: 'modes-de-paiement',
        element: <PaymentMethodsPage />,
      },

      // Routes protégées (utilisateur connecté)
      {
        path: '',
        element: <ProtectedRoute />,
        children: [
          {
            path: 'dashboard',
            element: <UserDashboardPage />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            path: 'mes-reservations',
            element: <UserReservationsPage />,
          },
          // 🔧 NOUVELLE ROUTE: Ajout de la route avec préfixe /user
          {
            path: 'user/mes-reservations',
            element: <UserReservationsPage />,
          },
          // 🔧 ROUTE CORRIGÉE: Route pour /user/reservations
          {
            path: 'user/reservations',
            element: <UserReservationsPage />,
          },
          {
            path: 'stats',
            element: <UserStatsPage />,
          },
          {
            path: 'chat',
            element: <ChatPage />,
          },
          {
            path: 'reservation/:carId',
            element: <ReservationPage />,
          },
          {
            path: 'reservation-confirmation/:reservationId',
            element: <ReservationConfirmationPage />,
          },
          {
            path: 'payment/:reservationId',
            element: <PaymentPageNew />,
          },
          {
            path: 'payment-simple/:reservationId',
            element: <PaymentSimplePage />,
          },
          {
            path: 'payment-complete-simple',
            element: <PaymentCompleteSimplePage />,
          },
          {
            path: 'paypal-test',
            element: <PayPalTestPage />,
          },
          {
            path: 'paypal-debug',
            element: <PayPalDebug />,
          },
          {
            path: 'payment-complete',
            element: <PaymentCompleteSimplePage />,
          },
          {
            path: 'payment-offline-confirmation',
            element: <PaymentOfflineConfirmationPage />,
          },
        ],
      },

      // Routes administrateur
      {
        path: 'admin',
        element: <AdminRoute />,
        children: [
          {
            path: 'dashboard',
            element: <DashboardPage />,
          },
          {
            path: 'cars',
            element: <CarsListPage />,
          },
          {
            path: 'cars/add',
            element: <CarFormPage />,
          },
          {
            path: 'cars/:id/edit',
            element: <CarFormPage />,
          },
          {
            path: 'cars/:id',
            element: <AdminCarDetailsPage />,
          },
          {
            path: 'categories',
            element: <CategoriesPage />,
          },
          {
            path: 'reservations',
            element: <AdminReservationsPage />,
          },
          {
            path: 'reservations-summary',
            element: <ReservationsSummaryPage />,
          },
          {
            path: 'reservations/:id',
            element: <AdminReservationDetailsPage />,
          },
          {
            path: 'clients',
            element: <ClientsPage />,
          },
          {
            path: 'categories',
            element: <CategoriesManagementPage />,
          },
          {
            path: 'messages',
            element: <MessagesPage />,
          },
        ],
      },

      // Debug
      {
        path: 'test-images',
        element: <ImageTest />,
      },
      {
        path: 'test-car-images',
        element: <CarImageTest />,
      },
      {
        path: 'diagnostic',
        element: <DiagnosticPage />,
      },
      // Catch-all
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
], {
  future: {
    v7_startTransition: true,
  },
});

export default router; 