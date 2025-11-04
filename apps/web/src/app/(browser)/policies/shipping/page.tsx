import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Zap } from "lucide-react";

export default function ShippingPolicyPage() {
  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Shipping & Delivery Policy</h1>
        <p className="text-muted-foreground text-lg">
          Instant digital delivery - Access your purchased content immediately.
        </p>
      </div>

      <Alert className="mb-8 border-green-500/50 bg-green-500/10">
        <Zap className="h-4 w-4 text-green-500" />
        <AlertTitle className="text-green-500">Instant Digital Delivery</AlertTitle>
        <AlertDescription>
          All our products are digital and delivered instantly upon successful payment. No physical shipping required.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Digital Product Delivery</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Delivery Timeline</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Instant Access (0 minutes)</h3>
                <p className="text-muted-foreground">
                  All digital products (notebooks, articles, and content) are delivered instantly upon successful payment confirmation. You will gain immediate access to your purchased content.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Maximum Delivery Time</h3>
                <p className="text-muted-foreground">
                  In rare cases of technical issues or payment gateway delays, delivery may take up to 24 hours. If you don&apos;t receive access within this timeframe, please contact our support team immediately.
                </p>
              </div>
            </div>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. How Delivery Works</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Complete Purchase</h3>
                  <p className="text-muted-foreground text-sm">
                    Complete your payment through our secure Razorpay payment gateway.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Payment Confirmation</h3>
                  <p className="text-muted-foreground text-sm">
                    Once payment is confirmed, the content is automatically added to your library.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Instant Access</h3>
                  <p className="text-muted-foreground text-sm">
                    Access your purchased content immediately from your Library section.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Accessing Your Content</h2>
            <p className="text-muted-foreground mb-4">
              After successful purchase, you can access your digital content by:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Navigating to your profile page</li>
              <li>Clicking on the &ldquo;Library&rdquo; tab</li>
              <li>Viewing all your purchased notebooks and content</li>
              <li>Opening and reading anytime, anywhere</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. No Physical Shipping</h2>
            <p className="text-muted-foreground">
              Infobite is a 100% digital platform. We do not sell or ship physical products. All our content is delivered electronically, which means:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4 mt-4">
              <li>No shipping charges</li>
              <li>No waiting for delivery</li>
              <li>No customs or import duties</li>
              <li>Instant access from anywhere in the world</li>
              <li>Environment-friendly digital delivery</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Delivery Confirmation</h2>
            <p className="text-muted-foreground">
              You will receive delivery confirmation through:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4 mt-4">
              <li>Email notification with purchase details</li>
              <li>Immediate update in your Library section</li>
              <li>Transaction confirmation from Razorpay</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Delivery Issues</h2>
            <p className="text-muted-foreground mb-4">
              If you experience any issues with accessing your purchased content:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Wait for 10-15 minutes as payment confirmation may be delayed</li>
              <li>Check your Library section on your profile page</li>
              <li>Verify payment was successful in your bank/payment app</li>
              <li>Contact our support team at mauryaarman5@gmail.com with your transaction ID</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Our support team will resolve any delivery issues within 24 hours and ensure you get access to your purchased content.
            </p>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Permanent Access</h2>
            <p className="text-muted-foreground">
              Once delivered, you have lifetime access to your purchased digital content. You can:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4 mt-4">
              <li>Access content anytime from any device</li>
              <li>Re-read and reference content unlimited times</li>
              <li>Download for offline reading (where applicable)</li>
              <li>Access updates and revisions made by authors</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Contact Support</h2>
            <p className="text-muted-foreground">
              For any questions or issues regarding delivery of your digital content, please contact us at:
            </p>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="font-semibold">Email</p>
              <p className="text-muted-foreground">mauryaarman5@gmail.com</p>
              <p className="font-semibold mt-3">Response Time</p>
              <p className="text-muted-foreground">Within 24 hours</p>
            </div>
          </section>

          <Separator className="my-6" />

          <section>
            <p className="text-sm text-muted-foreground">
              <strong>Last updated:</strong> October 19, 2025
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              This Shipping & Delivery Policy is part of our Terms & Conditions. By making a purchase on Infobite, you agree to this policy.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
