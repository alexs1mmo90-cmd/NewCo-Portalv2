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
import { Download, Filter, Plus, Search, ChevronLeft, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';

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

interface Pagination {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalResults: number;
  sort: string;
}

interface OrdersResponse {
  orders: Order[];
  pagination: Pagination;
  sorts: Array<{ code: string; selected: boolean }>;
}

const getStatusColor = (statusDisplay: string) => {
  switch (statusDisplay.toLowerCase()) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'shipped':
      return 'bg-blue-100 text-blue-800';
    case 'processing':
      return 'bg-yellow-100 text-yellow-800';
    case 'pending':
    case 'pending approval':
      return 'bg-orange-100 text-orange-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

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
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3 px-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const { isAuthenticated } = useAuth();

  const fetchOrders = async (page: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `/api/commerce/users/current/orders?pageSize=5&currentPage=${page}&lang=en&curr=EUR&fields=FULL`
      );
      
      if (response.ok) {
        const data: OrdersResponse = await response.json();
        setOrders(data.orders || []);
        setPagination(data.pagination);
      } else if (response.status === 401) {
        setError('Please sign in to view your orders');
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

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage]);

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination && currentPage < pagination.totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    if (!pagination) return [];
    
    const pages: number[] = [];
    const totalPages = pagination.totalPages;
    const current = currentPage;
    
    // Always show first page
    pages.push(0);
    
    // Show pages around current
    for (let i = Math.max(1, current - 1); i <= Math.min(totalPages - 2, current + 1); i++) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }
    
    // Always show last page if more than 1 page
    if (totalPages > 1 && !pages.includes(totalPages - 1)) {
      pages.push(totalPages - 1);
    }
    
    return pages.sort((a, b) => a - b);
  };

  if (error && !isAuthenticated) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your orders
          </p>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <User size={48} className="mx-auto text-muted-foreground mb-4" />
            <p className="text-lg text-muted-foreground">{error}</p>
            <Button className="mt-4" asChild>
              <a href="/auth/signin">Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your orders
          </p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          New Order
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle>Order Management</CardTitle>
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-xs">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search orders..." className="pl-9" />
                </div>
              </div>
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                  <SelectItem value="quarter">Last 90 Days</SelectItem>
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
          {loading ? (
            <OrdersTableSkeleton />
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">{error}</p>
              <Button className="mt-4" onClick={() => fetchOrders(currentPage)}>
                Retry
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-sm">
                      Order ID
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">
                      PO Number
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">
                      Organization
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-sm">
                      Total
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">
                      Status
                    </th>
                    <th className="text-center py-3 px-4 font-semibold text-sm">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.code}
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium">{order.code}</td>
                      <td className="py-3 px-4 text-sm">{formatDate(order.placed)}</td>
                      <td className="py-3 px-4 text-sm">
                        {order.purchaseOrderNumber || '-'}
                      </td>
                      <td className="py-3 px-4 text-sm">{order.orgUnit.name}</td>
                      <td className="py-3 px-4 text-sm font-medium text-right">
                        {order.total.formattedValue}
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(order.statusDisplay)}>
                          {order.statusDisplay.charAt(0).toUpperCase() + order.statusDisplay.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Link href={`/orders/${order.code}`}>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {pagination ? (
            <>
              Showing {orders.length} of {pagination.totalResults} orders
              {pagination.totalPages > 1 && ` (Page ${currentPage + 1} of ${pagination.totalPages})`}
            </>
          ) : (
            `Showing ${orders.length} orders`
          )}
        </p>
        
        <div className="flex items-center gap-2">
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center gap-1 mr-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePreviousPage}
                disabled={currentPage === 0}
                className="gap-1"
              >
                <ChevronLeft size={16} />
                Previous
              </Button>
              
              {getPageNumbers().map((page, index, arr) => (
                <span key={page} className="flex items-center">
                  {index > 0 && arr[index - 1] !== page - 1 && (
                    <span className="px-2 text-muted-foreground">...</span>
                  )}
                  <Button
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handlePageClick(page)}
                    className="w-9"
                  >
                    {page + 1}
                  </Button>
                </span>
              ))}
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === pagination.totalPages - 1}
                className="gap-1"
              >
                Next
                <ChevronRight size={16} />
              </Button>
            </div>
          )}
          
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download size={16} />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}
