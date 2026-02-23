'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, Star, AlertCircle, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/types/product';

interface CatalogSectionProps {
  /** Number of products to display */
  productCount?: number;
  /** Filter criteria - 'featured', 'recent', or category code */
  filterCriteria?: 'featured' | 'recent' | string;
  /** Title for the section */
  title?: string;
}

export function CatalogSection({
  productCount = 4,
  filterCriteria = 'featured',
  title = 'Featured Products'
}: CatalogSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('pageSize', productCount.toString());
        
        // Apply sort based on filter criteria
        if (filterCriteria === 'featured') {
          params.set('sort', 'topRated');
        } else if (filterCriteria === 'recent') {
          params.set('sort', 'name-desc'); // or newest if available
        } else if (filterCriteria) {
          // Assume it's a category code
          params.set('category', filterCriteria);
        }

        const response = await fetch(`/api/products?${params}`);
        
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Please sign in to view products');
          }
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to fetch products');
        }

        const data = await response.json();
        setProducts(data.products?.slice(0, productCount) || []);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [productCount, filterCriteria]);

  // Loading state
  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {[...Array(productCount)].map((_, i) => (
            <div key={i} className="flex flex-col rounded-lg border border-border/50 bg-background p-4">
              <div className="flex items-start gap-3 mb-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <Skeleton className="h-5 w-20" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="rounded-lg border border-border bg-card overflow-hidden p-6">
        <div className="flex items-center gap-3 text-muted-foreground">
          <AlertCircle className="h-5 w-5 text-destructive" />
          <span className="text-sm">{error}</span>
        </div>
      </div>
    );
  }

  // Empty state
  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card overflow-hidden p-6">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Package className="h-5 w-5" />
          <span className="text-sm">No products available</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/catalog/${encodeURIComponent(product.code)}`}
            className="flex flex-col rounded-lg border border-border/50 bg-background p-4 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 rounded-lg bg-primary/10 overflow-hidden flex items-center justify-center">
                  {product.image && product.image !== '/placeholder.svg' ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  ) : (
                    <Package className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {product.code}
                  </p>
                  <p className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors line-clamp-1">
                    {product.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground bg-secondary/10 px-2 py-1 rounded">
                  {product.category}
                </span>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-accent text-accent" />
                  <span className="text-xs font-semibold text-muted-foreground">
                    {product.rating > 0 ? product.rating.toFixed(1) : 'N/A'}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-bold text-foreground">
                  {product.formattedPrice}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    product.availability === 'in-stock'
                      ? 'text-green-500'
                      : product.availability === 'low-stock'
                      ? 'text-yellow-500'
                      : 'text-red-500'
                  }`}
                >
                  {product.availability === 'in-stock' 
                    ? 'In Stock' 
                    : product.availability === 'low-stock' 
                    ? 'Low Stock' 
                    : 'Out of Stock'}
                </span>
              </div>
            </div>

            <Button variant="outline" size="sm" className="w-full bg-transparent group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              View Details
            </Button>
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-4">
        <p className="text-sm text-muted-foreground">
          Showing {products.length} products
        </p>
        <Button variant="outline" asChild>
          <Link href="/catalog" className="flex items-center gap-2">
            Browse Full Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
