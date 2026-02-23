'use client';

import { Button } from '@/components/ui/button';
import { Users, Award, TrendingUp, AlertCircle } from 'lucide-react';

const partners = [
  {
    name: 'TechVendor Inc.',
    tier: 'Gold',
    ytdSales: '$156,000',
    status: 'Active',
    icon: Award,
  },
  {
    name: 'Global Distributing',
    tier: 'Silver',
    ytdSales: '$89,500',
    status: 'Active',
    icon: Users,
  },
  {
    name: 'Enterprise Solutions',
    tier: 'Bronze',
    ytdSales: '$34,200',
    status: 'At Risk',
    icon: AlertCircle,
  },
];

export function PartnerManagement() {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Top Partners</h3>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Vistex-managed partnership tiers</p>
      </div>

      {/* Partners List */}
      <div className="divide-y divide-border">
        {partners.map((partner) => (
          <div
            key={partner.name}
            className="px-6 py-4 hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-secondary/10 p-2">
                  <partner.icon className="h-4 w-4 text-secondary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">
                    {partner.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{partner.tier} Tier</p>
                </div>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  partner.status === 'Active'
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-yellow-500/10 text-yellow-400'
                }`}
              >
                {partner.status}
              </span>
            </div>
            <p className="text-sm font-bold text-foreground">
              YTD Sales: {partner.ytdSales}
            </p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-card px-6 py-4">
        <Button variant="outline" className="w-full bg-transparent">
          Manage All Partners
        </Button>
      </div>

      {/* Integration Info */}
      <div className="bg-primary/5 border-t border-primary/20 px-6 py-3 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground mb-1">Vistex Integration</p>
        <p>
          Partner data, tier management, and compliance tracking powered by Vistex
        </p>
      </div>
    </div>
  );
}
