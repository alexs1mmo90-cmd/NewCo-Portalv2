'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  Download, 
  Package, 
  Truck, 
  MapPin, 
  Calendar,
  Hash,
  Building2,
  User,
  CreditCard,
  AlertCircle,
  RefreshCw,
  Loader2,
  FileText,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, use, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';

// Types for SAP Commerce Cloud Order
interface Price {
  currencyIso: string;
  formattedValue: string;
  value: number;
}

interface ProductImage {
  altText?: string;
  format: string;
  imageType: string;
  url: string;
}

interface Product {
  code: string;
  name: string;
  images?: ProductImage[];
  url?: string;
}

interface OrderEntry {
  entryNumber: number;
  basePrice: Price;
  totalPrice: Price;
  quantity: number;
  product: Product;
}

interface Address {
  companyName?: string;
  firstName?: string;
  lastName?: string;
  line1: string;
  line2?: string;
  town: string;
  postalCode: string;
  region?: {
    name: string;
    isocode: string;
  };
  country: {
    isocode: string;
    name: string;
  };
  phone?: string;
  cellphone?: string;
  formattedAddress?: string;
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
  currency: {
    isocode: string;
    symbol: string;
    name: string;
  };
}

interface Invoice {
  invoiceId: string;
  createdAt?: string;
  externalSystemId?: string;
  netAmount?: Price;
  totalAmount?: Price;
}

interface OrderDetail {
  code: string;
  created: string;
  placed?: string;
  status: string;
  statusDisplay: string;
  deliveryStatus?: string;
  deliveryStatusDisplay?: string;
  purchaseOrderNumber?: string;
  subTotal: Price;
  totalPrice: Price;
  totalPriceWithTax: Price;
  totalTax: Price;
  totalDiscounts?: Price;
  deliveryCost?: Price;
  deliveryMode?: {
    code: string;
    name: string;
    description?: string;
    deliveryCost?: Price;
  };
  deliveryAddress?: Address;
  paymentAddress?: Address;
  paymentInfo?: {
    cardType?: { name: string };
    cardNumber?: string;
    expiryMonth?: string;
    expiryYear?: string;
  };
  entries: OrderEntry[];
  totalItems: number;
  totalUnitCount: number;
  orgCustomer: OrgCustomer;
  orgUnit: OrgUnit;
  net?: boolean;
}

