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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Search,
  Plus,
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  Wrench,
  Printer,
  Shield,
  Zap,
  FileText,
} from 'lucide-react';
import { useState } from 'react';

interface Device {
  id: string;
  model: string;
  serialNumber: string;
  location: string;
  installDate: string;
  status: 'active' | 'maintenance' | 'inactive';
  meterReadings: number;
  servicePlan: string;
}

interface ServicePlan {
  id: string;
  deviceId: string;
  type: 'standard' | 'premium' | 'enterprise';
  startDate: string;
  endDate: string;
  coverage: string;
  status: 'active' | 'expiring' | 'expired';
}

interface ServiceRequest {
  id: string;
  deviceId: string;
  type: 'replacement' | 'repair' | 'maintenance' | 'meter-reading';
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  date: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

const devices: Device[] = [
  {
    id: 'DEV-001',
    model: 'Xerox VersaLink C7020',
    serialNumber: 'XER-V7020-001',
    location: 'Main Office - Reception',
    installDate: '2023-06-15',
    status: 'active',
    meterReadings: 45230,
    servicePlan: 'Premium',
  },
  {
    id: 'DEV-002',
    model: 'Lexmark CX942',
    serialNumber: 'LEX-CX942-002',
    location: 'Floor 2 - Marketing',
    installDate: '2023-08-20',
    status: 'active',
    meterReadings: 38750,
    servicePlan: 'Standard',
  },
  {
    id: 'DEV-003',
    model: 'Xerox AltaLink C8045',
    serialNumber: 'XER-ALT-003',
    location: 'Floor 3 - Operations',
    installDate: '2023-05-10',
    status: 'maintenance',
    meterReadings: 62100,
    servicePlan: 'Enterprise',
  },
  {
    id: 'DEV-004',
    model: 'Lexmark MS826de',
    serialNumber: 'LEX-MS826-004',
    location: 'Floor 1 - Finance',
    installDate: '2023-11-01',
    status: 'active',
    meterReadings: 12450,
    servicePlan: 'Standard',
  },
];

const servicePlans: ServicePlan[] = [
  {
    id: 'SP-001',
    deviceId: 'DEV-001',
    type: 'premium',
    startDate: '2023-06-15',
    endDate: '2025-06-14',
    coverage: 'Parts, Labor, Toner - 24/7 Support',
    status: 'active',
  },
  {
    id: 'SP-002',
    deviceId: 'DEV-002',
    type: 'standard',
    startDate: '2023-08-20',
    endDate: '2024-08-19',
    coverage: 'Parts & Labor - Business Hours',
    status: 'expiring',
  },
  {
    id: 'SP-003',
    deviceId: 'DEV-003',
    type: 'enterprise',
    startDate: '2023-05-10',
    endDate: '2026-05-09',
    coverage: 'Full Coverage - 24/7 Priority Support',
    status: 'active',
  },
  {
    id: 'SP-004',
    deviceId: 'DEV-004',
    type: 'standard',
    startDate: '2023-11-01',
    endDate: '2024-11-01',
    coverage: 'Parts & Labor - Business Hours',
    status: 'active',
  },
];

const serviceRequests: ServiceRequest[] = [
  {
    id: 'SR-2024-001',
    deviceId: 'DEV-003',
    type: 'maintenance',
    status: 'completed',
    date: '2024-02-01',
    description: 'Scheduled preventive maintenance',
    priority: 'medium',
  },
  {
    id: 'SR-2024-002',
    deviceId: 'DEV-001',
    type: 'replacement',
    status: 'approved',
    date: '2024-02-03',
    description: 'Toner cartridge replacement',
    priority: 'low',
  },
  {
    id: 'SR-2024-003',
    deviceId: 'DEV-002',
    type: 'meter-reading',
    status: 'pending',
    date: '2024-02-04',
    description: 'Monthly meter reading submission',
    priority: 'high',
  },
  {
    id: 'SR-2024-004',
    deviceId: 'DEV-004',
    type: 'repair',
    status: 'pending',
    date: '2024-02-02',
    description: 'Paper feed issue resolution',
    priority: 'medium',
  },
];

function getStatusIcon(status: string) {
  switch (status) {
    case 'active':
    case 'completed':
    case 'approved':
      return <CheckCircle className="h-4 w-4" />;
    case 'maintenance':
    case 'pending':
    case 'expiring':
      return <Clock className="h-4 w-4" />;
    case 'inactive':
    case 'rejected':
      return <AlertCircle className="h-4 w-4" />;
    default:
      return null;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'active':
    case 'completed':
    case 'approved':
      return 'bg-green-100 text-green-800';
    case 'maintenance':
    case 'pending':
    case 'expiring':
      return 'bg-yellow-100 text-yellow-800';
    case 'inactive':
    case 'rejected':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default function PartnerCarePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('devices');

  const filteredDevices = devices.filter((device) => {
    const matchesSearch =
      device.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || device.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Partner Care</h1>
        <p className="text-muted-foreground mt-1">
          Manage your installed devices, service plans, and maintenance requests
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Devices</p>
                <p className="text-2xl font-bold">{devices.filter((d) => d.status === 'active').length}</p>
              </div>
              <Printer className="h-8 w-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Service Plans</p>
                <p className="text-2xl font-bold">{servicePlans.filter((p) => p.status === 'active').length}</p>
              </div>
              <Shield className="h-8 w-8 text-accent/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Requests</p>
                <p className="text-2xl font-bold">{serviceRequests.filter((r) => r.status === 'pending').length}</p>
              </div>
              <Zap className="h-8 w-8 text-yellow-500/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expiring Plans</p>
                <p className="text-2xl font-bold">{servicePlans.filter((p) => p.status === 'expiring').length}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="devices">Installed Devices</TabsTrigger>
          <TabsTrigger value="plans">Service Plans</TabsTrigger>
          <TabsTrigger value="requests">Service Requests</TabsTrigger>
        </TabsList>

        {/* Devices Tab */}
        <TabsContent value="devices" className="space-y-4">
          <div className="flex gap-4 items-center flex-wrap">
            <div className="flex-1 min-w-xs">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search devices..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Button className="gap-2">
              <Plus size={18} />
              Register Device
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDevices.map((device) => (
              <Card key={device.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{device.model}</CardTitle>
                      <p className="text-sm text-muted-foreground">SN: {device.serialNumber}</p>
                    </div>
                    <Badge className={getStatusColor(device.status)}>
                      {device.status.charAt(0).toUpperCase() + device.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{device.location}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Installed</p>
                      <p className="font-medium">{device.installDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Meter Readings</p>
                      <p className="font-medium">{device.meterReadings.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                      Submit Reading
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                      Service Action
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Service Plans Tab */}
        <TabsContent value="plans" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Service Plans Overview</h3>
            <Button className="gap-2">
              <Plus size={18} />
              Upgrade Plan
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Device</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Plan Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Coverage</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">End Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {servicePlans.map((plan) => {
                  const device = devices.find((d) => d.id === plan.deviceId);
                  return (
                    <tr key={plan.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-sm">{device?.model}</td>
                      <td className="py-3 px-4 text-sm capitalize">{plan.type}</td>
                      <td className="py-3 px-4 text-sm">{plan.coverage}</td>
                      <td className="py-3 px-4 text-sm">{plan.endDate}</td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(plan.status)}>
                          {plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button variant="ghost" size="sm">
                          View Details
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Service Requests Tab */}
        <TabsContent value="requests" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Service Requests</h3>
            <Button className="gap-2">
              <Plus size={18} />
              New Request
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Request ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Device</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Description</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Priority</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {serviceRequests.map((request) => {
                  const device = devices.find((d) => d.id === request.deviceId);
                  return (
                    <tr key={request.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-sm">{request.id}</td>
                      <td className="py-3 px-4 text-sm">{device?.model}</td>
                      <td className="py-3 px-4 text-sm capitalize">
                        {request.type.replace('-', ' ')}
                      </td>
                      <td className="py-3 px-4 text-sm">{request.description}</td>
                      <td className="py-3 px-4">
                        <Badge
                          className={
                            request.priority === 'high'
                              ? 'bg-red-100 text-red-800'
                              : request.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                          }
                        >
                          {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(request.status)}>
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </Badge>
                      </td>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
