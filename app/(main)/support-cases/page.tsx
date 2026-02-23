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
import { Search, Plus, Clock, AlertCircle, CheckCircle, Printer } from 'lucide-react';
import { useState } from 'react';

interface SupportCase {
  id: string;
  title: string;
  description: string;
  device: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'critical' | 'high' | 'medium' | 'low';
  slaHours: number;
  hoursElapsed: number;
  contractCoverage: 'premium-24/7' | 'business-hours' | 'standard';
  createdDate: string;
  targetResolution: string;
  assignedTech: string;
}

const supportCases: SupportCase[] = [
  {
    id: 'SUP-2024-001',
    title: 'Device Not Printing Color Documents',
    description: 'Xerox VersaLink C7020 unable to print color documents, black & white works fine',
    device: 'XER-C7020-001',
    status: 'in-progress',
    priority: 'high',
    slaHours: 4,
    hoursElapsed: 2,
    contractCoverage: 'premium-24/7',
    createdDate: '2024-02-03 09:30 AM',
    targetResolution: '2024-02-03 01:30 PM',
    assignedTech: 'James Rodriguez',
  },
  {
    id: 'SUP-2024-002',
    title: 'Toner Replacement Required',
    description: 'Black toner cartridge needs replacement on Lexmark MS826de',
    device: 'LEX-MS826-002',
    status: 'open',
    priority: 'medium',
    slaHours: 8,
    hoursElapsed: 1.5,
    contractCoverage: 'business-hours',
    createdDate: '2024-02-03 08:00 AM',
    targetResolution: '2024-02-03 04:00 PM',
    assignedTech: 'Pending Assignment',
  },
  {
    id: 'SUP-2024-003',
    title: 'Paper Feed Error Messages',
    description: 'Xerox AltaLink C8045 showing paper feed errors despite successful feed attempts',
    device: 'XER-C8045-001',
    status: 'resolved',
    priority: 'high',
    slaHours: 4,
    hoursElapsed: 3,
    contractCoverage: 'premium-24/7',
    createdDate: '2024-02-02 03:15 PM',
    targetResolution: '2024-02-02 07:15 PM',
    assignedTech: 'Sarah Chen',
  },
  {
    id: 'SUP-2024-004',
    title: 'Network Connectivity Issue',
    description: 'Device unable to connect to network printer queue after system update',
    device: 'XER-7800-001',
    status: 'closed',
    priority: 'critical',
    slaHours: 2,
    hoursElapsed: 1.5,
    contractCoverage: 'premium-24/7',
    createdDate: '2024-02-01 11:00 AM',
    targetResolution: '2024-02-01 01:00 PM',
    assignedTech: 'Michael Torres',
  },
  {
    id: 'SUP-2024-005',
    title: 'Maintenance Kit Installation',
    description: 'Request for maintenance kit installation and device calibration',
    device: 'LEX-CX725-001',
    status: 'open',
    priority: 'low',
    slaHours: 24,
    hoursElapsed: 5,
    contractCoverage: 'standard',
    createdDate: '2024-02-03 02:00 PM',
    targetResolution: '2024-02-04 02:00 PM',
    assignedTech: 'Pending Assignment',
  },
  {
    id: 'SUP-2024-006',
    title: 'Meter Reading Verification',
    description: 'Need to verify meter reading discrepancy for billing purposes',
    device: 'LEX-CX942-001',
    status: 'in-progress',
    priority: 'medium',
    slaHours: 8,
    hoursElapsed: 3,
    contractCoverage: 'business-hours',
    createdDate: '2024-02-03 10:30 AM',
    targetResolution: '2024-02-03 06:30 PM',
    assignedTech: 'Emma Watson',
  },
];

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'critical':
      return 'bg-red-100 text-red-800';
    case 'high':
      return 'bg-orange-100 text-orange-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'low':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'open':
      return 'bg-blue-100 text-blue-800';
    case 'in-progress':
      return 'bg-purple-100 text-purple-800';
    case 'resolved':
      return 'bg-green-100 text-green-800';
    case 'closed':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getContractLabel(coverage: string): string {
  const labels: Record<string, string> = {
    'premium-24/7': 'Premium 24/7',
    'business-hours': 'Business Hours',
    'standard': 'Standard',
  };
  return labels[coverage] || coverage;
}

function getSLAStatus(hoursElapsed: number, slaHours: number): { percentage: number; color: string } {
  const percentage = (hoursElapsed / slaHours) * 100;
  if (percentage >= 90) {
    return { percentage: Math.min(100, percentage), color: 'bg-red-500' };
  } else if (percentage >= 75) {
    return { percentage, color: 'bg-orange-500' };
  } else {
    return { percentage, color: 'bg-green-500' };
  }
}

export default function SupportCasesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const filteredCases = supportCases.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.device.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || c.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const caseStats = {
    total: supportCases.length,
    open: supportCases.filter((c) => c.status === 'open').length,
    critical: supportCases.filter((c) => c.priority === 'critical').length,
    avgResolutionTime: '3.2 hours',
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Support Cases</h1>
        <p className="text-muted-foreground mt-1">
          Manage support tickets with SLA tracking and device context
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{caseStats.total}</div>
            <p className="text-sm text-muted-foreground">Total Cases</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{caseStats.open}</div>
            <p className="text-sm text-muted-foreground">Open Cases</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{caseStats.critical}</div>
            <p className="text-sm text-muted-foreground">Critical Priority</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{caseStats.avgResolutionTime}</div>
            <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <div className="flex gap-4 items-center flex-wrap">
        <div className="flex-1 min-w-xs">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by case ID, title, or device..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Button className="gap-2">
          <Plus size={16} />
          New Support Case
        </Button>
      </div>

      {/* Cases Table */}
      <Card>
        <CardHeader>
          <CardTitle>Support Cases</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Case ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Device</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Priority</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Contract</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">SLA Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Assigned To</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((caseItem) => {
                  const slaStatus = getSLAStatus(caseItem.hoursElapsed, caseItem.slaHours);
                  return (
                    <tr
                      key={caseItem.id}
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium text-sm">{caseItem.id}</td>
                      <td className="py-3 px-4 text-sm">{caseItem.title}</td>
                      <td className="py-3 px-4 text-sm">{caseItem.device}</td>
                      <td className="py-3 px-4">
                        <Badge className={getPriorityColor(caseItem.priority)}>
                          {caseItem.priority.charAt(0).toUpperCase() + caseItem.priority.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm">{getContractLabel(caseItem.contractCoverage)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full ${slaStatus.color}`}
                              style={{ width: `${slaStatus.percentage}%` }}
                            />
                          </div>
                          <span className="text-xs whitespace-nowrap">
                            {caseItem.hoursElapsed}/{caseItem.slaHours}h
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(caseItem.status)}>
                          {caseItem.status === 'in-progress' ? 'In Progress' : caseItem.status.charAt(0).toUpperCase() + caseItem.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm">{caseItem.assignedTech}</td>
                      <td className="py-3 px-4 text-center">
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredCases.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">
              No support cases found. Try adjusting your filters.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
