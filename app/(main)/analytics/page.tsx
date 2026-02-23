'use client';

import React from "react"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendChart } from '@/components/trend-chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TrendingUp, Users, ShoppingCart, DollarSign } from 'lucide-react';

interface MetricCard {
  title: string;
  value: string;
  change: string;
  changePositive: boolean;
  icon: React.ReactNode;
}

const metrics: MetricCard[] = [
  {
    title: 'Total Revenue',
    value: '$2,847,500',
    change: '+12.5%',
    changePositive: true,
    icon: <DollarSign className="h-6 w-6" />,
  },
  {
    title: 'Total Orders',
    value: '1,247',
    change: '+8.2%',
    changePositive: true,
    icon: <ShoppingCart className="h-6 w-6" />,
  },
  {
    title: 'Active Partners',
    value: '342',
    change: '+4.3%',
    changePositive: true,
    icon: <Users className="h-6 w-6" />,
  },
  {
    title: 'Order Growth',
    value: '+18.7%',
    change: 'vs last month',
    changePositive: true,
    icon: <TrendingUp className="h-6 w-6" />,
  },
];

const topProducts = [
  {
    name: 'Enterprise Server License',
    orders: 234,
    revenue: 3510000,
  },
  {
    name: 'Cloud Integration Suite',
    orders: 187,
    revenue: 1589500,
  },
  {
    name: 'Data Analytics Platform',
    orders: 156,
    revenue: 3432000,
  },
  {
    name: 'Business Intelligence Dashboard',
    orders: 142,
    revenue: 2684400,
  },
  {
    name: 'Security Management Tool',
    orders: 118,
    revenue: 1475000,
  },
];

const topPartners = [
  {
    name: 'CloudFirst Solutions',
    orders: 156,
    revenue: 285000,
    growth: '+24%',
  },
  {
    name: 'Enterprise Systems Ltd',
    orders: 142,
    revenue: 268400,
    growth: '+18%',
  },
  {
    name: 'Tech Solutions Inc',
    orders: 134,
    revenue: 245600,
    growth: '+12%',
  },
  {
    name: 'Global Retail Corp',
    orders: 118,
    revenue: 198900,
    growth: '+9%',
  },
  {
    name: 'Digital Innovations Inc',
    orders: 97,
    revenue: 156200,
    growth: '+5%',
  },
];

export default function AnalyticsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Analytics & Insights</h1>
          <p className="text-muted-foreground mt-1">
            Monitor partner performance and business metrics
          </p>
        </div>
        <Select>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Last 30 days" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7days">Last 7 days</SelectItem>
            <SelectItem value="30days">Last 30 days</SelectItem>
            <SelectItem value="90days">Last 90 days</SelectItem>
            <SelectItem value="year">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold mt-2">{metric.value}</p>
                  <p
                    className={`text-sm mt-2 ${
                      metric.changePositive ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {metric.change}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-lg ${
                    metric.changePositive ? 'bg-green-100' : 'bg-red-100'
                  }`}
                >
                  <div
                    className={`${
                      metric.changePositive ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {metric.icon}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <TrendChart />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topProducts.map((product, index) => (
              <div key={index} className="border-b pb-4 last:border-0">
                <p className="font-medium text-sm line-clamp-2">{product.name}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-muted-foreground">
                    {product.orders} orders
                  </span>
                  <span className="text-sm font-semibold">
                    ${(product.revenue / 1000).toFixed(0)}K
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Partners by Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">
                    Partner Name
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">
                    Orders
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">
                    Revenue
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">
                    Growth
                  </th>
                </tr>
              </thead>
              <tbody>
                {topPartners.map((partner, index) => (
                  <tr
                    key={index}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium">{partner.name}</td>
                    <td className="py-3 px-4 text-sm text-right">{partner.orders}</td>
                    <td className="py-3 px-4 text-sm font-medium text-right">
                      ${partner.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-green-600">
                      {partner.growth}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
