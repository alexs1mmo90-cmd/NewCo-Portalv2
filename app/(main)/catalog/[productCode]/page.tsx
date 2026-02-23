'use client';

import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Heart,
  Share2,
  Star,
  Truck,
  Shield,
  RefreshCw,
  AlertCircle,
  Package,
  Minus,
  Plus,
  Check,
  ZoomIn,
} from 'lucide-react';
import type { ProductDetail, ProductImage, Classification, Category, VolumePrice } from '@/lib/types/product';

// SAP Commerce Cloud image format constants
const IMAGE_FORMATS = {
  thumbnail: 'thumbnail',
  main: 'product',
  zoom: 'zoom',
  fallback: 'product',
} as const;

// Group images by their unique identity (PRIMARY images grouped, GALLERY images separate)
interface ImageGroup {
  thumbnail?: ProductImage;
  product?: ProductImage;
  zoom?: ProductImage;
  primary: ProductImage; // Best available image for this group
}

interface ProductResponse extends ProductDetail {
  error?: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productCode = params.productCode as string;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Image gallery state
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imageLoadErrors, setImageLoadErrors] = useState<Set<string>>(new Set());
  const [preloadedImages, setPreloadedImages] = useState<Set<string>>(new Set());
  
  const mainImageRef = useRef<HTMLDivElement>(null);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);

  const fetchProduct = useCallback(async () => {
    if (!productCode) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productCode)}`);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Please sign in to view product details');
        }
        if (response.status === 404) {
          throw new Error('Product not found');
        }
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to fetch product');
      }

      const data: ProductResponse = await response.json();
      setProduct(data);
    } catch (err) {
      console.error('Error fetching product:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch product');
    } finally {
      setLoading(false);
    }
  }, [productCode]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Process images into groups based on SAP Commerce Cloud format
  const imageGroups = useMemo((): ImageGroup[] => {
    if (!product?.images || product.images.length === 0) {
      // Fallback to main product image
      return [{
        primary: { url: product?.image || '/placeholder.svg', format: 'product', type: 'PRIMARY', altText: product?.name || '' },
        product: { url: product?.image || '/placeholder.svg', format: 'product', type: 'PRIMARY', altText: product?.name || '' },
      }];
    }

    // Group images: PRIMARY images form one group, each GALLERY image is its own group
    const primaryImages = product.images.filter(img => img.type === 'PRIMARY');
    const galleryImages = product.images.filter(img => img.type === 'GALLERY');
    
    const groups: ImageGroup[] = [];
    
    // Create PRIMARY group with all formats
    if (primaryImages.length > 0) {
      const primaryGroup: ImageGroup = {
        thumbnail: primaryImages.find(img => img.format === IMAGE_FORMATS.thumbnail),
        product: primaryImages.find(img => img.format === IMAGE_FORMATS.main),
        zoom: primaryImages.find(img => img.format === IMAGE_FORMATS.zoom),
        primary: primaryImages.find(img => img.format === IMAGE_FORMATS.main) 
          || primaryImages.find(img => img.format === IMAGE_FORMATS.zoom)
          || primaryImages[0],
      };
      groups.push(primaryGroup);
    }
    
    // Create separate groups for each GALLERY image set
    // GALLERY images with same base URL (different formats) should be grouped
    const galleryByBase = new Map<string, ProductImage[]>();
    galleryImages.forEach(img => {
      // Extract base URL (before query params or format suffix)
      const baseUrl = img.url?.split('?')[0] || img.url || '';
      const existing = galleryByBase.get(baseUrl) || [];
      existing.push(img);
      galleryByBase.set(baseUrl, existing);
    });
    
    // If gallery images aren't grouped by base URL, group by index pattern
    if (galleryByBase.size === galleryImages.length && galleryImages.length > 1) {
      // All unique - try to group by finding matching formats
      const thumbnails = galleryImages.filter(img => img.format === IMAGE_FORMATS.thumbnail);
      const products = galleryImages.filter(img => img.format === IMAGE_FORMATS.main);
      const zooms = galleryImages.filter(img => img.format === IMAGE_FORMATS.zoom);
      
      const maxLen = Math.max(thumbnails.length, products.length, zooms.length);
      for (let i = 0; i < maxLen; i++) {
        const group: ImageGroup = {
          thumbnail: thumbnails[i],
          product: products[i],
          zoom: zooms[i],
          primary: products[i] || zooms[i] || thumbnails[i] || galleryImages[i],
        };
        if (group.primary) groups.push(group);
      }
    } else {
      galleryByBase.forEach((imgs) => {
        const group: ImageGroup = {
          thumbnail: imgs.find(img => img.format === IMAGE_FORMATS.thumbnail),
          product: imgs.find(img => img.format === IMAGE_FORMATS.main),
          zoom: imgs.find(img => img.format === IMAGE_FORMATS.zoom),
          primary: imgs.find(img => img.format === IMAGE_FORMATS.main) 
            || imgs.find(img => img.format === IMAGE_FORMATS.zoom)
            || imgs[0],
        };
        groups.push(group);
      });
    }
    
    // Ensure we have at least one group
    if (groups.length === 0) {
      return [{
        primary: product.images[0],
        product: product.images.find(img => img.format === IMAGE_FORMATS.main) || product.images[0],
      }];
    }
    
    return groups;
  }, [product]);

  // Get image URL with fallback handling
  const getImageUrl = useCallback((group: ImageGroup, format: 'thumbnail' | 'product' | 'zoom'): string => {
    const image = group[format] || group.product || group.primary;
    const url = image?.url || '/placeholder.svg';
    
    // Check if this URL has failed to load
    if (imageLoadErrors.has(url)) {
      // Try fallback
      const fallbackImage = group.product || group.primary;
      return fallbackImage?.url || '/placeholder.svg';
    }
    
    return url;
  }, [imageLoadErrors]);

  // Handle thumbnail selection
  const handleThumbnailSelect = useCallback((index: number) => {
    setActiveImageIndex(index);
  }, []);

  // Handle keyboard navigation for thumbnails
  const handleKeyboardNav = useCallback((event: React.KeyboardEvent) => {
    if (!imageGroups.length) return;
    
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        setActiveImageIndex(prev => (prev > 0 ? prev - 1 : imageGroups.length - 1));
        break;
      case 'ArrowRight':
        event.preventDefault();
        setActiveImageIndex(prev => (prev < imageGroups.length - 1 ? prev + 1 : 0));
        break;
      case 'Home':
        event.preventDefault();
        setActiveImageIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setActiveImageIndex(imageGroups.length - 1);
        break;
    }
  }, [imageGroups.length]);

  // Handle image click to open zoom modal
  const handleImageClick = useCallback(() => {
    setIsZoomOpen(true);
    // Preload zoom image
    const currentGroup = imageGroups[activeImageIndex];
    if (currentGroup?.zoom?.url && !preloadedImages.has(currentGroup.zoom.url)) {
      const img = new window.Image();
      img.src = currentGroup.zoom.url;
      img.onload = () => {
        setPreloadedImages(prev => new Set(prev).add(currentGroup.zoom!.url!));
      };
    }
  }, [activeImageIndex, imageGroups, preloadedImages]);

  // Handle closing zoom modal
  const handleZoomClose = useCallback(() => {
    setIsZoomOpen(false);
  }, []);

  // Handle keyboard events in zoom modal
  const handleZoomKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsZoomOpen(false);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveImageIndex(prev => (prev > 0 ? prev - 1 : imageGroups.length - 1));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveImageIndex(prev => (prev < imageGroups.length - 1 ? prev + 1 : 0));
    }
  }, [imageGroups.length]);

  // Handle image load error
  const handleImageError = useCallback((url: string) => {
    setImageLoadErrors(prev => new Set(prev).add(url));
  }, []);

  // Preload adjacent images
  useEffect(() => {
    if (!imageGroups.length) return;
    
    const preloadIndices = [
      activeImageIndex - 1,
      activeImageIndex + 1,
    ].filter(i => i >= 0 && i < imageGroups.length);
    
    preloadIndices.forEach(index => {
      const group = imageGroups[index];
      const productUrl = group.product?.url || group.primary?.url;
      if (productUrl && !preloadedImages.has(productUrl)) {
        const img = new window.Image();
        img.src = productUrl;
        img.onload = () => {
          setPreloadedImages(prev => new Set(prev).add(productUrl));
        };
      }
    });
  }, [activeImageIndex, imageGroups, preloadedImages]);

  const handleAddToCart = () => {
    if (!product) return;
    console.log('Adding to cart:', product.code, 'quantity:', quantity);
    alert(`Added ${quantity} x ${product.name} to cart!`);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleShare = async () => {
    if (navigator.share && product) {
      try {
        await navigator.share({
          title: product.name,
          text: product.summary || product.description,
          url: window.location.href,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const getAvailabilityDisplay = (availability: string) => {
    switch (availability) {
      case 'in-stock':
        return { text: 'In Stock', color: 'bg-green-100 text-green-800', icon: Check };
      case 'low-stock':
        return { text: 'Low Stock', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle };
      case 'out-of-stock':
        return { text: 'Out of Stock', color: 'bg-red-100 text-red-800', icon: Package };
      default:
        return { text: 'Unknown', color: 'bg-gray-100 text-gray-800', icon: Package };
    }
  };

  const getApplicableVolumePrice = (prices: VolumePrice[], qty: number): VolumePrice | null => {
    if (!prices || prices.length === 0) return null;
    return (
      prices.find(
        (p) => qty >= p.minQuantity && (p.maxQuantity === undefined || qty <= p.maxQuantity)
      ) || null
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6">
        <Card className="border-destructive">
          <CardContent className="p-6 flex items-center gap-4">
            <AlertCircle className="h-8 w-8 text-destructive shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-destructive">Error Loading Product</h3>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => router.back()} variant="outline">
                Go Back
              </Button>
              <Button onClick={fetchProduct} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const availabilityDisplay = getAvailabilityDisplay(product.availability);
  const AvailabilityIcon = availabilityDisplay.icon;

  // Get current image group and applicable images
  const currentGroup = imageGroups[activeImageIndex] || imageGroups[0];
  const mainImageUrl = getImageUrl(currentGroup, 'product');
  const zoomImageUrl = getImageUrl(currentGroup, 'zoom');
  const applicableVolumePrice = getApplicableVolumePrice(product.volumePrices || [], quantity);

  return (
    <div className="p-6 space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/catalog">Catalog</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {product.categories && product.categories.length > 0 && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/catalog?category=${product.categories[0].code}`}>
                    {product.categories[0].name}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="truncate max-w-[200px]">{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2">
        <ChevronLeft className="h-4 w-4" />
        Back to Catalog
      </Button>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery - SAP Commerce Cloud format aware */}
        <div className="space-y-4" role="region" aria-label="Product images">
          {/* Main Image - Click to Zoom */}
          <div 
            ref={mainImageRef}
            className="relative aspect-square bg-muted rounded-lg overflow-hidden cursor-zoom-in group"
            onClick={handleImageClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleImageClick();
              } else {
                handleKeyboardNav(e);
              }
            }}
            tabIndex={0}
            role="button"
            aria-label={`${product.name} - Image ${activeImageIndex + 1} of ${imageGroups.length}. Click to zoom`}
          >
            {/* Product format image (main display) */}
            <Image
              src={mainImageUrl}
              alt={currentGroup.primary?.altText || product.name}
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 500px"
              priority
              onError={() => handleImageError(mainImageUrl)}
            />
            
            {/* Zoom indicator */}
            <div className="absolute bottom-4 left-4 flex items-center gap-1 px-2 py-1 rounded bg-black/50 text-white text-xs opacity-70 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="h-3 w-3" />
              <span>Click to zoom</span>
            </div>
            
            {/* Favorite button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsFavorite(!isFavorite);
              }}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/90 hover:bg-white transition-colors shadow-sm z-10"
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart
                className={`h-5 w-5 ${
                  isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
                }`}
              />
            </button>
          </div>

          {/* Zoom Modal */}
          {isZoomOpen && (
            <div 
              className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
              onClick={handleZoomClose}
              onKeyDown={handleZoomKeyDown}
              tabIndex={0}
              role="dialog"
              aria-modal="true"
              aria-label="Zoomed product image"
            >
              {/* Close button */}
              <button
                onClick={handleZoomClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
                aria-label="Close zoom"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              {/* Navigation buttons */}
              {imageGroups.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex(prev => (prev > 0 ? prev - 1 : imageGroups.length - 1));
                    }}
                    className="absolute left-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-8 w-8" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex(prev => (prev < imageGroups.length - 1 ? prev + 1 : 0));
                    }}
                    className="absolute right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-8 w-8" />
                  </button>
                </>
              )}
              
              {/* Zoomed image */}
              <div 
                className="relative w-full h-full max-w-[90vw] max-h-[90vh] m-8"
                onClick={(e) => e.stopPropagation()}
              >
                <Image
                  src={zoomImageUrl}
                  alt={currentGroup.primary?.altText || product.name}
                  fill
                  className="object-contain"
                  sizes="90vw"
                  priority
                  onError={() => handleImageError(zoomImageUrl)}
                />
              </div>
              
              {/* Image counter */}
              {imageGroups.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/50 text-white text-sm">
                  {activeImageIndex + 1} / {imageGroups.length}
                </div>
              )}
              
              {/* Keyboard hint */}
              <div className="absolute bottom-4 right-4 text-white/50 text-xs hidden md:block">
                Press ESC to close • Arrow keys to navigate
              </div>
            </div>
          )}

          {/* Thumbnail Gallery - using thumbnail format */}
          {imageGroups.length > 1 && (
            <div 
              ref={thumbnailContainerRef}
              className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin"
              role="tablist"
              aria-label="Product image thumbnails"
            >
              {imageGroups.map((group, index) => {
                const thumbnailUrl = getImageUrl(group, 'thumbnail');
                return (
                  <button
                    key={`thumb-${index}`}
                    onClick={() => handleThumbnailSelect(index)}
                    onKeyDown={handleKeyboardNav}
                    role="tab"
                    aria-selected={activeImageIndex === index}
                    aria-label={`View image ${index + 1}`}
                    className={`relative flex-shrink-0 rounded-md overflow-hidden border-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                      activeImageIndex === index
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-transparent hover:border-muted-foreground/50'
                    }`}
                    style={{
                      width: 'clamp(60px, 10vw, 100px)',
                      height: 'clamp(60px, 10vw, 100px)',
                    }}
                  >
                    <Image
                      src={thumbnailUrl}
                      alt={group.primary?.altText || `${product.name} thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="100px"
                      onError={() => handleImageError(thumbnailUrl)}
                      loading={index < 5 ? 'eager' : 'lazy'}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Image Navigation Controls */}
          {imageGroups.length > 1 && (
            <div className="flex justify-center items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : imageGroups.length - 1))}
                aria-label="Previous image"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span 
                className="flex items-center text-sm text-muted-foreground px-4 min-w-[80px] justify-center"
                aria-live="polite"
                aria-atomic="true"
              >
                {activeImageIndex + 1} / {imageGroups.length}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setActiveImageIndex(prev => (prev < imageGroups.length - 1 ? prev + 1 : 0))}
                aria-label="Next image"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
          
          {/* Keyboard hint */}
          <p className="text-xs text-muted-foreground text-center">
            Use arrow keys to navigate images
          </p>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Brand & Categories */}
          <div className="flex flex-wrap gap-2">
            {product.brand && product.brand !== 'Unknown' && (
              <Badge variant="outline">{product.brand}</Badge>
            )}
            {product.categories?.map((cat: Category) => (
              <Badge key={cat.code} variant="secondary">
                {cat.name}
              </Badge>
            ))}
          </div>

          {/* Product Name */}
          <h1 className="text-2xl lg:text-3xl font-bold leading-tight">{product.name}</h1>

          {/* SKU & Rating */}
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-muted-foreground">SKU: {product.sku || product.code}</span>

            {product.rating > 0 && (
              <div className="flex items-center gap-1">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground ml-1">
                  {product.rating.toFixed(1)} ({product.reviewCount || 0} reviews)
                </span>
              </div>
            )}
          </div>

          {/* Price Section */}
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">
                {applicableVolumePrice?.formattedValue || product.formattedPrice}
              </span>
              {applicableVolumePrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {product.formattedPrice}
                </span>
              )}
            </div>

            {/* Volume Pricing */}
            {product.volumePrices && product.volumePrices.length > 0 && (
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">Volume pricing available:</p>
                <ul className="mt-1 space-y-1">
                  {product.volumePrices.map((vp: VolumePrice, idx: number) => (
                    <li
                      key={idx}
                      className={
                        applicableVolumePrice === vp ? 'text-primary font-medium' : ''
                      }
                    >
                      {vp.minQuantity}
                      {vp.maxQuantity ? `-${vp.maxQuantity}` : '+'} units: {vp.formattedValue}/unit
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Availability */}
          <div className="flex items-center gap-2">
            <Badge className={availabilityDisplay.color}>
              <AvailabilityIcon className="h-3 w-3 mr-1" />
              {availabilityDisplay.text}
            </Badge>
            {product.stock > 0 && product.availability !== 'out-of-stock' && (
              <span className="text-sm text-muted-foreground">
                {product.stock} units available
              </span>
            )}
          </div>

          {/* Summary */}
          {product.summary && (
            <p className="text-muted-foreground leading-relaxed">{product.summary}</p>
          )}

          <Separator />

          {/* Quantity & Add to Cart */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Quantity:</span>
              <div className="flex items-center border rounded-md">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="h-10 w-10 rounded-none"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleQuantityChange(1)}
                  className="h-10 w-10 rounded-none"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleAddToCart}
                disabled={!product.purchasable || product.availability === 'out-of-stock'}
                className="flex-1 gap-2"
                size="lg"
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </Button>
              <Button variant="outline" size="lg" onClick={handleShare}>
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Promotions */}
          {product.potentialPromotions && product.potentialPromotions.length > 0 && (
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <h4 className="font-medium text-green-800 mb-2">Available Promotions</h4>
                <ul className="space-y-1">
                  {product.potentialPromotions.map((promo, idx) => (
                    <li key={idx} className="text-sm text-green-700">
                      • {promo.description || promo.name || `Promotion: ${promo.code}`}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="flex flex-col items-center text-center p-3 bg-muted/50 rounded-lg">
              <Truck className="h-6 w-6 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-muted/50 rounded-lg">
              <Shield className="h-6 w-6 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground">Secure Payment</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-muted/50 rounded-lg">
              <RefreshCw className="h-6 w-6 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground">Easy Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <Tabs defaultValue="description" className="mt-8">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="description">Description</TabsTrigger>
          {product.classifications && product.classifications.length > 0 && (
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
          )}
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="description" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {product.description ? (
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              ) : product.summary ? (
                <p className="text-muted-foreground">{product.summary}</p>
              ) : (
                <p className="text-muted-foreground italic">No description available.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {product.classifications && product.classifications.length > 0 && (
          <TabsContent value="specifications" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {product.classifications.map((classification: Classification) => (
                    <div key={classification.code}>
                      <h3 className="font-semibold text-lg mb-3">{classification.name}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {classification.features?.map((feature) => (
                          <div
                            key={feature.code}
                            className="flex justify-between py-2 border-b border-muted"
                          >
                            <span className="text-muted-foreground">{feature.name}</span>
                            <span className="font-medium text-right">
                              {feature.featureValues?.map((v) => v.value).join(', ')}
                              {feature.featureUnit && ` ${feature.featureUnit.symbol}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="reviews" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {product.reviewCount && product.reviewCount > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold">{product.rating.toFixed(1)}</div>
                    <div>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${
                              i < Math.floor(product.rating)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Based on {product.reviewCount} reviews
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <p className="text-muted-foreground italic">
                    Review details are not available in this view.
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No reviews yet for this product.</p>
                  <Button variant="outline" className="mt-4">
                    Be the first to review
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Categories Section */}
      {product.categories && product.categories.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg">Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {product.categories.map((cat: Category) => (
                <Link key={cat.code} href={`/catalog?category=${cat.code}`}>
                  <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                    {cat.name}
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
