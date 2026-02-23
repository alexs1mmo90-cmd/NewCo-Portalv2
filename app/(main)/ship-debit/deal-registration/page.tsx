'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Loader } from 'lucide-react';
import Link from 'next/link';

export default function DealRegistrationPage() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="w-full h-screen flex flex-col">
      <div className="border-b border-border p-4 flex items-center gap-4 bg-background sticky top-0 z-10">
        <Link href="/ship-debit">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Deal Registration</h1>
      </div>

      <div className="flex-1 relative overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-20">
            <Loader className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        <iframe
          src="https://gtmsdemo057.softdev.vistexcloud.com/#!/ShipDebitClaims/tab/overview"
          className="w-full h-full border-0"
          onLoad={() => setIsLoading(false)}
          title="Deal Registration"
        />
      </div>
    </div>
  );
}
