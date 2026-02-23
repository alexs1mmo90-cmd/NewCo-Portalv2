'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Download, Filter, Send, Eye, FileText } from 'lucide-react';
import { useState, useMemo } from 'react';

interface Invoice {
  id: string;
  date: string;
  dueDate: string;
  amount: number;
  rebateOffset: number;
  balanceDue: number;
  status: 'paid' | 'open' | 'overdue' | 'pending';
  poNumber: string;
  description: string;
}

interface Settlement {
  id: string;
  date: string;
  invoices: string[];
  totalAmount: number;
  rebateApplied: number;
  netAmount: number;
  status: 'completed' | 'processing' | 'pending' | 'failed';
}

const invoices: Invoice[] = [
  {
    id: 'INV-2024-0051',
    date: '2024-02-01',
    dueDate: '2024-03-02',
    amount: 45000.0,
    rebateOffset: 2250.0,
    balanceDue: 42750.0,
    status: 'open',
    poNumber: 'PO-2024-1234',
    description: 'Xerox printer equipment and supplies - January 2024',
  },
  {
    id: 'INV-2024-0048',
    date: '2024-01-15',
    dueDate: '2024-02-15',
    amount: 28500.0,
    rebateOffset: 1425.0,
    balanceDue: 27075.0,
    status: 'open',
    poNumber: 'PO-2024-1089',
    description: 'Lexmark printer supplies and maintenance',
  },
  {
    id: 'INV-2024-0045',
    date: '2023-12-20',
    dueDate: '2024-01-20',
    amount: 15200.0,
    rebateOffset: 760.0,
    balanceDue: 0.0,
    status: 'paid',
    poNumber: 'PO-2023-9999',
    description: 'Equipment rental and support services',
  },
  {
    id: 'INV-2024-0042',
    date: '2023-12-01',
    dueDate: '2024-01-01',
    amount: 32000.0,
    rebateOffset: 1600.0,
    balanceDue: 30400.0,
    status: 'overdue',
    poNumber: 'PO-2023-9850',
    description: 'Xerox VersaLink C7020 printers (qty 5)',
  },
  {
    id: 'INV-2024-0039',
    date: '2023-11-15',
    dueDate: '2023-12-15',
    amount: 12800.0,
    rebateOffset: 640.0,
    balanceDue: 12160.0,
    status: 'overdue',
    poNumber: 'PO-2023-9721',
    description: 'Supplies and consumables',
  },
  {
    id: 'INV-2024-0036',
    date: '2023-11-01',
    dueDate: '2023-12-01',
    amount: 22000.0,
    rebateOffset: 1100.0,
    balanceDue: 0.0,
    status: 'paid',
    poNumber: 'PO-2023-9600',
    description: 'Service and support package',
  },
];

const settlements: Settlement[] = [
  {
    id: 'SETTLE-2024-001',
    date: '2024-02-10',
    invoices: ['INV-2024-0045', 'INV-2024-0036'],
    totalAmount: 37200.0,
    rebateApplied: 1860.0,
    netAmount: 35340.0,
    status: 'completed',
  },
  {
    id: 'SETTLE-2024-002',
    date: '2024-01-15',
    invoices: ['INV-2024-0048'],
    totalAmount: 28500.0,
    rebateApplied: 1425.0,
    netAmount: 27075.0,
    status: 'processing',
  },
];

function getStatusColor(status: string) {
  switch (status) {
    case 'paid':
      return 'bg-green-100 text-green-800';
    case 'open':
      return 'bg-blue-100 text-blue-800';
    case 'overdue':
      return 'bg-red-100 text-red-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'processing':
      return 'bg-blue-100 text-blue-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default function BillingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const downloadSampleInvoice = (invoiceId: string) => {
    // Create a simple PDF-like text file for demonstration
    const invoiceData = invoices.find((inv) => inv.id === invoiceId);
    if (!invoiceData) return;

    const invoiceContent = `
INVOICE

Invoice Number: ${invoiceData.id}
Date: ${invoiceData.date}
Due Date: ${invoiceData.dueDate}
PO Number: ${invoiceData.poNumber}

Description:
${invoiceData.description}

=====================================
INVOICE SUMMARY
=====================================

Subtotal:           $${invoiceData.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
Rebate Offset:      -$${invoiceData.rebateOffset.toLocaleString('en-US', { minimumFractionDigits: 2 })}
─────────────────────────────────────
Total Due:          $${invoiceData.balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
Status:             ${invoiceData.status.toUpperCase()}

Payment Terms: Net 30
`;

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(invoiceContent));
    element.setAttribute('download', `${invoiceData.id}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalOpenBalance = invoices.reduce((sum, inv) => sum + inv.balanceDue, 0);
  const totalRebateOffsets = invoices.reduce((sum, inv) => sum + inv.rebateOffset, 0);
  const overdueAmount = invoices
    .filter((inv) => inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.balanceDue, 0);

  const filteredInvoices = useMemo(() => {
    let results = [...invoices];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        (inv) =>
          inv.id.toLowerCase().includes(query) ||
          inv.poNumber.toLowerCase().includes(query) ||
          inv.description.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      results = results.filter((inv) => inv.status === statusFilter);
    }

    return results;
  }, [searchQuery, statusFilter]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Billing & Payments</h1>
        <p className="text-muted-foreground mt-1">
          Manage invoices, track balances, and initiate settlement workflows
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Invoiced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalInvoiced.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">6 invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              ${totalOpenBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">4 invoices outstanding</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rebate Offsets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">
              ${totalRebateOffsets.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Applied to invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${overdueAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">2 overdue invoices</p>
          </CardContent>
        </Card>
      </div>

      {/* Invoices Section */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Invoices</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">View and manage all invoices</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download size={16} />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 mb-4">
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-xs">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by invoice ID, PO number..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Invoice ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">PO Number</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Amount</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Rebate Offset</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Balance Due</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-sm">{invoice.id}</td>
                    <td className="py-3 px-4 text-sm">{invoice.date}</td>
                    <td className="py-3 px-4 text-sm">{invoice.poNumber}</td>
                    <td className="py-3 px-4 text-sm font-medium text-right">
                      ${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-accent font-medium">
                      -${invoice.rebateOffset.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-right">
                      ${invoice.balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <Button variant="ghost" size="sm" onClick={() => downloadSampleInvoice(invoice.id)}>
                          <Download size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Settlement Workflows Section */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Settlement Workflows</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Recent settlements and payment records</p>
            </div>
            <Button className="gap-2">
              <Send size={16} />
              Initiate Settlement
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {settlements.map((settlement) => (
              <div key={settlement.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{settlement.id}</h4>
                    <p className="text-sm text-muted-foreground">
                      {settlement.invoices.length} invoice(s) • Settled on {settlement.date}
                    </p>
                  </div>
                  <Badge className={getStatusColor(settlement.status)}>
                    {settlement.status.charAt(0).toUpperCase() + settlement.status.slice(1)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                  <div>
                    <p className="text-muted-foreground">Total Amount</p>
                    <p className="font-semibold">
                      ${settlement.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Rebate Applied</p>
                    <p className="font-semibold text-accent">
                      -${settlement.rebateApplied.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Net Amount</p>
                    <p className="font-semibold">
                      ${settlement.netAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="flex items-center justify-end">
                    <Button variant="outline" size="sm" className="bg-transparent">
                      View Details
                    </Button>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  Invoices: {settlement.invoices.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
