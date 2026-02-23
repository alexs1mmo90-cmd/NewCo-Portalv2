'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface OrderTotal {
  currencyIso: string;
  formattedValue: string;
  value: number;
}

interface OrgUnit {
  uid: string;
  name: string;
  active: boolean;
}

interface OrgCustomer {
  name: string;
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  orgUnit: OrgUnit;
}

interface Order {
  code: string;
  placed: string;
  status: string;
  statusDisplay: string;
  total: OrderTotal;
  purchaseOrderNumber?: string;
  orgCustomer: OrgCustomer;
  orgUnit: OrgUnit;
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'delivered':
      return 'bg-green-500/10 text-green-400';
    case 'processing':
      return 'bg-blue-500/10 text-blue-400';
    case 'pending':
    case 'pending approval':
      return 'bg-yellow-500/10 text-yellow-400';
    case 'shipped':
      return 'bg-purple-500/10 text-purple-400';
    case 'cancelled':
      return 'bg-red-500/10 text-red-400';
    default:
      return 'bg-gray-500/10 text-gray-400';
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function OrdersTableSkeleton() {
  return (
    <tbody className="divide-y divide-border">
      {[...Array(5)].map((_, i) => (
        <tr key={i}>
          <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
          <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
          <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
          <td className="px-6 py-4"><Skeleton className="h-6 w-24" /></td>
          <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
          <td className="px-6 py-4"><Skeleton className="h-8 w-8" /></td>
        </tr>
      ))}
    </tbody>
  );
}

export function OrdersTable() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(
          `/api/commerce/users/current/orders?pageSize=5&currentPage=0&lang=en&curr=USD&fields=FULL`
        );
        
        if (response.ok) {
          const data = await response.json();
          setOrders(data.orders || []);
        } else if (response.status === 401) {
          setError('Please sign in to view orders');
        } else {
          const errorData = await response.json();
          setError(errorData.error || 'Failed to load orders');
        }
      } catch (err) {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (error) {
    return (
      <div className="rounded-lg border border-border bg-card p-8">
        <div className="flex flex-col items-center justify-center text-center">
          <AlertCircle className="h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">{error}</p>
          <Link href="/auth/signin">
            <Button variant="outline" size="sm" className="mt-4">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-card">
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Order ID
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Customer
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Amount
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Status
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Date
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground" />
          </tr>
        </thead>
        {loading ? (
          <OrdersTableSkeleton />
        ) : (
          <tbody className="divide-y divide-border">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-muted-foreground">
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.code}
                  className="hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">
                    {order.code}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {order.orgCustomer?.name || order.orgUnit?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">
                    {order.total?.formattedValue || '$0.00'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                        order.statusDisplay || order.status
                      )}`}
                    >
                      {order.statusDisplay || order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {formatDate(order.placed)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/orders/${order.code}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        )}
      </table>
      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-4">
        <p className="text-sm text-muted-foreground">
          {loading ? 'Loading...' : `Showing ${orders.length} recent orders`}
        </p>
        <Link href="/orders">
          <Button variant="outline">View All Orders</Button>
        </Link>
      </div>
    </div>
  );
}
