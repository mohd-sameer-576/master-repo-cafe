import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import * as Icons from 'lucide-react';
import {
  LogOut,
  Menu,
  Moon,
  Sun,
  Wifi,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  Palette,
} from 'lucide-react';
import { navigationConfig } from '@/config/business/navigation.config';
import { businessConfig } from '@/config/business/business.config';
import { isModuleEnabled } from '@/config/business/features.config';
import { components } from '@/config/theme/components';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

export function AppLayout() {
  const { user, logout, backendModules } = useAuth();
  const { themeId, setThemeId, availableThemes, currentTheme, toggleDarkMode, allowSwitch } = useTheme();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const filteredGroups = navigationConfig
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.roles && user?.role && !item.roles.includes(user.role)) return false;
        if (!item.module) return true;
        const fe = isModuleEnabled(item.module);
        const be = backendModules ? backendModules[item.module] !== false : true;
        return fe && be;
      }),
    }))
    .filter((group) => group.items.length > 0);

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-[var(--header-height)] items-center justify-between border-b border-[var(--color-border)] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <img
            src={businessConfig.logoUrl}
            alt={businessConfig.businessName}
            className="h-8 w-8 rounded-[var(--radius-sm)] object-contain shrink-0"
          />
          {(!collapsed || isMobile) && (
            <div className="truncate">
              <p className="text-sm font-bold text-[var(--color-text-primary)] truncate">
                {businessConfig.shortName || businessConfig.businessName}
              </p>
              <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                {businessConfig.businessType}
              </p>
            </div>
          )}
        </div>
        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-[var(--radius-sm)] p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {filteredGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            {(!collapsed || isMobile) && (
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                {group.group}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = Icons[item.icon] || Icons.Circle;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  onClick={() => isMobile && setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      components.sidebar.item,
                      isActive ? components.sidebar.itemActive : components.sidebar.itemInactive,
                      collapsed && !isMobile && 'justify-center px-2'
                    )
                  }
                  title={collapsed && !isMobile ? item.label : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="border-t border-[var(--color-border)] p-3">
        <div className={cn('flex items-center gap-2.5', collapsed && !isMobile && 'justify-center')}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-[var(--color-primary-foreground)]">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">{user?.name}</p>
              <p className="truncate text-[11px] capitalize text-[var(--color-text-muted)]">{user?.role}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--color-main-background)]">
      {/* Desktop Sidebar */}
      <aside
        style={{ width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)' }}
        className={cn(
          'hidden md:block shrink-0 transition-all duration-200',
          components.sidebar.container
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.15 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              className={cn(
                'fixed inset-y-0 left-0 z-50 w-64 md:hidden',
                components.sidebar.container
              )}
            >
              <SidebarContent isMobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex h-[var(--header-height)] shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-header-background)] px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-sm font-semibold text-[var(--color-header-foreground)] hidden sm:block">
              {businessConfig.businessName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Network Status */}
            <div
              className={cn(
                'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                isOnline
                  ? 'bg-[var(--color-success-bg)] text-[var(--color-success-fg)]'
                  : 'bg-[var(--color-warning-bg)] text-[var(--color-warning-fg)]'
              )}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline Mode'}</span>
            </div>

            {/* Theme Switcher */}
            {allowSwitch && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowThemeMenu((s) => !s)}
                  title="Switch theme"
                >
                  <Palette className="h-4 w-4" />
                </Button>
                {showThemeMenu && (
                  <div className={cn('absolute right-0 mt-2 w-48', components.dropdown.content)}>
                    {availableThemes.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setThemeId(t.id);
                          setShowThemeMenu(false);
                        }}
                        className={cn(
                          components.dropdown.item,
                          'w-full justify-between',
                          themeId === t.id && 'font-semibold text-[var(--color-primary)]'
                        )}
                      >
                        <span>{t.name}</span>
                        {themeId === t.id && <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              title="Toggle light/dark mode"
            >
              {currentTheme.mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-[var(--spacing-page)]">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.18 }}
            className="mx-auto max-w-[1440px]"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
