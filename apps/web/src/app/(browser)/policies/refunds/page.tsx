import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function RefundsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Cancellations and Refunds Policy</h1>
        <p className="text-muted-foreground">
          Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      <Alert className="mb-6">
        <CheckCircle2 className="h-4 w-4" />
        <AlertTitle>7-Day Money-Back Guarantee</AlertTitle>
        <AlertDescription>
          We stand behind the quality of our content. If you&apos;re not satisfied with your purchase, request a refund within 7 days.
        </AlertDescription>
      </Alert>

      <Card>
        <CardContent className="prose dark:prose-invert max-w-none pt-6">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Refund Eligibility</h2>
            <p className="text-muted-foreground mb-4">
              You are eligible for a full refund if:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>You request a refund within 7 days of purchase</li>
              <li>The content is significantly different from what was described</li>
              <li>You experienced technical issues that prevented access to the content</li>
              <li>The content was not delivered as promised</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Non-Refundable Items</h2>
            <p className="text-muted-foreground mb-4">
              Refunds will not be provided for:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Purchases made more than 7 days ago</li>
              <li>Free content added to your library</li>
              <li>Content that has been completed/fully read</li>
              <li>Change of mind after 7 days</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">How to Request a Refund</h2>
            <p className="text-muted-foreground mb-4">
              To request a refund:
            </p>
            <ol className="list-decimal pl-6 text-muted-foreground space-y-2">
              <li>Contact our support team at mauryaarman5@gmail.com</li>
              <li>Include your order number and reason for the refund</li>
              <li>We will review your request within 2-3 business days</li>
              <li>If approved, refunds are processed within 5-7 business days</li>
            </ol>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Cancellations</h2>
            <p className="text-muted-foreground mb-4">
              For notebook purchases:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>All sales are final once access is granted</li>
              <li>You cannot cancel a purchase after accessing the content</li>
              <li>However, you can still request a refund within the 7-day window if you meet the eligibility criteria</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Refund Processing</h2>
            <p className="text-muted-foreground mb-4">
              When a refund is approved:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Refunds are issued to the original payment method</li>
              <li>Processing time varies by payment provider (typically 5-10 business days)</li>
              <li>You will receive an email confirmation once processed</li>
              <li>Access to the refunded content will be revoked</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Partial Refunds</h2>
            <p className="text-muted-foreground">
              In some cases, partial refunds may be granted at our discretion, particularly if technical issues affected only part of your experience or if you&apos;ve already consumed a significant portion of the content.
            </p>
          </section>

          <Separator className="my-6" />

          <section>
            <h2 className="text-2xl font-semibold mb-4">Questions?</h2>
            <p className="text-muted-foreground">
              If you have any questions about our refund policy, please contact us at mauryaarman5@gmail.com
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
