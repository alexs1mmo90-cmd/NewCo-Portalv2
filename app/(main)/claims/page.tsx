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
import { Search, Filter, Plus, Download, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';

interface Claim {
  id: string;
  date: string;
  claimType: 'marketing-development-fund' | 'rebate-dispute' | 'volume-incentive' | 'co-op-advertising';
  amount: number;
  status: 'approved' | 'pending' | 'rejected' | 'submitted';
  description: string;
  dueDate: string;
}

const claims: Claim[] = [
  {
    id: 'CLM-2024-001',
    date: '2024-02-01',
    claimType: 'marketing-development-fund',
    amount: 2500.0,
    status: 'approved',
    description: 'Trade show booth and marketing materials - February event',
    dueDate: '2024-02-15',
  },
  {
    id: 'CLM-2024-002',
    date: '2024-01-28',
    claimType: 'volume-incentive',
    amount: 5000.0,
    status: 'approved',
    description: 'Q1 2024 volume achievement milestone - 500+ units sold',
    dueDate: '2024-02-10',
  },
  {
    id: 'CLM-2024-003',
    date: '2024-02-03',
    claimType: 'co-op-advertising',
    amount: 3200.0,
    status: 'pending',
    description: 'Digital marketing campaign - Regional advertising spend',
    dueDate: '2024-02-20',
  },
  {
    id: 'CLM-2024-004',
    date: '2024-01-15',
    claimType: 'rebate-dispute',
    amount: 750.0,
    status: 'submitted',
    description: 'Rebate adjustment for January order discrepancy',
    dueDate: '2024-02-08',
  },
  {
    id: 'CLM-2024-005',
    date: '2024-01-22',
    claimType: 'marketing-development-fund',
    amount: 1800.0,
    status: 'rejected',
    description: 'Training materials for partner sales team',
    dueDate: '2024-02-05',
  },
  {
    id: 'CLM-2024-006',
    date: '2024-02-02',
    claimType: 'volume-incentive',
    amount: 4200.0,
    status: 'pending',
    description: 'January 2024 volume bonus calculation',
    dueDate: '2024-02-18',
  },
];

function getClaimTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'marketing-development-fund': 'Marketing Development Fund',
    'rebate-dispute': 'Rebate Dispute',
    'volume-incentive': 'Volume Incentive',
    'co-op-advertising': 'Co-op Advertising',
  };
  return labels[type] || type;
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'submitted':
      return 'bg-blue-100 text-blue-800';
    case 'rejected':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'approved':
      return <CheckCircle className="h-5 w-5" />;
    case 'rejected':
      return <AlertCircle className="h-5 w-5" />;
    case 'pending':
    case 'submitted':
      return <Clock className="h-5 w-5" />;
    default:
      return null;
  }
}

export default function ClaimsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredClaims = claims.filter((claim) => {
    const matchesSearch =
      claim.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || claim.status === filterStatus;
    const matchesType = filterType === 'all' || claim.claimType === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalApproved = claims
    .filter((c) => c.status === 'approved')
    .reduce((sum, c) => sum + c.amount, 0);
  const totalPending = claims
    .filter((c) => c.status === 'pending' || c.status === 'submitted')
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Claims Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage your Vistex partnership claims and rebates
          </p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          New Claim
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Total Approved</p>
              <p className="text-2xl font-bold">${totalApproved.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">From {claims.filter(c => c.status === 'approved').length} claims</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
              <p className="text-2xl font-bold">${totalPending.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">From {claims.filter(c => c.status === 'pending' || c.status === 'submitted').length} claims</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Rejection Rate</p>
              <p className="text-2xl font-bold">
                {Math.round(
                  (claims.filter((c) => c.status === 'rejected').length / claims.length) * 100
                )}%
              </p>
              <p className="text-xs text-muted-foreground">
                {claims.filter((c) => c.status === 'rejected').length} rejected claims
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Claims Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle>All Claims</CardTitle>
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-xs">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by claim ID or description..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Claim Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="marketing-development-fund">Marketing Development</SelectItem>
                  <SelectItem value="volume-incentive">Volume Incentive</SelectItem>
                  <SelectItem value="co-op-advertising">Co-op Advertising</SelectItem>
                  <SelectItem value="rebate-dispute">Rebate Dispute</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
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
                  <th className="text-left py-3 px-4 font-semibold text-sm">Claim ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Description</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Amount</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Due Date</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredClaims.map((claim) => (
                  <tr key={claim.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-sm">{claim.id}</td>
                    <td className="py-3 px-4 text-sm">{claim.date}</td>
                    <td className="py-3 px-4 text-sm">{getClaimTypeLabel(claim.claimType)}</td>
                    <td className="py-3 px-4 text-sm max-w-xs">{claim.description}</td>
                    <td className="py-3 px-4 text-sm font-medium text-right">
                      ${claim.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(claim.status)}
                        <Badge className={getStatusColor(claim.status)}>
                          {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                        </Badge>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">{claim.dueDate}</td>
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
