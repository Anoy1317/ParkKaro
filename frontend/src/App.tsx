import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { SearchResultsPage } from './pages/public/SearchResultsPage';
import { ParkingDetailsPage } from './pages/public/ParkingDetailsPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Driver Pages
import { BookingCheckoutPage } from './pages/driver/BookingCheckoutPage';
import { BookingConfirmationPage } from './pages/driver/BookingConfirmationPage';
import { DriverDashboardPage } from './pages/driver/DriverDashboardPage';
import { MyBookingsPage } from './pages/driver/MyBookingsPage';
import { VehiclesPage } from './pages/driver/VehiclesPage';
import { FavoritesPage } from './pages/driver/FavoritesPage';
import { MessagesPage } from './pages/driver/MessagesPage';
import { NotificationsPage } from './pages/driver/NotificationsPage';

// Host Pages
import { BecomeHostPage } from './pages/host/BecomeHostPage';
import { HostDashboardPage } from './pages/host/HostDashboardPage';
import { HostListingsPage } from './pages/host/HostListingsPage';
import { CreateListingPage } from './pages/host/CreateListingPage';
import { HostEarningsPage } from './pages/host/HostEarningsPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminListingsPage } from './pages/admin/AdminListingsPage';
import { AdminDisputesPage } from './pages/admin/AdminDisputesPage';

// Shared Pages
import { ProfilePage } from './pages/shared/ProfilePage';
import { ProfileSettingsPage } from './pages/user/ProfileSettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="flex flex-col min-h-screen">
            <Navbar />

            <main className="flex-grow">
              <Routes>
                {/* Public Pages */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/parking/:id" element={<ParkingDetailsPage />} />
                <Route path="/become-host" element={<BecomeHostPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Checkout & Confirmation (Driver / Admin) */}
                <Route
                  path="/checkout/:id"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <BookingCheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/confirmation/:bookingId"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <BookingConfirmationPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/booking/:bookingId"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <BookingConfirmationPage />
                    </ProtectedRoute>
                  }
                />

                {/* Driver Pages */}
                <Route
                  path="/driver/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <DriverDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/driver/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <MyBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/driver/vehicles"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <VehiclesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/driver/favorites"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
                      <FavoritesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/driver/messages"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'HOST', 'ADMIN']}>
                      <MessagesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/driver/notifications"
                  element={
                    <ProtectedRoute allowedRoles={['DRIVER', 'HOST', 'ADMIN']}>
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Host Pages */}
                <Route
                  path="/host/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                      <HostDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/host/listings"
                  element={
                    <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                      <HostListingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/host/create"
                  element={
                    <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                      <CreateListingPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/host/earnings"
                  element={
                    <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                      <HostEarningsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/host/messages"
                  element={
                    <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                      <MessagesPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Pages */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/listings"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminListingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/disputes"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDisputesPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/messages"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <MessagesPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Authenticated Pages */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/settings"
                  element={
                    <ProtectedRoute>
                      <ProfileSettingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;