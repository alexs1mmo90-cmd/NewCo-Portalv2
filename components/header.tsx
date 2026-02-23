"use client"

import { Bell, Settings, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserNav } from '@/components/auth/user-nav';
import { useAuth } from '@/hooks/use-auth';

export function Header() {
  const { user, isAuthenticated } = useAuth();

  return (
    <header className="border-b border-border bg-card px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="lg:hidden">
            <Menu className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Partner Portal</h1>
            <p className="text-sm text-muted-foreground">
              {isAuthenticated && user?.defaultB2BUnit?.name 
                ? user.defaultB2BUnit.name 
                : 'NewCo Commerce Hub'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated && (
            <>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-accent rounded-full" />
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
            </>
          )}
          <UserNav />
        </div>
      </div>
    </header>
  );
}
