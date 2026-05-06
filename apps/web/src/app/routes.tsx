import { createBrowserRouter } from 'react-router';
import { AuthGuard } from '@/app/auth/AuthGuard';
import { RoleGuard } from '@/app/auth/RoleGuard';
import { DashboardLayout } from '@/app/components/DashboardLayout';
import { AdsList } from '@/app/pages/AdsList';
import { CustomersList } from '@/app/pages/CustomersList';
import { LocationsPage } from '@/app/pages/LocationsPage';
import { LoginPage } from '@/app/pages/LoginPage';
import { MenusList } from '@/app/pages/MenusList';
import { OffersList } from '@/app/pages/OffersList';
import { Overview } from '@/app/pages/Overview';
import { RestaurantForm } from '@/app/pages/RestaurantForm';
import { RestaurantsList } from '@/app/pages/RestaurantsList';
import { SettingsPage } from '@/app/pages/SettingsPage';
import { UsersList } from '@/app/pages/UsersList';
import { PricingPlansPage } from '@/app/pages/PricingPlansPage';
import { SupportTicketsPage } from '@/app/pages/SupportTicketsPage';
import { PartnerApplicationsPage } from '@/app/pages/PartnerApplicationsPage';

export const router = createBrowserRouter([
  { path: '/login', Component: LoginPage },
  {
    path: '/',
    Component: AuthGuard,
    children: [
      {
        Component: DashboardLayout,
        children: [
          { index: true, Component: Overview },
          { path: 'restaurants', Component: RestaurantsList },
          { path: 'restaurants/new', Component: RestaurantForm },
          { path: 'menus', Component: MenusList },
          {
            Component: () => <RoleGuard allowedRoles={['SUPER_ADMIN']} />,
            children: [
              { path: 'users', Component: UsersList },
              { path: 'customers', Component: CustomersList },
              { path: 'pricing-plans', Component: PricingPlansPage },
              { path: 'support-tickets', Component: SupportTicketsPage },
              { path: 'partner-applications', Component: PartnerApplicationsPage },
            ],
          },
          { path: 'offers', Component: OffersList },
          { path: 'ads', Component: AdsList },
          { path: 'locations', Component: LocationsPage },
          { path: 'settings', Component: SettingsPage },
        ],
      },
    ],
  },
]);
