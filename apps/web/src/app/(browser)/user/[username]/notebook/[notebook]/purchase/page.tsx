"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ShoppingCart, Check, Lock, BookOpen } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { gql } from "@apollo/client";
import client from "@/lib/apolloClient";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";

const GET_NOTEBOOK = gql`
  query GetNotebook($slug: String!) {
    notebook(slug: $slug) {
      id
      name
      slug
      overview
      cover
      price
      isFree
      isPurchasedByUser
      pagesCount
      user {
        firstName
        lastName
        username
        profilePicture
        isSelf
      }
    }
  }
`;

const PURCHASE_NOTEBOOK_MUTATION = gql`
  mutation PurchaseNotebook($notebookSlug: String!, $provider: String!, $successUrl: String!, $cancelUrl: String!) {
    purchaseNotebook(
      notebookSlug: $notebookSlug
      provider: $provider
      successUrl: $successUrl
      cancelUrl: $cancelUrl
    ) {
      ... on NotebookAuthenticationError {
        __typename
        message
      }
      ... on NotebookPermissionError {
        __typename
        message
      }
      ... on CheckoutSession {
        checkoutUrl
        provider
        purchaseId
        sessionId
      }
      ... on PurchaseSuccess {
        __typename
        message
        success
        purchase {
          currency
          id
          pricePaid
        }
      }
    }
  }
`;

interface NotebookData {
  id: string;
  name: string;
  slug: string;
  overview: string;
  cover?: string;
  price?: number;
  isFree?: boolean;
  isPurchasedByUser?: boolean;
  pagesCount?: number;
  user: {
    firstName: string;
    lastName: string;
    username: string;
    profilePicture?: string;
    isSelf?: boolean;
  };
}

export default function PurchasePage({
  params,
}: {
  params: { username: string; notebook: string };
}) {
  const [notebookData, setNotebookData] = useState<NotebookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useUser();

  useEffect(() => {
    const fetchNotebook = async () => {
      try {
        const response = await client.query({
          query: GET_NOTEBOOK,
          variables: { slug: params.notebook },
          fetchPolicy: "network-only",
        });

        if (response.data?.notebook) {
          setNotebookData(response.data.notebook);
        }
      } catch (error) {
        console.error("Error fetching notebook:", error);
        toast({
          title: "Error",
          description: "Failed to load notebook details.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchNotebook();
  }, [params.notebook, toast]);

  const handlePurchase = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to purchase this notebook.",
        variant: "destructive",
      });
      return;
    }

    setIsPurchasing(true);

    try {
      // Get current URL for success redirect
      const currentUrl = window.location.href;
      
      const response = await client.mutate({
        mutation: PURCHASE_NOTEBOOK_MUTATION,
        variables: {
          notebookSlug: params.notebook,
          provider: "razorpay",
          successUrl: currentUrl,
          cancelUrl: "",
        },
      });

      if (response.data?.purchaseNotebook?.__typename === "NotebookAuthenticationError") {
        toast({
          title: "Authentication Required",
          description: response.data.purchaseNotebook.message || "Please log in to purchase this notebook.",
          variant: "destructive",
        });
        setIsPurchasing(false);
        return;
      }

      if (response.data?.purchaseNotebook?.__typename === "NotebookPermissionError") {
        toast({
          title: "Purchase Failed",
          description: response.data.purchaseNotebook.message || "Unable to purchase this notebook.",
          variant: "destructive",
        });
        setIsPurchasing(false);
        return;
      }

      if (response.data?.purchaseNotebook?.__typename === "CheckoutSession") {
        const { checkoutUrl } = response.data.purchaseNotebook;
        
        // Redirect to payment gateway
        if (checkoutUrl) {
          window.location.href = checkoutUrl;
        } else {
          toast({
            title: "Error",
            description: "Failed to initialize payment. Please try again.",
            variant: "destructive",
          });
          setIsPurchasing(false);
        }
      }
    } catch (error: any) {
      console.error("Error purchasing notebook:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to purchase notebook. Please try again.",
        variant: "destructive",
      });
      setIsPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!notebookData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Notebook Not Found</h2>
          <Button asChild>
            <Link href={`/user/${params.username}/notebook/${params.notebook}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Redirect if already purchased or free
  if (notebookData.isPurchasedByUser || notebookData.isFree || notebookData.user.isSelf) {
    router.push(`/user/${params.username}/notebook/${params.notebook}`);
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Button variant="ghost" className="mb-6" asChild>
          <Link href={`/user/${params.username}/notebook/${params.notebook}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Notebook
          </Link>
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Side - Notebook Preview */}
          <div className="space-y-4">
            <Card className="overflow-hidden">
              {notebookData.cover ? (
                <div className="relative w-full aspect-[2/3]">
                  <img
                    src={notebookData.cover}
                    alt={notebookData.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full aspect-[2/3] bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center">
                  <BookOpen className="h-20 w-20 text-primary/60" />
                </div>
              )}
            </Card>
          </div>

          {/* Right Side - Purchase Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{notebookData.name}</CardTitle>
                <CardDescription>
                  by {notebookData.user.firstName} {notebookData.user.lastName} (@{notebookData.user.username})
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Overview</h3>
                  <p className="text-sm text-muted-foreground">{notebookData.overview}</p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Pages</span>
                    <Badge variant="secondary">{notebookData.pagesCount || 0} pages</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Access</span>
                    <Badge className="bg-green-500">Lifetime</Badge>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-2xl text-primary">
                      ₹{notebookData.price ? Number(notebookData.price).toFixed(2) : "0.00"}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-3">
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-lg py-6"
                  onClick={handlePurchase}
                  disabled={isPurchasing}
                >
                  {isPurchasing ? (
                    <>
                      <div className="h-5 w-5 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Pay Now
                    </>
                  )}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  <Lock className="inline h-3 w-3 mr-1" />
                  Secure payment processing
                </p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
