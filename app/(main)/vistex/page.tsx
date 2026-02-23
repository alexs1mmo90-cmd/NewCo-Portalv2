'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Award,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Filter,
  Search,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { TrendChart } from '@/components/trend-chart';

const performanceData = [
  {
    period: 'Jan',
    target: 400000,
    achieved: 450000,
  },
  {
    period: 'Feb',
    target: 420000,
    achieved: 480000,
  },
  {
    period: 'Mar',
    target: 440000,
    achieved: 520000,
  },
  {
    period: 'Apr',
    target: 460000,
    achieved: 510000,
  },
  {
    period: 'May',
    target: 480000,
    achieved: 590000,
  },
];

const partnerMetrics = [
  {
    id: 'TECH-2024-001',
    name: 'Tech Solutions Inc',
    tier: 'Gold',
    ytdSales: 1250000,
    ytdTarget: 1000000,
    ytdQuota: 125,
    complianceScore: 95,
    certifications: 8,
    topProduct: 'Xerox C7020',
    region: 'North America',
  },
  {
    id: 'TECH-2024-002',
    name: 'Enterprise Systems LLC',
    tier: 'Platinum',
    ytdSales: 2100000,
    ytdTarget: 1800000,
    ytdQuota: 117,
    complianceScore: 98,
    certifications: 12,
    topProduct: 'Lexmark CX942',
    region: 'North America',
  },
  {
    id: 'TECH-2024-003',
    name: 'Digital Innovations',
    tier: 'Silver',
    ytdSales: 650000,
    ytdTarget: 750000,
    ytdQuota: 87,
    complianceScore: 82,
    certifications: 5,
    topProduct: 'Xerox B7030',
    region: 'Europe',
  },
  {
    id: 'TECH-2024-004',
    name: 'Global Services Group',
    tier: 'Gold',
    ytdSales: 1820000,
    ytdTarget: 1600000,
    ytdQuota: 114,
    complianceScore: 91,
    certifications: 9,
    topProduct: 'Lexmark MS826',
    region: 'APAC',
  },
];

const incentivePrograms = [
  {
    programId: 'MDF-2024-Q2',
    name: 'Marketing Development Fund Q2',
    status: 'Active',
    budget: 500000,
    claimed: 285000,
    remaining: 215000,
    participatingPartners: 34,
  },
  {
    programId: 'SPIf-2024',
    name: 'Sales Performance Incentive Fund',
    status: 'Active',
    budget: 1200000,
    claimed: 756000,
    remaining: 444000,
    participatingPartners: 47,
  },
  {
    programId: 'CERT-2024',
    name: 'Certification Bonus Program',
    status: 'Pending',
    budget: 300000,
    claimed: 0,
    remaining: 300000,
    participatingPartners: 12,
  },
];

export default function VistexPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  const filteredPartners = partnerMetrics.filter((partner) => {
    const matchesSearch =
      partner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      partner.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTier = tierFilter === 'all' || partner.tier === tierFilter;
    const matchesRegion = regionFilter === 'all' || partner.region === regionFilter;
    return matchesSearch && matchesTier && matchesRegion;
  });

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Platinum':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Gold':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Silver':
        return 'bg-slate-50 text-slate-700 border-slate-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getComplianceStatus = (score: number) => {
    if (score >= 95) return { label: 'Excellent', color: 'text-green-600' };
    if (score >= 85) return { label: 'Good', color: 'text-blue-600' };
    if (score >= 75) return { label: 'Fair', color: 'text-yellow-600' };
    return { label: 'Poor', color: 'text-red-600' };
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Vistex Channel Data Management</h1>
          <p className="text-muted-foreground">
            Monitor partner performance, incentive programs, and compliance metrics
          </p>
        </div>

        {/* Executive Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Active Partners</p>
                  <p className="text-3xl font-bold mt-2">47</p>
                  <p className="text-xs text-green-600 mt-1">+3 this month</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="text-blue-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Channel Revenue (YTD)</p>
                  <p className="text-3xl font-bold mt-2">$7.2M</p>
                  <p className="text-xs text-green-600 mt-1">+18% vs last year</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-green-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Avg Compliance Score</p>
                  <p className="text-3xl font-bold mt-2">91%</p>
                  <p className="text-xs text-green-600 mt-1">Excellent health</p>
                </div>
                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="text-purple-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Active Programs</p>
                  <p className="text-3xl font-bold mt-2">2 of 3</p>
                  <p className="text-xs text-yellow-600 mt-1">1 pending launch</p>
                </div>
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Award className="text-yellow-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Channel Performance vs Target</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart data={performanceData} />
          </CardContent>
        </Card>

        {/* Incentive Programs */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Incentive Programs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {incentivePrograms.map((program) => (
              <Card key={program.programId}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{program.name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">{program.programId}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={program.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}
                    >
                      {program.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Budget Utilization</span>
                      <span className="text-sm font-bold">
                        {Math.round((program.claimed / program.budget) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(program.claimed / program.budget) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Budget</p>
                      <p className="font-bold">${program.budget.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Remaining</p>
                      <p className="font-bold text-green-600">${program.remaining.toLocaleString()}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{program.participatingPartners} partners participating</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Partner Performance Table */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Partner Performance Metrics</CardTitle>
              <Button variant="outline" size="sm">
                <Download size={16} className="mr-2" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search partners..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Tiers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="Platinum">Platinum</SelectItem>
                  <SelectItem value="Gold">Gold</SelectItem>
                  <SelectItem value="Silver">Silver</SelectItem>
                </SelectContent>
              </Select>
              <Select value={regionFilter} onValueChange={setRegionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Regions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="North America">North America</SelectItem>
                  <SelectItem value="Europe">Europe</SelectItem>
                  <SelectItem value="APAC">APAC</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold">Partner</th>
                    <th className="text-left py-3 px-4 font-semibold">Tier</th>
                    <th className="text-right py-3 px-4 font-semibold">YTD Sales</th>
                    <th className="text-right py-3 px-4 font-semibold">Quota %</th>
                    <th className="text-center py-3 px-4 font-semibold">Compliance</th>
                    <th className="text-center py-3 px-4 font-semibold">Certifications</th>
                    <th className="text-left py-3 px-4 font-semibold">Region</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPartners.map((partner) => {
                    const complianceStatus = getComplianceStatus(partner.complianceScore);
                    return (
                      <tr key={partner.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium">{partner.name}</p>
                            <p className="text-xs text-muted-foreground">{partner.id}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className={`border ${getTierColor(partner.tier)}`}>
                            {partner.tier}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold">
                          ${partner.ytdSales.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={
                              partner.ytdQuota >= 100
                                ? 'text-green-600 font-semibold'
                                : partner.ytdQuota >= 80
                                  ? 'text-yellow-600 font-semibold'
                                  : 'text-red-600 font-semibold'
                            }
                          >
                            {partner.ytdQuota}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div>
                            <p className={`font-semibold ${complianceStatus.color}`}>
                              {partner.complianceScore}%
                            </p>
                            <p className="text-xs text-muted-foreground">{complianceStatus.label}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Badge variant="secondary">{partner.certifications}</Badge>
                        </td>
                        <td className="py-3 px-4 text-left">{partner.region}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
