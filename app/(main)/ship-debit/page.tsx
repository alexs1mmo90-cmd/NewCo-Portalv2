'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

const shipDebitOptions = [
  {
    title: 'Deal Registration',
    description: 'Manage and register deals',
    href: '/ship-debit/deal-registration',
  },
  {
    title: 'Claims Management',
    description: 'View and manage claims',
    href: '/ship-debit/claims-management',
  },
  {
    title: 'Marketing Funds',
    description: 'Access marketing fund information',
    href: '/ship-debit/marketing-funds',
  },
];

export default function ShipDebitPage() {
  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-3xl font-bold">Ship & Debit</h1>
        <p className="text-muted-foreground mt-2">
          Access Ship & Debit channel data and management tools
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shipDebitOptions.map((option) => (
          <Link key={option.href} href={option.href}>
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">{option.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col justify-between h-[120px]">
                <p className="text-sm text-muted-foreground">{option.description}</p>
                <Button variant="ghost" size="sm" className="w-fit">
                  Open <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
