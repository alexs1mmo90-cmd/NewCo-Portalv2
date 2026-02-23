'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronDown, Filter } from 'lucide-react';
import { useState } from 'react';
import type { Facet } from '@/lib/types/product';

interface ProductFiltersProps {
  facets: Facet[];
  onFacetClick: (query: string) => void;
  loading?: boolean;
}

export function ProductFilters({
  facets = [],
  onFacetClick,
  loading = false,
}: ProductFiltersProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    category: true,
    manufacturer: true,
    price: true,
  });

  const toggleSection = (sectionCode: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionCode]: !prev[sectionCode],
    }));
  };

  // Map facet codes to display names
  const facetDisplayNames: Record<string, string> = {
    'category': 'Category',
    'allCategories': 'All Categories',
    'manufacturer': 'Brand',
    'brand': 'Brand',
    'price': 'Price Range',
    'availableInStores': 'Store Availability',
    'stockLevelStatus': 'Stock Status',
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Filters</h3>
        </div>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[1, 2, 3].map((j) => (
                <div key={j} className="flex items-center space-x-2">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // No facets available
  if (!facets || facets.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Filters</h3>
        </div>
        <Card>
          <CardContent className="py-6 text-center text-sm text-muted-foreground">
            No filters available
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Header */}
      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">Filters</h3>
      </div>

      {/* Filter Sections - one per facet */}
      {facets.map((facet) => {
        if (!facet.values || facet.values.length === 0) return null;
        
        const isExpanded = expandedSections[facet.code] ?? true;
        const displayName = facetDisplayNames[facet.code] || facet.name;

        return (
          <Card key={facet.code}>
            <CardHeader
              className="pb-3 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => toggleSection(facet.code)}
            >
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{displayName}</CardTitle>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </CardHeader>

            {isExpanded && (
              <CardContent className="space-y-3">
                {facet.values.map((value) => (
                  <div key={value.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={value.id}
                      checked={value.selected}
                      onCheckedChange={() => onFacetClick(value.query)}
                    />
                    <label
                      htmlFor={value.id}
                      className="text-sm cursor-pointer flex items-center justify-between flex-1"
                    >
                      <span>{value.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({value.count})
                      </span>
                    </label>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
