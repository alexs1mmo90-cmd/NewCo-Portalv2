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
import { Search, Filter, Plus, Download, TrendingUp, Clock, CheckCircle, DollarSign } from 'lucide-react';
import { useState, useMemo } from 'react';

interface MDFClaim {
  id: string;
  date: string;
  program: string;
  description: string;
  claimAmount: number;
  approvalStatus: 'approved' | 'pending-review' | 'under-verification' | 'paid' | 'rejected';
  accrualStatus: 'accruing' | 'qualified' | 'approved' | 'paid';
  submissionDate: string;
  approvalDate?: string;
  payoutDate?: string;
  approvalPercentage: number;
}

const mdfClaims: MDFClaim[] = [
  {
    id: 'MDF-2024-001',
    date: '2024-02-01',
    program: 'Marketing Development Fund',
    description: 'Trade show booth and marketing materials - Q1 2024 event',
    claimAmount: 5000.0,
    approvalStatus: 'paid',
    accrualStatus: 'paid',
    submissionDate: '2024-02-05',
    approvalDate: '2024-02-10',
    payoutDate: '2024-02-15',
    approvalPercentage: 100,
  },
  {
    id: 'MDF-2024-002',
    date: '2024-01-15',
    program: 'Co-op Advertising Fund',
    description: 'Digital marketing campaign - Regional online advertising',
    claimAmount: 3200.0,
    approvalStatus: 'approved',
    accrualStatus: 'approved',
    submissionDate: '2024-01-20',
    approvalDate: '2024-02-02',
    payoutDate: '2024-02-18',
    approvalPercentage: 100,
  },
  {
    id: 'MDF-2024-003',
    date: '2024-02-08',
    program: 'Marketing Development Fund',
    description: 'Sales training materials and certification program',
    claimAmount: 2500.0,
    approvalStatus: 'pending-review',
    accrualStatus: 'qualified',
    submissionDate: '2024-02-08',
    approvalPercentage: 75,
  },
  {
    id: 'MDF-2024-004',
    date: '2024-01-25',
    program: 'Partner Enablement Program',
    description: 'Channel partner training webinar and materials',
    claimAmount: 1800.0,
    approvalStatus: 'under-verification',
    accrualStatus: 'accruing',
    submissionDate: '2024-01-28',
    approvalPercentage: 50,
  },
  {
    id: 'MDF-2024-005',
    date: '2024-02-03',
    program: 'Co-op Advertising Fund',
    description: 'Print media campaign - Trade publication advertising',
    claimAmount: 4200.0,
    approvalStatus: 'pending-review',
    accrualStatus: 'qualified',
    submissionDate: '2024-02-04',
    approvalPercentage: 85,
  },
  {
    id: 'MDF-2024-006',
    date: '2024-01-10',
    program: 'Marketing Development Fund',
    description: 'Email marketing campaign and collateral design',
    claimAmount: 1500.0,
    approvalStatus: 'rejected',
    accrualStatus: 'accruing',
    submissionDate: '2024-01-12',
    approvalPercentage: 0,
  },
];

interface AccrualData {
  period: string;
  amount: number;
  status: 'accruing' | 'qualified' | 'paid';
}

const accruals: AccrualData[] = [
  { period: 'Q4 2023', amount: 8500.0, status: 'paid' },
  { period: 'Q1 2024', amount: 12000.0, status: 'qualified' },
  { period: 'Q2 2024', amount: 6500.0, status: 'accruing' },
];

