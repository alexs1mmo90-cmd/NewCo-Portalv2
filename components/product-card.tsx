'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  rating: number;
  image: string;
  availability: 'in-stock' | 'low-stock' | 'out-of-stock';
  onAddToCart: (id: string) => void;
  /** Product code for detail page link. Falls back to id if not provided */
  productCode?: string;
}

export function ProductCard({
  id,
  name,
  price,
  rating,
  image,
  availability,
  onAddToCart,
  productCode,
}: ProductCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const detailUrl = `/catalog/${encodeURIComponent(productCode || id)}`;

  const getAvailabilityColor = () => {
    switch (availability) {
      case 'in-stock':
        return 'bg-green-100 text-green-800';
      case 'low-stock':
        return 'bg-yellow-100 text-yellow-800';
      case 'out-of-stock':
        return 'bg-red-100 text-red-800';
    }
  };

  const getAvailabilityText = () => {
    switch (availability) {
      case 'in-stock':
        return 'In Stock';
      case 'low-stock':
        return 'Low Stock';
      case 'out-of-stock':
        return 'Out of Stock';
    }
  };

  return (
    <Card className="h-full flex flex-col overflow-hidden hover:shadow-lg transition-shadow group">
      <CardContent className="p-0 flex flex-col flex-1">
        {/* Image Container - Clickable */}
        <Link href={detailUrl} className="relative h-48 bg-muted overflow-hidden block">
          <Image
            src={image || "/placeholder.svg"}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsFavorite(!isFavorite);
            }}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors z-10"
          >
            <Heart
              className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`}
            />
          </button>
          <Badge className={`absolute bottom-3 left-3 ${getAvailabilityColor()}`}>
            {getAvailabilityText()}
          </Badge>
        </Link>

        {/* Product Info */}
        <div className="p-4 flex flex-col flex-1">
          {/* Product Name - Clickable */}
          <Link href={detailUrl} className="hover:text-primary transition-colors">
            <h3 className="font-semibold text-sm leading-tight mb-2 line-clamp-2">
              {name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(rating)
                      ? 'fill-accent text-accent'
                      : 'text-muted-foreground'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground ml-1">{rating}</span>
          </div>

          {/* Price */}
          <div className="mb-4">
            <p className="text-lg font-bold text-primary">
              ${price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={() => onAddToCart(id)}
            disabled={availability === 'out-of-stock'}
            className="w-full mt-auto gap-2"
            size="sm"
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
