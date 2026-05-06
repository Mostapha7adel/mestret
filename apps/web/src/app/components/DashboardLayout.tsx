import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import {
  Bell,
  BookOpen,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Search,
  Settings,
  Ticket,
  User,
  Users as UsersIcon,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '@/app/auth/AuthContext';
import { notificationsApi } from '@/app/lib/api';
import { getAccessToken } from '@/app/lib/token';
import type { NotificationItem, RoleName } from '@/app/types';

const navigation = [
  { name: 'نظرة عامة', href: '/', icon: LayoutDashboard },
  { name: 'إدارة المطاعم والكافيهات', href: '/restaurants', icon: Utensils },
  { name: 'إدارة المنيو', href: '/menus', icon: BookOpen },
  { name: 'المستخدمين', href: '/users', icon: UsersIcon, adminOnly: true },
  { name: 'العملاء', href: '/customers', icon: UsersIcon, adminOnly: true },
  { name: 'باقات التسعير', href: '/pricing-plans', icon: Ticket, adminOnly: true },
  { name: 'طلبات الانضمام', href: '/partner-applications', icon: UsersIcon, adminOnly: true },
  { name: 'الدعم الفني', href: '/support-tickets', icon: Bell, adminOnly: true },
  { name: 'العروض والكوبونات', href: '/offers', icon: Ticket },
  { name: 'الإعلانات والترويج', href: '/ads', icon: Megaphone },
  { name: 'الخريطة والمواقع', href: '/locations', icon: MapPin },
  { name: 'الإعدادات', href: '/settings', icon: Settings },
];

function isSuperAdmin(role?: RoleName) {
  return role === 'SUPER_ADMIN';
}

function roleLabel(role?: RoleName) {
  if (role === 'SUPER_ADMIN') return 'سوبر أدمن';
  if (role === 'ADMIN') return 'مشرف عام';
  return 'مدير مطعم/كافيه';
}

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();

  const items = useMemo(
    () => navigation.filter((item) => !item.adminOnly || isSuperAdmin(user?.role)),
    [user?.role],
  );

  useEffect(() => {
    let mounted = true;

    async function loadNotifications() {
      if (!getAccessToken()) {
        if (!mounted) return;
        setNotifications([]);
        setUnreadCount(0);
        return;
      }
      try {
        const summary = await notificationsApi.summary(8);
        if (!mounted) return;
        setNotifications(summary.items);
        setUnreadCount(summary.unreadCount);
      } catch {
        if (!mounted) return;
        setNotifications([]);
        setUnreadCount(0);
      }
    }

    void loadNotifications();
    const timer = window.setInterval(() => {
      void loadNotifications();
    }, 60000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`
        fixed inset-y-0 right-0 z-50 w-64 bg-white border-l border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}
      `}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200">
          <span className="text-xl font-bold text-indigo-600">لوحة تحكم المنصة</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {items.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              end={item.href === '/'}
              className={({ isActive }) => `
                flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}
              `}
            >
              <item.icon className="h-5 w-5 ml-3 opacity-75" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="h-16 flex-shrink-0 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden -ml-2 p-2 text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-1.5 ml-4">
              <Search className="h-4 w-4 text-gray-400 ml-2" />
              <input
                type="text"
                placeholder="ابحث في لوحة التحكم..."
                className="bg-transparent border-none focus:outline-none text-sm text-gray-700 w-64"
              />
            </div>
          </div>
          <div className="flex items-center space-x-reverse space-x-3">
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((prev) => !prev)}
                className="text-gray-500 hover:text-gray-700 relative p-1"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -left-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute top-8 left-0 z-50 w-80 rounded-xl border border-gray-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <p className="text-sm font-semibold text-gray-900">الإشعارات</p>
                    <button
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      إغلاق
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-sm text-gray-500">لا توجد إشعارات حالياً.</p>
                    ) : (
                      <ul className="divide-y divide-gray-100">
                        {notifications.map((item) => (
                          <li key={item.id} className="px-4 py-3 text-right">
                            <p className="text-sm font-medium text-gray-900">{item.title}</p>
                            <p className="mt-1 text-xs text-gray-600">{item.description}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
              <User className="h-5 w-5" />
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{user?.fullName}</p>
              <p className="text-xs text-gray-500">{roleLabel(user?.role)}</p>
            </div>
            <button
              onClick={() => void logout()}
              className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              خروج
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
