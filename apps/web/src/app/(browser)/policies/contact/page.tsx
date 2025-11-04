import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
        <p className="text-muted-foreground text-lg">
          Have questions or feedback? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              For general inquiries and support
            </p>
            <a 
              href="mailto:mauryaarman5@gmail.com" 
              className="text-primary hover:underline font-medium"
            >
              mauryaarman5@gmail.com
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              G/1403, Azad Nagar Paisar Barabanki<br />
              Uttar Pradesh, India
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Get in Touch</CardTitle>
          <CardDescription>
            We typically respond within 24-48 hours
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Customer Support</h3>
            <p className="text-sm text-muted-foreground">
              For issues with purchases, access, or technical problems, please email us with your account details and a description of the issue.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Business Inquiries</h3>
            <p className="text-sm text-muted-foreground">
              For partnership opportunities or business-related questions, please reach out to our business team.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Feedback & Suggestions</h3>
            <p className="text-sm text-muted-foreground">
              We value your feedback! Share your ideas on how we can improve InfoBite.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
