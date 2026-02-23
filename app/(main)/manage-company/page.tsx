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
import { Building2, Users, Settings, Mail, Phone, Save, Edit2 } from 'lucide-react';
import { useState } from 'react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
}

const teamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'John Anderson',
    email: 'john.anderson@techsolutions.com',
    role: 'Account Manager',
    status: 'active',
  },
  {
    id: '2',
    name: 'Sarah Mitchell',
    email: 'sarah.mitchell@techsolutions.com',
    role: 'Procurement Lead',
    status: 'active',
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'michael.chen@techsolutions.com',
    role: 'Operations Manager',
    status: 'active',
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@techsolutions.com',
    role: 'Sales Lead',
    status: 'active',
  },
];

export default function ManageCompanyPage() {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold">Manage Company</h1>
        <p className="text-muted-foreground mt-1">
          Configure company settings and team management
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <Building2 size={20} />
            Company Information
          </CardTitle>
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
                Edit Company
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                defaultValue="Tech Solutions Inc"
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Input
                id="industry"
                defaultValue="Enterprise Software & Services"
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employees">Number of Employees</Label>
              <Input
                id="employees"
                defaultValue="250-500"
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="founded">Founded</Label>
              <Input
                id="founded"
                defaultValue="2015"
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                defaultValue="www.techsolutions.com"
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxId">Tax ID / EIN</Label>
              <Input
                id="taxId"
                defaultValue="45-1234567"
                disabled={!isEditing}
                className="bg-muted/50"
              />
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <h4 className="font-semibold mb-4">Headquarters Address</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="hqStreet">Street Address</Label>
                <Input
                  id="hqStreet"
                  defaultValue="555 Market Street, Suite 1200"
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hqCity">City</Label>
                <Input
                  id="hqCity"
                  defaultValue="San Francisco"
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hqState">State/Province</Label>
                <Input
                  id="hqState"
                  defaultValue="California"
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hqZip">Zip Code</Label>
                <Input
                  id="hqZip"
                  defaultValue="94105"
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <h4 className="font-semibold mb-4">Contact Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="mainPhone" className="flex items-center gap-2">
                  <Phone size={16} />
                  Main Phone
                </Label>
                <Input
                  id="mainPhone"
                  defaultValue="+1 (415) 555-1234"
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mainEmail" className="flex items-center gap-2">
                  <Mail size={16} />
                  Main Email
                </Label>
                <Input
                  id="mainEmail"
                  type="email"
                  defaultValue="contact@techsolutions.com"
                  disabled={!isEditing}
                  className="bg-muted/50"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Partnership Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Current Tier</p>
              <div className="mt-2">
                <Badge className="bg-yellow-100 text-yellow-800">Gold Partner</Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Account Status</p>
              <div className="mt-2">
                <Badge className="bg-green-100 text-green-800">Active</Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Contract Valid Until</p>
              <p className="text-lg font-semibold mt-2">December 31, 2025</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users size={20} />
              Team Members ({teamMembers.length})
            </CardTitle>
            <Button size="sm" className="gap-2">
              Add Member
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Role</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Status
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium">{member.name}</td>
                    <td className="py-3 px-4 text-sm">{member.email}</td>
                    <td className="py-3 px-4 text-sm">{member.role}</td>
                    <td className="py-3 px-4">
                      <Badge
                        className={
                          member.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }
                      >
                        {member.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center space-x-2">
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive">
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings size={20} />
            Integration Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <h4 className="font-semibold">SAP Commerce Cloud</h4>
                <p className="text-sm text-muted-foreground">
                  OCC API Integration Status
                </p>
              </div>
              <Badge className="bg-green-100 text-green-800">Connected</Badge>
            </div>
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <h4 className="font-semibold">Vistex Integration</h4>
                <p className="text-sm text-muted-foreground">
                  Partner Management Integration
                </p>
              </div>
              <Badge className="bg-green-100 text-green-800">Connected</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
