import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Command,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Sun,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalTheme } from '@/hooks/usePortalTheme';

export interface PortalNavItem<T extends string = string> {
  id: T;
  label: string;
  icon: typeof Menu;
  badge?: string | number;
}

export interface PortalNavGroup<T extends string = string> {
  group: string;
  items: PortalNavItem<T>[];
}

interface PortalShellProps<T extends string> {
  brandLabel: string;
  brandSublabel: string;
  roleBadge: string;
  userEmail: string;
  groups: PortalNavGroup<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  onSignOut: () => void;
  onOpenCommandPalette?: () => void;
  isOffline?: boolean;
  headerExtra?: ReactNode;
  children: ReactNode;
}

export function PortalShell<T extends string>({
  brandLabel,
  brandSublabel,
  roleBadge,
  userEmail,
  groups,
  activeId,
  onSelect,
  onSignOut,
  onOpenCommandPalette,
  isOffline = false,
  headerExtra,
  children,
}: PortalShellProps<T>) {
  const { theme, toggleTheme, lowDataMode, toggleLowDataMode } = usePortalTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeGroup = groups.find((g) => g.items.some((i) => i.id === activeId));
  const activeItem = activeGroup?.items.find((i) => i.id === activeId);

  const renderNavContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#DCEEFF]/12 px-4 py-4">
        {(!collapsed || isMobile) && (
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#00C8F5] to-[#0878F9]"
            />
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-[#F7FAFF]">
                {brandLabel}
              </p>
              <p className="truncate font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#00C8F5] uppercase">
                {brandSublabel}
              </p>
            </div>
          </div>
        )}
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-md border border-[#DCEEFF]/15 p-1.5 text-[#93B4D8] hover:border-[#00C8F5]/50 hover:text-[#F7FAFF]"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation sidebar"
            className="rounded-md border border-[#DCEEFF]/15 p-1.5 text-[#93B4D8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label="Workspace Navigation"
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
      >
        {groups.map((grp) => (
          <div key={grp.group}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-2.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.16em] text-[#93B4D8]/80 uppercase">
                {grp.group}
              </p>
            )}
            <div className="space-y-1">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    title={collapsed && !isMobile ? item.label : undefined}
                    onClick={() => {
                      onSelect(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium ${
                      isActive
                        ? 'bg-[#0878F9] text-[#F7FAFF] shadow-sm shadow-[#0878F9]/30'
                        : 'text-[#DCEEFF]/80 hover:bg-[#062453]/60 hover:text-[#F7FAFF]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {(!collapsed || isMobile) &&
                      item.badge !== undefined &&
                      item.badge !== 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] ${
                            isActive
                              ? 'bg-[#020817]/30 text-[#F7FAFF]'
                              : 'bg-[#062453] text-[#00C8F5]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#DCEEFF]/12 p-3">
        <Link
          to={ROUTES.HOME}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#DCEEFF]/15 px-3 py-2 text-xs text-[#93B4D8] hover:border-[#00C8F5]/40 hover:text-[#F7FAFF]"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Public Portal</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#020817] text-[#F7FAFF]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#DCEEFF]/12 bg-[#03122E] transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#020817]/75 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-[#DCEEFF]/15 bg-[#03122E]">
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#DCEEFF]/12 bg-[#020817]/92 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open workspace sidebar"
              className="rounded-md border border-[#DCEEFF]/15 p-2 text-[#DCEEFF] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="hidden font-[family-name:var(--font-mono)] text-[#93B4D8] sm:inline">
                {brandLabel}
              </span>
              {activeGroup && (
                <>
                  <span className="hidden text-[#93B4D8]/50 sm:inline">/</span>
                  <span className="hidden text-[#93B4D8] md:inline">{activeGroup.group}</span>
                </>
              )}
              {activeItem && (
                <>
                  <span className="hidden text-[#93B4D8]/50 sm:inline">/</span>
                  <span className="truncate font-semibold text-[#F7FAFF]">{activeItem.label}</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {headerExtra}

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open command palette"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/15 bg-[#03122E] px-2.5 py-1.5 text-xs text-[#93B4D8] hover:border-[#00C8F5]/50 hover:text-[#F7FAFF]"
              >
                <Command className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Quick Jump</span>
                <kbd className="hidden rounded bg-[#020817] px-1 font-[family-name:var(--font-mono)] text-[10px] md:inline">
                  Ctrl+K
                </kbd>
              </button>
            )}

            <button
              type="button"
              onClick={toggleLowDataMode}
              aria-label={lowDataMode ? 'Disable low-data mode' : 'Enable low-data mode'}
              title={lowDataMode ? 'Low-Data Mode ON' : 'Low-Data Mode OFF'}
              className={`rounded-md border p-1.5 text-xs ${
                lowDataMode || isOffline
                  ? 'border-[#00C8F5]/50 bg-[#00C8F5]/10 text-[#00C8F5]'
                  : 'border-[#DCEEFF]/15 text-[#93B4D8] hover:text-[#F7FAFF]'
              }`}
            >
              {isOffline ? (
                <WifiOff className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Wifi className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-md border border-[#DCEEFF]/15 p-1.5 text-[#93B4D8] hover:border-[#00C8F5]/50 hover:text-[#F7FAFF]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Account Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/18 bg-[#03122E] px-2.5 py-1.5 text-xs text-[#F7FAFF] hover:border-[#00C8F5]/50"
              >
                <span className="rounded bg-[#0878F9]/25 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                  {roleBadge}
                </span>
                <span className="hidden max-w-[140px] truncate text-[#DCEEFF] sm:inline">
                  {userEmail}
                </span>
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-xl border border-[#DCEEFF]/18 bg-[#03122E] p-3 shadow-xl"
                >
                  <p className="truncate text-xs font-semibold text-[#F7FAFF]">{userEmail}</p>
                  <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                    Role: {roleBadge}
                  </p>
                  <div className="mt-3 space-y-1.5 border-t border-[#DCEEFF]/12 pt-2.5">
                    <Link
                      to={ROUTES.HOME}
                      onClick={() => setAccountOpen(false)}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-[#DCEEFF] hover:bg-[#062453]/60"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Return to Public Site</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onSignOut();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-red-300 hover:bg-red-950/40"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
