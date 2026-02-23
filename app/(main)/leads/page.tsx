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
import { Search, Filter, Plus, Download, Mail, Phone, MapPin, Flame, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  industry: string;
  status: 'hot' | 'warm' | 'cold' | 'converted';
  score: number;
  dateAdded: string;
  lastContact: string;
  interestedProducts: string[];
}

const leads: Lead[] = [
  {
    id: 'LD-2024-001',
    companyName: 'Digital Innovations LLC',
    contactName: 'Sarah Johnson',
    email: 'sarah@digitalinnovations.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    industry: 'Technology',
    status: 'hot',
    score: 95,
    dateAdded: '2024-01-28',
    lastContact: '2024-02-02',
    interestedProducts: ['Xerox Phaser 7800DN', 'Xerox VersaLink C7020'],
  },
  {
    id: 'LD-2024-002',
    companyName: 'Enterprise Solutions Group',
    contactName: 'Michael Chen',
    email: 'm.chen@esgroup.com',
    phone: '+1 (555) 234-5678',
    location: 'New York, NY',
    industry: 'Finance',
    status: 'hot',
    score: 88,
    dateAdded: '2024-01-25',
    lastContact: '2024-02-01',
    interestedProducts: ['Lexmark CX942', 'Lexmark CX725'],
  },
  {
    id: 'LD-2024-003',
    companyName: 'Global Marketing Corp',
    contactName: 'Jessica Martinez',
    email: 'j.martinez@globalmarketing.com',
    phone: '+1 (555) 345-6789',
    location: 'Los Angeles, CA',
    industry: 'Marketing',
    status: 'warm',
    score: 72,
    dateAdded: '2024-02-01',
    lastContact: '2024-01-30',
    interestedProducts: ['Xerox VersaLink C8045'],
  },
  {
    id: 'LD-2024-004',
    companyName: 'Regional Healthcare Systems',
    contactName: 'David Wong',
    email: 'd.wong@regionalhealthcare.com',
    phone: '+1 (555) 456-7890',
    location: 'Chicago, IL',
    industry: 'Healthcare',
    status: 'warm',
    score: 65,
    dateAdded: '2024-01-30',
    lastContact: '2024-01-28',
    interestedProducts: ['Xerox VersaLink B7030', 'Lexmark MS826de'],
  },
  {
    id: 'LD-2024-005',
    companyName: 'Attorney General Services',
    contactName: 'Amanda Blake',
    email: 'a.blake@agservices.com',
    phone: '+1 (555) 567-8901',
    location: 'Washington, DC',
    industry: 'Legal',
    status: 'cold',
    score: 45,
    dateAdded: '2024-01-15',
    lastContact: '2024-01-20',
    interestedProducts: ['Xerox VersaLink C7020'],
  },
  {
    id: 'LD-2024-006',
    companyName: 'Manufacturing Excellence Inc',
    contactName: 'Robert Taylor',
    email: 'r.taylor@mfgexcellence.com',
    phone: '+1 (555) 678-9012',
    location: 'Detroit, MI',
    industry: 'Manufacturing',
    status: 'converted',
    score: 100,
    dateAdded: '2024-01-10',
    lastContact: '2024-02-02',
    interestedProducts: ['Xerox Phaser 7800DN'],
  },
];

export default function LeadsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: Lead['status']) => {
    switch (status) {
      case 'hot':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'warm':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'cold':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'converted':
        return 'bg-green-100 text-green-800 border-green-300';
    }
  };

  const getStatusIcon = (status: Lead['status']) => {
    switch (status) {
      case 'hot':
        return <Flame className="h-4 w-4" />;
      case 'warm':
        return <TrendingUp className="h-4 w-4" />;
      case 'cold':
        return <MapPin className="h-4 w-4" />;
      case 'converted':
        return <Mail className="h-4 w-4" />;
    }
  };

  const hotLeads = filteredLeads.filter((l) => l.status === 'hot').length;
  const totalScore = filteredLeads.reduce((sum, lead) => sum + lead.score, 0);
  const avgScore = filteredLeads.length > 0 ? Math.round(totalScore / filteredLeads.length) : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Sales Leads</h1>
        <p className="text-muted-foreground mt-1">
          Track and manage potential customer opportunities
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Leads</p>
              <p className="text-2xl font-bold">{filteredLeads.length}</p>
              <p className="text-xs text-muted-foreground">Active in database</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Hot Leads</p>
              <p className="text-2xl font-bold text-red-600">{hotLeads}</p>
              <p className="text-xs text-muted-foreground">Highest priority</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Avg Lead Score</p>
              <p className="text-2xl font-bold">{avgScore}</p>
              <p className="text-xs text-muted-foreground">Out of 100</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Converted</p>
              <p className="text-2xl font-bold text-green-600">
                {filteredLeads.filter((l) => l.status === 'converted').length}
              </p>
              <p className="text-xs text-muted-foreground">This period</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle>All Leads</CardTitle>
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-xs">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by company, contact..."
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
                  <SelectItem value="hot">Hot</SelectItem>
                  <SelectItem value="warm">Warm</SelectItem>
                  <SelectItem value="cold">Cold</SelectItem>
                  <SelectItem value="converted">Converted</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Plus size={16} />
                New Lead
              </Button>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download size={16} />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => (
                <div key={lead.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div>
                      <p className="text-sm font-semibold">{lead.companyName}</p>
                      <p className="text-xs text-muted-foreground">{lead.contactName}</p>
                      <Badge className="mt-2 text-xs">{lead.industry}</Badge>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <a href={`mailto:${lead.email}`} className="text-primary hover:underline">
                          {lead.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{lead.phone}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{lead.location}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold mb-1">Lead Score</p>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${lead.score}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{lead.score}/100</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold mb-2">Status</p>
                      <Badge className={`gap-1 ${getStatusColor(lead.status)}`}>
                        {getStatusIcon(lead.status)}
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                      <Button variant="ghost" size="sm">
                        Convert
                      </Button>
                    </div>
                  </div>
                  {lead.interestedProducts.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Interested Products:</p>
                      <div className="flex gap-2 flex-wrap">
                        {lead.interestedProducts.map((product) => (
                          <Badge key={product} variant="secondary" className="text-xs">
                            {product}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No leads found matching your criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
