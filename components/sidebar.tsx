'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { LayoutDashboard, ShoppingCart, Package, Users, BarChart3, Settings, HelpCircle, LogOut, User, Building2, FileText, TrendingUp, Flame, Wrench, UserSquare as AlertSquare, DollarSign, CreditCard, Network, ChevronDown } from 'lucide-react';

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href?: string;
  badge?: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Package, label: 'Catalog', href: '/catalog' },
  { icon: ShoppingCart, label: 'Shopping Cart', href: '/cart' },
  { icon: ShoppingCart, label: 'Orders', href: '/orders', badge: '5' },
  { icon: Users, label: 'Accounts', href: '/accounts' },
  { icon: FileText, label: 'Claims', href: '/claims' },
  { icon: DollarSign, label: 'MDF Claims', href: '/mdf-claims' },
  { icon: CreditCard, label: 'Billing & Payments', href: '/billing' },
  { icon: AlertSquare, label: 'Support Cases', href: '/support-cases' },
  { icon: Wrench, label: 'Partner Care', href: '/partner-care' },
  { icon: TrendingUp, label: 'Deal Registration', href: '/deals' },
  { icon: Flame, label: 'Sales Leads', href: '/leads' },
  { icon: Network, label: 'Vistex Channel Data', href: '/vistex' },
  {
    icon: Package,
    label: 'Ship & Debit',
    children: [
      { icon: FileText, label: 'Deal Registration', href: '/ship-debit/deal-registration' },
      { icon: FileText, label: 'Claims Management', href: '/ship-debit/claims-management' },
      { icon: DollarSign, label: 'Marketing Funds', href: '/ship-debit/marketing-funds' },
    ],
  },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
];

const userMenuItems = [
  { icon: User, label: 'My Account', href: '/my-account' },
  { icon: Building2, label: 'Manage Company', href: '/manage-company' },
];

const bottomItems = [
  { icon: Settings, label: 'Settings', href: '#' },
  { icon: HelpCircle, label: 'Support', href: '#' },
  { icon: LogOut, label: 'Logout', href: '#' },
];

function MenuItemComponent({
  item,
  pathname,
  expandedItems,
  toggleItem,
}: {
  item: MenuItem;
  pathname: string;
  expandedItems: Set<string>;
  toggleItem: (label: string) => void;
}) {
  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedItems.has(item.label);
  const isActive = item.href && pathname === item.href;
  const isChildActive = hasChildren && item.children.some((child) => pathname === child.href);

  if (hasChildren) {
    return (
      <div key={item.label}>
        <button
          onClick={() => toggleItem(item.label)}
          className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
            isExpanded || isChildActive
              ? 'bg-primary/20 text-primary'
              : 'text-sidebar-foreground hover:bg-sidebar-accent/10'
          }`}
        >
          <item.icon className="h-5 w-5" />
          <span className="flex-1 text-left">{item.label}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          />
        </button>
        {isExpanded && (
          <div className="ml-6 mt-1 space-y-1 border-l border-sidebar-border pl-3">
            {item.children.map((child) => (
              <Link
                key={child.label}
                href={child.href!}
                className={`w-full flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === child.href
                    ? 'bg-primary/20 text-primary'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/10'
                }`}
              >
                <child.icon className="h-4 w-4" />
                <span className="flex-1 text-left">{child.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      key={item.label}
      href={item.href!}
      className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
        isActive
          ? 'bg-primary/20 text-primary'
          : 'text-sidebar-foreground hover:bg-sidebar-accent/10'
      }`}
    >
      <item.icon className="h-5 w-5" />
      <span className="flex-1 text-left">{item.label}</span>
      {item.badge && (
        <span className="rounded-full bg-accent px-2 py-1 text-xs font-semibold text-accent-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleItem = (label: string) => {
    const newSet = new Set(expandedItems);
    if (newSet.has(label)) {
      newSet.delete(label);
    } else {
      newSet.add(label);
    }
    setExpandedItems(newSet);
  };

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b border-sidebar-border p-6">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <span className="text-sm font-bold text-primary-foreground">NC</span>
        </div>
        <div>
          <h2 className="font-bold text-sidebar-foreground">NewCo</h2>
          <p className="text-xs text-muted-foreground">Partner Portal</p>
        </div>
      </div>

      {/* Main Menu */}
      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-4 text-xs font-semibold uppercase text-muted-foreground">Menu</p>
        <div className="space-y-2">
          {menuItems.map((item) => (
            <MenuItemComponent
              key={item.label}
              item={item}
              pathname={pathname}
              expandedItems={expandedItems}
              toggleItem={toggleItem}
            />
          ))}
        </div>
        {/* User Menu */}
        <p className="mb-4 mt-8 text-xs font-semibold uppercase text-muted-foreground">Account</p>
        <div className="space-y-2">
          {userMenuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary/20 text-primary'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/10'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="flex-1 text-left">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Menu */}
      <div className="space-y-2 border-t border-sidebar-border p-4">
        {bottomItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="w-full flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/10 transition-colors"
          >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
