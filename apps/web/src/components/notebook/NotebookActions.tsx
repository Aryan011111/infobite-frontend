"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { BookOpen, Edit3, ShoppingCart, Plus } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { gql } from "@apollo/client";
import client from "@/lib/apolloClient";
import { useRouter } from "next/navigation";

interface NotebookActionsProps {
  notebook: {
    slug: string;
    price?: number;
    isFree?: boolean;
    isPurchasedByUser?: boolean;
    indexPage?: {
      slug: string;
    };
    user?: {
      isSelf?: boolean;
    };
  };
  username: string;
}

// Purchase feature temporarily disabled
/* const PURCHASE_NOTEBOOK_MUTATION = gql`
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
`; */

// Mutation for adding free notebooks to library (Purchase feature disabled)
const ADD_TO_LIBRARY_MUTATION = gql`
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

export const NotebookActions = ({ notebook, username }: NotebookActionsProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  // Determine if user can access the notebook
  const canAccess = notebook.user?.isSelf || notebook.isPurchasedByUser;

  const handleAddToLibrary = async () => {
    setIsAdding(true);

    try {
      const response = await client.mutate({
        mutation: ADD_TO_LIBRARY_MUTATION,
        variables: {
          notebookSlug: notebook.slug,
          provider: "",
          successUrl: "",
          cancelUrl: "",
        },
      });

      if (response.data?.purchaseNotebook?.__typename === "NotebookAuthenticationError") {
        toast({
          title: "Authentication Required",
          description: response.data.purchaseNotebook.message || "Please log in to add this notebook to your library.",
          variant: "destructive",
        });
        setIsAdding(false);
        return;
      }

      if (response.data?.purchaseNotebook?.__typename === "NotebookPermissionError") {
        toast({
          title: "Failed to Add",
          description: response.data.purchaseNotebook.message || "Unable to add this notebook to your library.",
          variant: "destructive",
        });
        setIsAdding(false);
        return;
      }

      if (response.data?.purchaseNotebook?.__typename === "PurchaseSuccess") {
        // Free notebook - instant addition to library
        toast({
          title: "Added to Library!",
          description: response.data.purchaseNotebook.message || "This notebook has been added to your library.",
        });

        // Refresh the page to update the UI
        router.refresh();
        setIsAdding(false);
      }

      if (response.data?.purchaseNotebook?.__typename === "CheckoutSession") {
        // Paid notebook - should not happen for free notebooks, but handle just in case
        const { checkoutUrl } = response.data.purchaseNotebook;
        if (checkoutUrl) {
          window.location.href = checkoutUrl;
        }
      }
    } catch (error: any) {
      console.error("Error adding notebook to library:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add notebook to library. Please try again.",
        variant: "destructive",
      });
      setIsAdding(false);
    }
  };

  return (
    <div className={`grid gap-3 ${notebook.user?.isSelf ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {/* Show Open Notebook button only if user has access */}
      {notebook.indexPage?.slug && canAccess ? (
        <Button variant="default" className="w-full" asChild>
          <Link
            href={`/user/${username}/notebook/${notebook.slug}/read/${notebook.indexPage.slug}`}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Open Notebook
          </Link>
        </Button>
      ) : notebook.indexPage?.slug && notebook.isFree && !notebook.isPurchasedByUser ? (
        // Show "Add to Library" button for free notebooks that haven't been added
        <Button 
          variant="default" 
          className="w-full bg-blue-600 hover:bg-blue-700" 
          onClick={handleAddToLibrary}
          disabled={isAdding}
        >
          {isAdding ? (
            <>
              <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Adding...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Add to Library
            </>
          )}
        </Button>
      ) : notebook.indexPage?.slug && !canAccess ? (
        // Show "Coming Soon" for paid notebooks (purchase feature disabled)
        <Button 
          variant="default" 
          className="w-full bg-muted hover:bg-muted cursor-not-allowed" 
          disabled
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Purchase Coming Soon
        </Button>
      ) : (
        // No pages yet
        <Button variant="default" className="w-full" disabled>
          <BookOpen className="h-4 w-4 mr-2" />
          No Pages Yet
        </Button>
      )}
      
      {/* Edit button for notebook owners */}
      {notebook.user?.isSelf && (
        <Button variant="outline" className="w-full" asChild>
          <Link href={`/user/${username}/notebook/${notebook.slug}/edit`}>
            <Edit3 className="h-4 w-4 mr-2" />
            Edit Pages
          </Link>
        </Button>
      )}
    </div>
  );
};