function getApprovalStatusColor(status: string) {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-800';
    case 'pending-review':
      return 'bg-yellow-100 text-yellow-800';
    case 'under-verification':
      return 'bg-blue-100 text-blue-800';
    case 'paid':
      return 'bg-emerald-100 text-emerald-800';
    case 'rejected':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getAccrualStatusColor(status: string) {
  switch (status) {
    case 'accruing':
      return 'bg-blue-50 border-blue-200';
    case 'qualified':
      return 'bg-amber-50 border-amber-200';
    case 'approved':
      return 'bg-green-50 border-green-200';
    case 'paid':
      return 'bg-emerald-50 border-emerald-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
}

function getAccrualStatusTextColor(status: string) {
  switch (status) {
    case 'accruing':
      return 'text-blue-700';
    case 'qualified':
      return 'text-amber-700';
    case 'approved':
      return 'text-green-700';
    case 'paid':
      return 'text-emerald-700';
    default:
      return 'text-gray-700';
  }
}

export default function MDFClaimsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [accrualFilter, setAccrualFilter] = useState('all');

  const filteredClaims = useMemo(() => {
    let results = [...mdfClaims];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        (c) =>
          c.id.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.program.toLowerCase().includes(query)
      );
    }

    if (approvalFilter !== 'all') {
      results = results.filter((c) => c.approvalStatus === approvalFilter);
    }

    if (accrualFilter !== 'all') {
      results = results.filter((c) => c.accrualStatus === accrualFilter);
    }

    return results;
  }, [searchQuery, approvalFilter, accrualFilter]);

  const totalEarned = mdfClaims.reduce((sum, c) => sum + c.claimAmount, 0);
  const totalAccrued = accruals.reduce((sum, a) => sum + a.amount, 0);
  const paidAmount = mdfClaims
    .filter((c) => c.approvalStatus === 'paid')
    .reduce((sum, c) => sum + c.claimAmount, 0);
  const pendingAmount = filteredClaims
    .filter((c) => c.approvalStatus === 'pending-review' || c.approvalStatus === 'under-verification')
    .reduce((sum, c) => sum + c.claimAmount, 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">MDF Claims & Rebate Tracking</h1>
        <p className="text-muted-foreground mt-1">
          Manage marketing development fund claims, track accruals, and monitor payouts
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalEarned.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">All-time MDF claims</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Accrued</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalAccrued.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">Across all periods</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Out</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${paidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">Completed payouts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">Under approval</p>
          </CardContent>
        </Card>
      </div>

      {/* Accrual Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Rebate Accrual Status by Period</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {accruals.map((accrual) => (
              <div
                key={accrual.period}
                className="p-4 rounded-lg border border-border bg-card"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-sm">{accrual.period}</p>
                    <Badge variant="outline" className="mt-2">
                      {accrual.status === 'accruing' ? 'Accruing' : accrual.status === 'qualified' ? 'Qualified for Payout' : 'Paid'}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">
                      ${accrual.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* MDF Claims Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>MDF Claims</CardTitle>
            <div className="flex gap-2">
              <Button className="gap-2">
                <Plus size={16} />
                New Claim
              </Button>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download size={16} />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-6 flex-wrap">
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
            <Select value={approvalFilter} onValueChange={setApprovalFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Approval Status</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending-review">Pending Review</SelectItem>
                <SelectItem value="under-verification">Under Verification</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={accrualFilter} onValueChange={setAccrualFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Accrual Status</SelectItem>
                <SelectItem value="accruing">Accruing</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Claim ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Program</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Description</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Amount</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Approval Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Accrual Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Progress</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredClaims.map((claim) => (
                  <tr
                    key={claim.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-sm">{claim.id}</td>
                    <td className="py-3 px-4 text-sm">{claim.program}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground max-w-xs truncate">
                      {claim.description}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-right">
                      ${claim.claimAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge className={getApprovalStatusColor(claim.approvalStatus)}>
                        {claim.approvalStatus === 'pending-review'
                          ? 'Pending Review'
                          : claim.approvalStatus === 'under-verification'
                            ? 'Under Verification'
                            : claim.approvalStatus.charAt(0).toUpperCase() + claim.approvalStatus.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        variant="outline"
                        className={getAccrualStatusColor(claim.accrualStatus)}
                      >
                        {claim.accrualStatus.charAt(0).toUpperCase() + claim.accrualStatus.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center">
                        <div className="w-24 bg-border rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${claim.approvalPercentage}%` }}
                          />
                        </div>
                      </div>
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

          {filteredClaims.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">
              No claims found matching your filters
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payout Lifecycle Info */}
      <Card>
        <CardHeader>
          <CardTitle>Payout Lifecycle</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4 items-start">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 flex-shrink-0">
                <span className="text-blue-700 font-semibold text-sm">1</span>
              </div>
              <div>
                <p className="font-semibold">Submission</p>
                <p className="text-sm text-muted-foreground">Partner submits MDF claim with supporting documentation</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 flex-shrink-0">
                <span className="text-blue-700 font-semibold text-sm">2</span>
              </div>
              <div>
                <p className="font-semibold">Under Verification</p>
                <p className="text-sm text-muted-foreground">NewCo validates claim documentation and eligibility</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 flex-shrink-0">
                <span className="text-yellow-700 font-semibold text-sm">3</span>
              </div>
              <div>
                <p className="font-semibold">Pending Review</p>
                <p className="text-sm text-muted-foreground">Claim awaiting final approval from finance team</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 flex-shrink-0">
                <span className="text-green-700 font-semibold text-sm">4</span>
              </div>
              <div>
                <p className="font-semibold">Approved</p>
                <p className="text-sm text-muted-foreground">Claim approved and scheduled for payout</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 flex-shrink-0">
                <span className="text-emerald-700 font-semibold text-sm">5</span>
              </div>
              <div>
                <p className="font-semibold">Paid</p>
                <p className="text-sm text-muted-foreground">Funds transferred to partner account</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
