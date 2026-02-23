'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CheckCircle, CreditCard, Building2, Lock, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

type PaymentMethod = 'account' | 'credit-card';
type CheckoutStep = 'shipping' | 'payment' | 'confirmation';

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('shipping');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('account');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleContinue = () => {
    if (currentStep === 'shipping') {
      setCurrentStep('payment');
    } else if (currentStep === 'payment') {
      setIsProcessing(true);
      // Simulate payment processing
      setTimeout(() => {
        setCurrentStep('confirmation');
        setIsProcessing(false);
      }, 2000);
    }
  };

  const handleBack = () => {
    if (currentStep === 'payment') {
      setCurrentStep('shipping');
    }
  };

  const orderTotal = 34800;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Checkout</h1>
        <p className="text-muted-foreground mt-1">
          Complete your purchase of enterprise printers
        </p>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-2">
        {(['shipping', 'payment', 'confirmation'] as const).map(
          (step, index, arr) => (
            <div key={step} className="flex items-center gap-2 flex-1">
              <div
                className={`h-10 w-10 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${
                  currentStep === step
                    ? 'bg-primary text-primary-foreground'
                    : arr.indexOf(currentStep) > index
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {arr.indexOf(currentStep) > index ? '✓' : index + 1}
              </div>
              <span
                className={`text-sm font-medium ${
                  currentStep === step
                    ? 'text-primary'
                    : 'text-muted-foreground'
                }`}
              >
                {step.charAt(0).toUpperCase() + step.slice(1)}
              </span>
              {index < arr.length - 1 && (
                <div
                  className={`h-1 flex-1 ${
                    arr.indexOf(currentStep) > index
                      ? 'bg-primary'
                      : 'bg-muted'
                  }`}
                />
              )}
            </div>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {currentStep === 'shipping' && (
            <Card>
              <CardHeader>
                <CardTitle>Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input placeholder="First Name" defaultValue="John" />
                  <Input placeholder="Last Name" defaultValue="Smith" />
                </div>
                <Input
                  placeholder="Company"
                  defaultValue="Tech Solutions Inc"
                />
                <Input
                  placeholder="Address"
                  defaultValue="123 Business Park Drive"
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input placeholder="City" defaultValue="San Francisco" />
                  <Input placeholder="State" defaultValue="CA" />
                  <Input placeholder="ZIP Code" defaultValue="94105" />
                </div>
                <Input placeholder="Country" defaultValue="United States" />

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                  <p className="text-sm font-semibold text-blue-900">
                    Delivery Information
                  </p>
                  <p className="text-sm text-blue-800 mt-2">
                    Large format printers will be delivered within 5-7 business
                    days. Our logistics team will contact you to schedule delivery.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 'payment' && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup value={paymentMethod} onValueChange={(val) => setPaymentMethod(val as PaymentMethod)}>
                  {/* Pay by Account */}
                  <div className="border border-border rounded-lg p-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <RadioGroupItem value="account" id="account" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-5 w-5 text-primary" />
                          <span className="font-semibold">Pay by Account</span>
                          <Badge variant="secondary" className="text-xs">Recommended for Partners</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Pay using your established partner account. Invoices will be
                          sent to your accounting department.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Credit Card */}
                  <div className="border border-border rounded-lg p-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <RadioGroupItem value="credit-card" id="credit-card" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-5 w-5 text-primary" />
                          <span className="font-semibold">Credit Card</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Pay with Visa, Mastercard, or American Express.
                        </p>
                      </div>
                    </label>
                  </div>
                </RadioGroup>

                {/* Payment Details */}
                <div className="mt-6 pt-6 border-t border-border">
                  {paymentMethod === 'account' ? (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-semibold">Account Number</label>
                        <Input
                          placeholder="Your partner account number"
                          defaultValue="PA-2024-001234"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold">
                          Cost Center (Optional)
                        </label>
                        <Input
                          placeholder="Cost center for accounting"
                          defaultValue="CC-5678"
                          className="mt-1"
                        />
                      </div>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-green-900">
                          Account Benefits
                        </p>
                        <ul className="text-sm text-green-800 mt-2 space-y-1">
                          <li>✓ Net 30 payment terms</li>
                          <li>✓ Eligible for volume rebates</li>
                          <li>✓ Automatic invoice generation</li>
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-semibold">
                          Cardholder Name
                        </label>
                        <Input
                          placeholder="Name on card"
                          defaultValue="John Smith"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold">
                          Card Number
                        </label>
                        <Input
                          placeholder="1234 5678 9012 3456"
                          defaultValue="4532 •••• •••• 8910"
                          disabled
                          className="mt-1"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-semibold">
                            Expiry Date
                          </label>
                          <Input
                            placeholder="MM/YY"
                            defaultValue="12/26"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold">CVV</label>
                          <Input
                            placeholder="•••"
                            type="password"
                            defaultValue="•••"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
                        <Lock className="h-4 w-4" />
                        <span>Your payment information is encrypted and secure</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 'confirmation' && (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="flex justify-center mb-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-400 rounded-full animate-pulse opacity-30" />
                    <CheckCircle className="h-16 w-16 text-green-600 relative" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold mt-4">Order Confirmed!</h2>
                <p className="text-muted-foreground mt-2">
                  Order #ORD-2024-00789
                </p>
                <p className="text-sm text-muted-foreground mt-4">
                  A confirmation email has been sent to john.smith@techsolutions.com
                </p>
                <div className="mt-8 space-y-2">
                  <p className="font-semibold">What happens next?</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>✓ Your order is being prepared for shipment</li>
                    <li>✓ You will receive tracking information via email</li>
                    <li>✓ Delivery expected within 5-7 business days</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Items */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Xerox VersaLink C7020</span>
                  <span>$12,500</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Lexmark MS826de x 2</span>
                  <span>$9,600</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>$22,100</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span className="text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax (8%)</span>
                  <span>$1,768</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">
                  ${orderTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* Partner Discount Info */}
              {paymentMethod === 'account' && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-sm text-purple-900">
                  <p className="font-semibold">Partner Discount Applied</p>
                  <p className="mt-1">You are eligible for 5% volume discount on future orders.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        {currentStep !== 'shipping' && (
          <Button
            variant="outline"
            onClick={handleBack}
            className="gap-2 bg-transparent"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        )}
        {currentStep !== 'confirmation' && (
          <Button
            onClick={handleContinue}
            disabled={isProcessing}
            className="flex-1 gap-2"
          >
            {isProcessing ? 'Processing...' : 'Continue'}
          </Button>
        )}
        {currentStep === 'confirmation' && (
          <>
            <Link href="/orders" className="flex-1">
              <Button className="w-full">View My Orders</Button>
            </Link>
            <Link href="/catalog" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">Continue Shopping</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
