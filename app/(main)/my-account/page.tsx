'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Mail, Building2, Shield, Globe, Coins, Save, Edit2, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';

interface OrgUser {
  uid: string;
  name: string;
  firstName: string;
  lastName: string;
  displayUid: string;
  email: string;
  title?: string;
  titleCode?: string;
  customerId: string;
  active: boolean;
  currency: {
    isocode: string;
    name: string;
    symbol: string;
  };
  language: {
    isocode: string;
    name: string;
    nativeName: string;
  };
  orgUnit: {
    uid: string;
    name: string;
    active: boolean;
  };
  roles: string[];
  approvers?: Array<{ uid: string; name: string }>;
}

const roleDisplayNames: Record<string, string> = {
  'b2bcustomergroup': 'Customer',
  'b2badmingroup': 'Administrator',
  'b2bapprovergroup': 'Approver',
  'b2bmanagergroup': 'Manager',
  'unitorderviewergroup': 'Order Viewer',
};

function getRoleDisplayName(role: string): string {
  return roleDisplayNames[role] || role.replace(/group$/i, '').replace(/^b2b/i, '');
}

function ProfileSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 mt-2" />
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6 pb-6 border-b">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function MyAccountPage() {
  const [isEditing, setIsEditing] = useState(false);
  const [userProfile, setUserProfile] = useState<OrgUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    async function fetchUserProfile() {
      try {
        const response = await fetch('/api/commerce/orgUsers/current?fields=FULL');
        if (response.ok) {
          const data = await response.json();
          setUserProfile(data);
        } else if (response.status === 401) {
          setError('Please sign in to view your account');
        } else {
          const errorData = await response.json();
          setError(errorData.error || 'Failed to load profile');
        }
      } catch (err) {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    }

    fetchUserProfile();
  }, []);

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error || !userProfile) {
    return (
      <div className="p-6 space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold">My Account</h1>
          <p className="text-muted-foreground mt-1">
            Manage your personal account settings and preferences
          </p>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <User size={48} className="mx-auto text-muted-foreground mb-4" />
            <p className="text-lg text-muted-foreground">{error || 'Unable to load profile'}</p>
            {!isAuthenticated && (
              <Button className="mt-4" asChild>
                <a href="/auth/signin">Sign In</a>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = `${userProfile.firstName?.[0] || ''}${userProfile.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">My Account</h1>
        <p className="text-muted-foreground mt-1">
          Manage your personal account settings and preferences
        </p>
      </div>

      {/* Profile Information */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Profile Information</CardTitle>
          <Button
            variant={isEditing ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
            className="gap-2"
          >
            {isEditing ? (
              <>
                <Save size={16} />
                Save Changes
              </>
            ) : (
              <>
                <Edit2 size={16} />
                Edit Profile
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6 pb-6 border-b border-border">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-primary">{initials}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {userProfile.title} {userProfile.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                Customer ID: {userProfile.customerId}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={userProfile.active ? 'default' : 'secondary'}>
                  {userProfile.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={userProfile.firstName}
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={userProfile.lastName}
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail size={16} />
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={userProfile.email}
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="uid" className="flex items-center gap-2">
                <User size={16} />
                User ID
              </Label>
              <Input
                id="uid"
                value={userProfile.displayUid}
                disabled
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={userProfile.title || '-'}
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerId">Customer ID</Label>
              <Input
                id="customerId"
                value={userProfile.customerId}
                disabled
                className="bg-muted/50"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Organization Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 size={20} />
            Organization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Organization Name</Label>
              <Input
                value={userProfile.orgUnit.name}
                disabled
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label>Organization ID</Label>
              <Input
                value={userProfile.orgUnit.uid}
                disabled
                className="bg-muted/50"
              />
            </div>
          </div>
          <div className="pt-4 border-t border-border">
            <Label className="flex items-center gap-2 mb-3">
              <Shield size={16} />
              Roles & Permissions
            </Label>
            <div className="flex flex-wrap gap-2">
              {userProfile.roles.map((role) => (
                <Badge key={role} variant="outline" className="text-sm">
                  {getRoleDisplayName(role)}
                </Badge>
              ))}
            </div>
          </div>
          {userProfile.approvers && userProfile.approvers.length > 0 && (
            <div className="pt-4 border-t border-border">
              <Label className="flex items-center gap-2 mb-3">
                <Users size={16} />
                Approvers
              </Label>
              <div className="flex flex-wrap gap-2">
                {userProfile.approvers.map((approver) => (
                  <Badge key={approver.uid} variant="secondary">
                    {approver.name || approver.uid}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Globe size={16} />
                Preferred Language
              </Label>
              <Select disabled={!isEditing} value={userProfile.language.isocode}>
                <SelectTrigger>
                  <SelectValue>
                    {userProfile.language.name} ({userProfile.language.nativeName})
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="de">German (Deutsch)</SelectItem>
                  <SelectItem value="fr">French (Français)</SelectItem>
                  <SelectItem value="es">Spanish (Español)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Coins size={16} />
                Currency
              </Label>
              <Select disabled={!isEditing} value={userProfile.currency.isocode}>
                <SelectTrigger>
                  <SelectValue>
                    {userProfile.currency.name} ({userProfile.currency.symbol})
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                  <SelectItem value="USD">US Dollar ($)</SelectItem>
                  <SelectItem value="GBP">British Pound (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Password & Security */}
      <Card>
        <CardHeader>
          <CardTitle>Password & Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Password management is handled through SAP Commerce Cloud
            </p>
            <Button variant="outline" className="gap-2 bg-transparent">
              Change Password
            </Button>
          </div>
          <div className="border-t border-border pt-4 space-y-4">
            <h4 className="font-semibold">Two-Factor Authentication</h4>
            <p className="text-sm text-muted-foreground">
              Add an extra layer of security to your account
            </p>
            <Button variant="outline">Enable 2FA</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