const getStatusColor = (statusDisplay: string) => {
  switch (statusDisplay?.toLowerCase()) {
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

const getDeliveryStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'shipped':
      return 'bg-blue-100 text-blue-800';
    case 'delivered':
      return 'bg-green-100 text-green-800';
    case 'notshipped':
    case 'not shipped':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatShortDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getProductImage(images: ProductImage[] | undefined): string | null {
  if (!images || images.length === 0) return null;
  // Prefer thumbnail or product format
  const thumbnail = images.find(img => img.format === 'thumbnail');
  const product = images.find(img => img.format === 'product');
  return thumbnail?.url || product?.url || images[0]?.url || null;
}

function OrderDetailSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32 mt-2" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4 mt-2" />
              <Skeleton className="h-4 w-1/2 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-16 w-16" />
              <div className="flex-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function AddressCard({ 
  title, 
  address, 
  icon: Icon 
}: { 
  title: string; 
  address: Address | undefined; 
  icon: React.ElementType;
}) {
  if (!address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon size={18} />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Not specified</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon size={18} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {address.companyName && (
          <p className="font-medium">{address.companyName}</p>
        )}
        {(address.firstName || address.lastName) && (
          <p className="font-medium">{address.firstName} {address.lastName}</p>
        )}
        <p className="text-sm text-muted-foreground">{address.line1}</p>
        {address.line2 && (
          <p className="text-sm text-muted-foreground">{address.line2}</p>
        )}
        <p className="text-sm text-muted-foreground">
          {address.town}, {address.region?.name || ''} {address.postalCode}
        </p>
        <p className="text-sm text-muted-foreground">{address.country.name}</p>
        {address.phone && (
          <p className="text-sm text-muted-foreground mt-2">Tel: {address.phone}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: orderCode } = use(params);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Use user's currency if available, default to EUR
      const currency = user?.currency?.isocode || 'EUR';
      const response = await fetch(
        `/api/commerce/users/current/orders/${orderCode}?fields=FULL&lang=en&curr=${currency}`
      );
      
      if (response.ok) {
        const data: OrderDetail = await response.json();
        setOrder(data);
      } else if (response.status === 401) {
        setError('Please sign in to view order details');
      } else if (response.status === 404) {
        setError('Order not found');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to load order details');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  // Fetch invoices for the order
  const fetchInvoices = useCallback(async () => {
    if (!orderCode) return;
    
    try {
      const response = await fetch(
        `/api/commerce/users/current/orders/${orderCode}/invoices`
      );
      
      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
      } else {
        console.log('No invoices available for this order');
        setInvoices([]);
      }
    } catch (err) {
      console.error('Failed to fetch invoices:', err);
      setInvoices([]);
    }
  }, [orderCode]);

  // Download invoice
  const downloadInvoice = async (invoiceId: string) => {
    setDownloadingInvoice(invoiceId);
    setDownloadSuccess(null);
    setDownloadError(null);

    try {
      const lang = 'en';
      const curr = user?.currency?.isocode || 'EUR';
      
      const response = await fetch(
        `/api/commerce/orders/${orderCode}/invoices/${invoiceId}/download?externalSystemId=S4SALES&lang=${lang}&curr=${curr}`
      );

      if (!response.ok) {
        let errorMessage = 'Failed to download invoice';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = `Download failed: ${response.statusText}`;
        }
        setDownloadError(errorMessage);
        return;
      }

      // Get the blob from response
      const blob = await response.blob();
      
      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `invoice-${invoiceId}.pdf`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      // Create download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setDownloadSuccess(invoiceId);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setDownloadSuccess(null);
      }, 3000);

    } catch (err) {
      console.error('Invoice download error:', err);
      setDownloadError(err instanceof Error ? err.message : 'Failed to download invoice');
    } finally {
      setDownloadingInvoice(null);
    }
  };

  useEffect(() => {
    if (orderCode) {
      fetchOrderDetails();
      fetchInvoices();
    }
  }, [orderCode, user?.currency?.isocode, fetchInvoices]);

  if (loading) {
    return <OrderDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        <Link href="/orders">
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft size={16} />
            Back to Orders
          </Button>
        </Link>
        
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle size={48} className="mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Unable to Load Order</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <div className="flex gap-3 justify-center">
              {!isAuthenticated ? (
                <Button asChild>
                  <a href="/auth/signin">Sign In</a>
                </Button>
              ) : (
                <Button onClick={fetchOrderDetails} className="gap-2">
                  <RefreshCw size={16} />
                  Try Again
                </Button>
              )}
              <Button variant="outline" asChild>
                <Link href="/orders">View All Orders</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link href="/orders">
            <Button variant="ghost" size="icon" className="mt-1">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold">Order #{order.code}</h1>
              <Badge className={getStatusColor(order.statusDisplay)}>
                {order.statusDisplay.charAt(0).toUpperCase() + order.statusDisplay.slice(1)}
              </Badge>
              {order.deliveryStatusDisplay && (
                <Badge variant="outline" className={getDeliveryStatusColor(order.deliveryStatusDisplay)}>
                  <Truck size={14} className="mr-1" />
                  {order.deliveryStatusDisplay.charAt(0).toUpperCase() + order.deliveryStatusDisplay.slice(1).replace('shipped', ' Shipped')}
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground mt-1">
              Placed on {formatDate(order.created || order.placed || '')}
            </p>
          </div>
        </div>
        <div className="flex gap-2 sm:self-start flex-col sm:flex-row">
          {/* Invoice Download Section */}
          {invoices.length > 0 ? (
            invoices.map((invoice) => (
              <Button
                key={invoice.invoiceId}
                variant="outline"
                className="gap-2"
                onClick={() => downloadInvoice(invoice.invoiceId)}
                disabled={downloadingInvoice === invoice.invoiceId}
              >
                {downloadingInvoice === invoice.invoiceId ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Downloading...
                  </>
                ) : downloadSuccess === invoice.invoiceId ? (
                  <>
                    <CheckCircle size={16} className="text-green-600" />
                    Downloaded
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Invoice #{invoice.invoiceId}
                  </>
                )}
              </Button>
            ))
          ) : (
            <Button
              variant="outline"
              className="gap-2"
              disabled
              title="No invoices available for this order"
            >
              <FileText size={16} />
              No Invoice Available
            </Button>
          )}
        </div>
      </div>

      {/* Download Error Message */}
      {downloadError && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle size={16} />
              <span className="text-sm">{downloadError}</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setDownloadError(null)}
              className="text-red-700 hover:text-red-900"
            >
              Dismiss
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Order Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Hash size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order Number</p>
                <p className="font-semibold">{order.code}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order Date</p>
                <p className="font-semibold">{formatShortDate(order.created || order.placed || '')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Building2 size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Organization</p>
                <p className="font-semibold truncate">{order.orgUnit.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Package size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="font-semibold">{order.totalUnitCount || order.totalItems} item{(order.totalUnitCount || order.totalItems) !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* PO Number if exists */}
      {order.purchaseOrderNumber && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Purchase Order Number:</span>
              <span className="font-medium">{order.purchaseOrderNumber}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items - Takes 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package size={20} />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.entries && order.entries.length > 0 ? (
                <div className="space-y-4">
                  {order.entries.map((entry) => {
                    const imageUrl = getProductImage(entry.product.images);
                    return (
                      <div
                        key={entry.entryNumber}
                        className="flex gap-4 p-4 border border-border rounded-lg"
                      >
                        <div className="w-20 h-20 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={entry.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package size={32} className="text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{entry.product.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            SKU: {entry.product.code}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="text-muted-foreground">
                              Qty: <span className="text-foreground font-medium">{entry.quantity}</span>
                            </span>
                            <span className="text-muted-foreground">
                              Unit Price: <span className="text-foreground">{entry.basePrice.formattedValue}</span>
                            </span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-semibold">{entry.totalPrice.formattedValue}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <Package size={48} className="mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No items in this order</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AddressCard
              title="Shipping Address"
              address={order.deliveryAddress}
              icon={Truck}
            />
            <AddressCard
              title="Billing Address"
              address={order.paymentAddress || order.deliveryAddress}
              icon={CreditCard}
            />
          </div>
        </div>

        {/* Order Summary - Takes 1 column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{order.subTotal.formattedValue}</span>
                </div>
                
                {order.deliveryCost && order.deliveryCost.value > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{order.deliveryCost.formattedValue}</span>
                  </div>
                )}
                
                {order.totalDiscounts && order.totalDiscounts.value > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Discounts</span>
                    <span className="text-green-600">-{order.totalDiscounts.formattedValue}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Tax {order.net ? '(exclusive)' : '(inclusive)'}
                  </span>
                  <span>{order.totalTax.formattedValue}</span>
                </div>
                
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>{order.totalPriceWithTax.formattedValue}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <User size={18} />
                Ordered By
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="font-medium">{order.orgCustomer.name}</p>
              <p className="text-sm text-muted-foreground">{order.orgCustomer.email}</p>
              <p className="text-sm text-muted-foreground">{order.orgUnit.name}</p>
            </CardContent>
          </Card>

          {/* Delivery Method */}
          {order.deliveryMode && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Truck size={18} />
                  Delivery Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-medium">{order.deliveryMode.name}</p>
                {order.deliveryMode.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {order.deliveryMode.description}
                  </p>
                )}
                {order.deliveryMode.deliveryCost && (
                  <p className="text-sm mt-2">
                    Cost: {order.deliveryMode.deliveryCost.formattedValue}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment Info */}
          {order.paymentInfo && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCard size={18} />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-medium">
                  {order.paymentInfo.cardType?.name || 'Card'}
                </p>
                {order.paymentInfo.cardNumber && (
                  <p className="text-sm text-muted-foreground">
                    **** **** **** {order.paymentInfo.cardNumber.slice(-4)}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Button className="w-full gap-2">
                <RefreshCw size={16} />
                Reorder
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/support-cases">Need Help?</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
