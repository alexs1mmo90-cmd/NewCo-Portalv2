'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Search, AlertCircle, ChevronLeft, ChevronRight, RefreshCw, X } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { ProductCard } from '@/components/product-card';
import { ProductFilters } from '@/components/product-filters';
import type { Product, Facet, ProductPagination, ProductSortOption, AppliedFilter } from '@/lib/types/product';

interface ProductSearchState {
  products: Product[];
  pagination: ProductPagination;
  facets: Facet[];
  sorts: ProductSortOption[];
  appliedFilters: AppliedFilter[];
  currentQuery: string;
  loading: boolean;
  error: string | null;
}

export default function CatalogPage() {
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [currentPage, setCurrentPage] = useState(0);
  const [currentQuery, setCurrentQuery] = useState('');  // SAP query string
  
  const [state, setState] = useState<ProductSearchState>({
    products: [],
    pagination: { currentPage: 0, pageSize: 12, totalPages: 0, totalResults: 0 },
    facets: [],
    sorts: [],
    appliedFilters: [],
    currentQuery: '',
    loading: true,
    error: null
  });

  // Debounce search text
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
      setCurrentPage(0);
      // Reset query when search text changes
      if (searchText !== debouncedSearchText) {
        setCurrentQuery('');
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, debouncedSearchText]);

  // Fetch products from SAP Commerce Cloud
  const fetchProducts = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const params = new URLSearchParams();
      
      // Add pagination
      params.set('page', currentPage.toString());
      params.set('pageSize', '12');
      
      // Add search text if present
      if (debouncedSearchText) {
        params.set('searchText', debouncedSearchText);
      }
      
      // Add SAP query string if we have one (contains sort + filters)
      if (currentQuery) {
        params.set('query', currentQuery);
      } else {
        // Build default query with just sort
        params.set('query', debouncedSearchText ? `${debouncedSearchText}:${sortBy}` : `:${sortBy}`);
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
      
      setState({
        products: data.products || [],
        pagination: data.pagination || { currentPage: 0, pageSize: 12, totalPages: 0, totalResults: 0 },
        facets: data.facets || [],
        sorts: data.sorts || [],
        appliedFilters: data.appliedFilters || [],
        currentQuery: data.currentQuery || '',
        loading: false,
        error: null
      });
    } catch (err) {
      console.error('Error fetching products:', err);
      setState(prev => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to fetch products'
      }));
    }
  }, [debouncedSearchText, currentPage, sortBy, currentQuery]);

  // Fetch products when params change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Handle facet click - apply the facet's query
  const handleFacetClick = useCallback((facetQuery: string) => {
    setCurrentQuery(facetQuery);
    setCurrentPage(0);
  }, []);

  // Handle removing a filter
  const handleRemoveFilter = useCallback((removeQuery: string) => {
    setCurrentQuery(removeQuery);
    setCurrentPage(0);
  }, []);

  // Clear all filters
  const handleClearAllFilters = useCallback(() => {
    setCurrentQuery(debouncedSearchText ? `${debouncedSearchText}:${sortBy}` : `:${sortBy}`);
    setCurrentPage(0);
  }, [debouncedSearchText, sortBy]);

  // Handle sort change
  const handleSortChange = useCallback((newSort: string) => {
    setSortBy(newSort);
    // Update the query to use new sort while preserving filters
    // SAP query format: searchText:sort:facet:value:facet:value...
    if (state.currentQuery) {
      // Replace the sort in the current query
      const parts = state.currentQuery.split(':');
      if (parts.length >= 2) {
        parts[1] = newSort;
        setCurrentQuery(parts.join(':'));
      }
    }
    setCurrentPage(0);
  }, [state.currentQuery]);

  const handleAddToCart = (productId: string) => {
    console.log('Adding to cart:', productId);
    alert('Product added to cart!');
  };

  const { products, pagination, facets, sorts, appliedFilters, loading, error } = state;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Product Catalog</h1>
        <p className="text-muted-foreground mt-1">
          Browse products from SAP Commerce Cloud
        </p>
      </div>

      {/* Search and Sort */}
      <div className="flex gap-4 items-center flex-wrap">
        <div className="flex-1 min-w-[250px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-3 py-2 rounded-md border border-border bg-background text-sm"
          >
            {sorts.length > 0 ? (
              sorts.map(sort => (
                <option key={sort.code} value={sort.code}>{sort.name}</option>
              ))
            ) : (
              <>
                <option value="relevance">Relevance</option>
                <option value="topRated">Top Rated</option>
                <option value="name-asc">Name: A-Z</option>
                <option value="name-desc">Name: Z-A</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </>
            )}
          </select>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={fetchProducts}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Applied Filters */}
      {appliedFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {appliedFilters.map((filter, idx) => (
            <Badge 
              key={`${filter.facetCode}-${idx}`} 
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-secondary/80"
              onClick={() => handleRemoveFilter(filter.removeQuery)}
            >
              {filter.valueName}
              <X className="h-3 w-3" />
            </Badge>
          ))}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleClearAllFilters}
            className="text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Results count */}
      {!loading && !error && (
        <div className="text-sm text-muted-foreground">
          {pagination.totalResults > 0 
            ? `Showing ${pagination.currentPage * pagination.pageSize + 1}-${Math.min((pagination.currentPage + 1) * pagination.pageSize, pagination.totalResults)} of ${pagination.totalResults} products`
            : 'No products found'
          }
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="p-6 flex items-center gap-4">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <div>
              <h3 className="font-semibold text-destructive">Error Loading Products</h3>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchProducts} variant="outline" className="ml-auto">
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <ProductFilters
            facets={facets}
            onFacetClick={handleFacetClick}
            loading={loading}
          />
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="h-[360px]">
                  <CardContent className="p-0">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4 space-y-3">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    productCode={product.code}
                    name={product.name}
                    price={product.price}
                    rating={product.rating}
                    image={product.image}
                    availability={product.availability}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
              
              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                    disabled={currentPage === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                      let pageNum: number;
                      if (pagination.totalPages <= 5) {
                        pageNum = i;
                      } else if (currentPage < 3) {
                        pageNum = i;
                      } else if (currentPage > pagination.totalPages - 4) {
                        pageNum = pagination.totalPages - 5 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className="w-10"
                        >
                          {pageNum + 1}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages - 1, prev + 1))}
                    disabled={currentPage >= pagination.totalPages - 1}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          ) : !error ? (
            <div className="col-span-full py-12 text-center">
              <p className="text-muted-foreground">
                No products found. Try adjusting your search or filters.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
