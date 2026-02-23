'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, Plus, Download, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface Deal {
  id: string;
  dealName: string;
  account: string;
  amount: number;
  status: 'won' | 'in-progress' | 'pending' | 'lost';
  closeDate: string;
  createdDate: string;
  products: string[];
  probability: number;
}

const deals: Deal[] = [
  {
    id: 'DL-2024-001',
    dealName: 'Enterprise Xerox Phaser Fleet',
    account: 'Tech Solutions Inc',
    amount: 85000.0,
    status: 'in-progress',
    closeDate: '2024-03-15',
    createdDate: '2024-01-10',
    products: ['Xerox Phaser 7800DN', 'Xerox VersaLink C7020'],
    probability: 75,
  },
  {
    id: 'DL-2024-002',
    dealName: 'Regional Government Office Upgrade',
    account: 'State Government Agency',
    amount: 125000.0,
    status: 'in-progress',
    closeDate: '2024-04-20',
    createdDate: '2024-01-15',
    products: ['Lexmark CX942', 'Lexmark MS826de'],
    probability: 60,
  },
  {
    id: 'DL-2024-003',
    dealName: 'Healthcare Network Printers',
    account: 'Medical Systems Corp',
    amount: 45000.0,
    status: 'won',
    closeDate: '2024-02-28',
    createdDate: '2024-01-05',
    products: ['Xerox VersaLink C8045'],
    probability: 100,
  },
  {
    id: 'DL-2024-004',
    dealName: 'Law Firm Document Management',
    account: 'Attorney Services LLC',
    amount: 32000.0,
    status: 'pending',
    closeDate: '2024-03-30',
    createdDate: '2024-01-20',
    products: ['Xerox VersaLink B7030', 'Xerox ColorQube 8900'],
    probability: 45,
  },
  {
    id: 'DL-2024-005',
    dealName: 'Manufacturing Facility Overhaul',
    account: 'Industrial Systems Inc',
    amount: 95000.0,
    status: 'lost',
    closeDate: '2024-02-15',
    createdDate: '2023-12-10',
    products: ['Xerox Phaser 7800DN'],
    probability: 0,
  },
  {
    id: 'DL-2024-006',
    dealName: 'Financial Services Division Setup',
    account: 'Global Banking Corp',
    amount: 65000.0,
    status: 'in-progress',
    closeDate: '2024-03-25',
    createdDate: '2024-01-12',
    products: ['Lexmark CX725', 'Lexmark CX942'],
    probability: 80,
  },
];

export default function DealsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredDeals = deals.filter((deal) => {
    const matchesSearch =
      deal.dealName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.account.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || deal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: Deal['status']) => {
    switch (status) {
      case 'won':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'lost':
        return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  const getStatusIcon = (status: Deal['status']) => {
    switch (status) {
      case 'won':
        return <CheckCircle className="h-4 w-4" />;
      case 'in-progress':
        return <TrendingUp className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'lost':
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const totalPipeline = filteredDeals.reduce((sum, deal) => sum + deal.amount, 0);
  const wonDeals = filteredDeals.filter((d) => d.status === 'won').length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Deal Registration</h1>
        <p className="text-muted-foreground mt-1">
          Manage and track sales opportunities in the pipeline
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Pipeline</p>
              <p className="text-2xl font-bold">${(totalPipeline / 1000).toFixed(0)}k</p>
              <p className="text-xs text-muted-foreground">{filteredDeals.length} deals</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Deals Won</p>
              <p className="text-2xl font-bold text-green-600">{wonDeals}</p>
              <p className="text-xs text-muted-foreground">This period</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">
                {filteredDeals.filter((d) => d.status === 'in-progress').length}
              </p>
              <p className="text-xs text-muted-foreground">Active deals</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Avg Probability</p>
              <p className="text-2xl font-bold">
                {Math.round(
                  filteredDeals.reduce((sum, d) => sum + d.probability, 0) / Math.max(filteredDeals.length, 1)
                )}
                %
              </p>
              <p className="text-xs text-muted-foreground">Pipeline health</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle>All Deals</CardTitle>
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-xs">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by deal name, account..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="won">Won</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Plus size={16} />
                New Deal
              </Button>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download size={16} />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Deal ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Deal Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Account</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Amount</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Probability</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Close Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeals.map((deal) => (
                  <tr key={deal.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-sm">{deal.id}</td>
                    <td className="py-3 px-4 font-medium text-sm">{deal.dealName}</td>
                    <td className="py-3 px-4 text-sm">{deal.account}</td>
                    <td className="py-3 px-4 text-sm font-semibold text-right">
                      ${deal.amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${deal.probability}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-semibold w-8">{deal.probability}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">{deal.closeDate}</td>
                    <td className="py-3 px-4">
                      <Badge className={`gap-1 ${getStatusColor(deal.status)}`}>
                        {getStatusIcon(deal.status)}
                        {deal.status.charAt(0).toUpperCase() + deal.status.slice(1).replace('-', ' ')}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
