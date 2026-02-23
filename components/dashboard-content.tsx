'use client';

import { StatCard } from '@/components/stat-card';
import { OrdersTable } from '@/components/orders-table';
import { PartnerManagement } from '@/components/partner-management';
import { CatalogSection } from '@/components/catalog-section';
import { TrendChart } from '@/components/trend-chart';
import {
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
} from 'lucide-react';

export function DashboardContent() {
  return (
    <main className="flex-1 overflow-auto bg-background">
      <div className="p-6 lg:p-8">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Orders"
            value="128"
            change="+12%"
            icon={ShoppingCart}
            trend="up"
          />
          <StatCard
            title="Active Products"
            value="1,247"
            change="+8%"
            icon={Package}
            trend="up"
          />
          <StatCard
            title="Partner Accounts"
            value="34"
            change="+5%"
            icon={Users}
            trend="up"
          />
          <StatCard
            title="Revenue (MTD)"
            value="$284K"
            change="+18%"
            icon={TrendingUp}
            trend="up"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-3 mb-8">
          {/* Left Column - 2 columns */}
          <div className="lg:col-span-2 space-y-8">
            {/* Orders Section */}
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground">Recent Orders</h2>
                <p className="text-sm text-muted-foreground">From SAP Commerce Cloud</p>
              </div>
              <OrdersTable />
            </div>

            {/* Catalog Section */}
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Featured Products
                </h2>
                <p className="text-sm text-muted-foreground">
                  From SAP Commerce Cloud
                </p>
              </div>
              <CatalogSection productCount={4} filterCriteria="featured" />
            </div>
          </div>

          {/* Right Column - 1 column */}
          <div className="space-y-8">
            {/* Trend Chart */}
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Order Trends
                </h2>
                <p className="text-sm text-muted-foreground">Last 30 days</p>
              </div>
              <TrendChart />
            </div>

            {/* Partner Management - Vistex Integration */}
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Partner Management
                </h2>
                <p className="text-sm text-muted-foreground">Vistex Integration</p>
              </div>
              <PartnerManagement />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
