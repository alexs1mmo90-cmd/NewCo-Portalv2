'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, Plus, Mail, Phone, AlertCircle, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface OrgUser {
  name: string;
  uid: string;
  active: boolean;
  customerId: string;
  email: string;
  firstName: string;
  lastName: string;
  displayUid: string;
  defaultAddress?: {
    phone?: string;
  };
  orgUnit: {
    name: string;
    uid: string;
    active: boolean;
  };
  roles: string[];
  title?: string;
}

interface OrgUsersResponse {
  users: OrgUser[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalPages: number;
    totalResults: number;
  };
}

// Assign tier based on roles - admins get gold, approvers get silver, rest get bronze
function getUserTier(roles: string[]): 'gold' | 'silver' | 'bronze' {
  if (roles.includes('b2badmingroup')) return 'gold';
  if (roles.includes('b2bapprovergroup')) return 'silver';
  return 'bronze';
}

const getStatusColor = (active: boolean) => {
  return active
    ? 'bg-green-100 text-green-800'
    : 'bg-gray-100 text-gray-800';
};

const getTierColor = (tier: 'gold' | 'silver' | 'bronze') => {
  switch (tier) {
    case 'gold':
      return 'bg-yellow-100 text-yellow-800';
    case 'silver':
      return 'bg-gray-200 text-gray-800';
    case 'bronze':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

function UsersTableSkeleton() {
  return (
    <tbody>
      {[...Array(5)].map((_, i) => (
        <tr key={i} className="border-b border-border">
          <td className="py-3 px-4"><Skeleton className="h-4 w-32" /></td>
          <td className="py-3 px-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
          </td>
          <td className="py-3 px-4"><Skeleton className="h-6 w-16" /></td>
          <td className="py-3 px-4"><Skeleton className="h-6 w-16" /></td>
          <td className="py-3 px-4"><Skeleton className="h-4 w-32" /></td>
          <td className="py-3 px-4"><Skeleton className="h-8 w-16" /></td>
        </tr>
      ))}
    </tbody>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<OrgUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/commerce/users/current/orgCustomers?pageSize=50&lang=en&curr=EUR`
        );

        if (response.ok) {
          const data: OrgUsersResponse = await response.json();
          setUsers(data.users || []);
        } else if (response.status === 401) {
          setError('Please sign in to view organization users');
        } else {
          const errorData = await response.json();
          setError(errorData.error || 'Failed to load users');
        }
      } catch (err) {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Filter users based on search and filters
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchTerm === '' ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && user.active) ||
      (statusFilter === 'inactive' && !user.active);

    const tier = getUserTier(user.roles);
    const matchesTier = tierFilter === 'all' || tierFilter === tier;

    return matchesSearch && matchesStatus && matchesTier;
  });

  const activeCount = users.filter((u) => u.active).length;
  const goldCount = users.filter((u) => getUserTier(u.roles) === 'gold').length;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Organization Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage users in your organization
          </p>
        </div>
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">{error}</p>
              <Link href="/auth/signin">
                <Button className="mt-4">Sign In</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Organization Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage users in your organization
          </p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          New User
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? <Skeleton className="h-9 w-12 mx-auto" /> : users.length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? <Skeleton className="h-9 w-12 mx-auto" /> : activeCount}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Gold Tier</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? <Skeleton className="h-9 w-12 mx-auto" /> : goldCount}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Org Units</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? (
                  <Skeleton className="h-9 w-12 mx-auto" />
                ) : (
                  new Set(users.map((u) => u.orgUnit?.uid)).size
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle>All Users</CardTitle>
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-xs">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="bronze">Bronze</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Filter size={16} />
                More Filters
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Contact
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Tier
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Organization Unit
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">
                    Action
                  </th>
                </tr>
              </thead>
              {loading ? (
                <UsersTableSkeleton />
              ) : (
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted-foreground">
                        <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        No users found
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const tier = getUserTier(user.roles);
                      return (
                        <tr
                          key={user.uid}
                          className="border-b border-border hover:bg-muted/50 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-xs text-muted-foreground">{user.customerId}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Mail size={14} className="text-muted-foreground" />
                                <span>{user.email}</span>
                              </div>
                              {user.defaultAddress?.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone size={14} className="text-muted-foreground" />
                                  <span>{user.defaultAddress.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getTierColor(tier)}>
                              {tier.charAt(0).toUpperCase() + tier.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(user.active)}>
                              {user.active ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm">
                            {user.orgUnit?.name || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              )}
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
