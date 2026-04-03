import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleGuard } from './RoleGuard';

// Auth pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterClientPage } from '@/pages/auth/RegisterClientPage';
import { RegisterCoachPage } from '@/pages/auth/RegisterCoachPage';

// Admin pages
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { UsersPage } from '@/pages/admin/UsersPage';
import { UserDetailPage } from '@/pages/admin/UserDetailPage';
import { ProductsPage } from '@/pages/admin/ProductsPage';
import { CategoriesPage } from '@/pages/admin/CategoriesPage';
import { StatisticsPage } from '@/pages/admin/StatisticsPage';

// Admin Marketplace pages
import { AdminMarketplaceDashboard } from '@/pages/admin/AdminMarketplaceDashboard';
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage';
import { AdminOrderDetailPage } from '@/pages/admin/AdminOrderDetailPage';
import { AdminPaymentsPage } from '@/pages/admin/AdminPaymentsPage';
import { AdminShipmentsPage } from '@/pages/admin/AdminShipmentsPage';

// Coach pages
import { CoachDashboard } from '@/pages/coach/CoachDashboard';
import { CoachProfilePage } from '@/pages/coach/CoachProfilePage';
import { CoachClientsPage } from '@/pages/coach/CoachClientsPage';
import { CoachProgramsPage } from '@/pages/coach/CoachProgramsPage';
import { CreateProgramPage } from '@/pages/coach/CreateProgramPage';
import { CoachVideosPage } from '@/pages/coach/CoachVideosPage';
import { CoachChatPage } from '@/pages/chat/CoachChatPage';

// Client pages
import { ClientDashboard } from '@/pages/client/ClientDashboard';
import { ClientProfilePage } from '@/pages/client/ClientProfilePage';
import { BrowseCoachesPage } from '@/pages/client/BrowseCoachesPage';
import { CoachDetailPage } from '@/pages/client/CoachDetailPage';
import { ClientProgramPage } from '@/pages/client/ClientProgramPage';
import { ClientVideosPage } from '@/pages/client/ClientVideosPage';
import { ClientChatPage } from '@/pages/chat/ClientChatPage';

// Client Marketplace pages
import { BrowseShopPage } from '@/pages/client/BrowseShopPage';
import { CheckoutPage } from '@/pages/client/CheckoutPage';
import { ClientOrdersPage } from '@/pages/client/ClientOrdersPage';
import { OrderTrackingPage } from '@/pages/client/OrderTrackingPage';

// Other
import { NotFoundPage } from '@/pages/NotFoundPage';

export const router = createBrowserRouter([
  // Public routes
  { path: '/login', element: <LoginPage /> },
  { path: '/register/client', element: <RegisterClientPage /> },
  { path: '/register/coach', element: <RegisterCoachPage /> },

  // Protected routes
  {
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      // Admin
      {
        path: '/admin',
        element: <RoleGuard allowedRoles={['ADMIN']}><AdminDashboard /></RoleGuard>,
      },
      {
        path: '/admin/users',
        element: <RoleGuard allowedRoles={['ADMIN']}><UsersPage /></RoleGuard>,
      },
      {
        path: '/admin/users/:id',
        element: <RoleGuard allowedRoles={['ADMIN']}><UserDetailPage /></RoleGuard>,
      },
      {
        path: '/admin/products',
        element: <RoleGuard allowedRoles={['ADMIN']}><ProductsPage /></RoleGuard>,
      },
      {
        path: '/admin/categories',
        element: <RoleGuard allowedRoles={['ADMIN']}><CategoriesPage /></RoleGuard>,
      },
      {
        path: '/admin/statistics',
        element: <RoleGuard allowedRoles={['ADMIN']}><StatisticsPage /></RoleGuard>,
      },

      // Admin Marketplace
      {
        path: '/admin/marketplace',
        element: <RoleGuard allowedRoles={['ADMIN']}><AdminMarketplaceDashboard /></RoleGuard>,
      },
      {
        path: '/admin/marketplace/orders',
        element: <RoleGuard allowedRoles={['ADMIN']}><AdminOrdersPage /></RoleGuard>,
      },
      {
        path: '/admin/marketplace/orders/:id',
        element: <RoleGuard allowedRoles={['ADMIN']}><AdminOrderDetailPage /></RoleGuard>,
      },
      {
        path: '/admin/marketplace/payments',
        element: <RoleGuard allowedRoles={['ADMIN']}><AdminPaymentsPage /></RoleGuard>,
      },
      {
        path: '/admin/marketplace/shipments',
        element: <RoleGuard allowedRoles={['ADMIN']}><AdminShipmentsPage /></RoleGuard>,
      },

      // Coach
      {
        path: '/coach',
        element: <RoleGuard allowedRoles={['COACH']}><CoachDashboard /></RoleGuard>,
      },
      {
        path: '/coach/profile',
        element: <RoleGuard allowedRoles={['COACH']}><CoachProfilePage /></RoleGuard>,
      },
      {
        path: '/coach/clients',
        element: <RoleGuard allowedRoles={['COACH']}><CoachClientsPage /></RoleGuard>,
      },
      {
        path: '/coach/programs',
        element: <RoleGuard allowedRoles={['COACH']}><CoachProgramsPage /></RoleGuard>,
      },
      {
        path: '/coach/programs/new',
        element: <RoleGuard allowedRoles={['COACH']}><CreateProgramPage /></RoleGuard>,
      },
      {
        path: '/coach/videos',
        element: <RoleGuard allowedRoles={['COACH']}><CoachVideosPage /></RoleGuard>,
      },
      {
        path: '/coach/chat',
        element: <RoleGuard allowedRoles={['COACH']}><CoachChatPage /></RoleGuard>,
      },

      // Client
      {
        path: '/client',
        element: <RoleGuard allowedRoles={['CLIENT']}><ClientDashboard /></RoleGuard>,
      },
      {
        path: '/client/profile',
        element: <RoleGuard allowedRoles={['CLIENT']}><ClientProfilePage /></RoleGuard>,
      },
      {
        path: '/client/coaches',
        element: <RoleGuard allowedRoles={['CLIENT']}><BrowseCoachesPage /></RoleGuard>,
      },
      {
        path: '/client/coaches/:id',
        element: <RoleGuard allowedRoles={['CLIENT']}><CoachDetailPage /></RoleGuard>,
      },
      {
        path: '/client/program',
        element: <RoleGuard allowedRoles={['CLIENT']}><ClientProgramPage /></RoleGuard>,
      },
      {
        path: '/client/videos',
        element: <RoleGuard allowedRoles={['CLIENT']}><ClientVideosPage /></RoleGuard>,
      },
      {
        path: '/client/chat',
        element: <RoleGuard allowedRoles={['CLIENT']}><ClientChatPage /></RoleGuard>,
      },

      // Client Marketplace
      {
        path: '/client/shop',
        element: <RoleGuard allowedRoles={['CLIENT']}><BrowseShopPage /></RoleGuard>,
      },
      {
        path: '/client/checkout',
        element: <RoleGuard allowedRoles={['CLIENT']}><CheckoutPage /></RoleGuard>,
      },
      {
        path: '/client/orders',
        element: <RoleGuard allowedRoles={['CLIENT']}><ClientOrdersPage /></RoleGuard>,
      },
      {
        path: '/client/orders/:id',
        element: <RoleGuard allowedRoles={['CLIENT']}><OrderTrackingPage /></RoleGuard>,
      },
    ],
  },

  // Redirects
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <NotFoundPage /> },
]);
