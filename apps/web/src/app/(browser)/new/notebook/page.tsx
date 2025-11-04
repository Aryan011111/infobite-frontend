"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { BookOpen, FileText, Image as ImageIcon, DollarSign } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { gql } from "@apollo/client";
import client from "@/lib/apolloClient";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";

const Page = () => {
  const [formData, setFormData] = useState({
    name: "",
    overview: "",
    price: "",
    isFree: true,
  });
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers and decimal point
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      setFormData((prev) => ({
        ...prev,
        price: value,
      }));
    }
  };

  const handleIsFreeChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      isFree: checked,
      price: checked ? "" : prev.price, // Clear price if switching to free
    }));
  };

  const CREATE_NOTEBOOK_MUTATION = gql`
    mutation CreateNotebook($name: String!, $overview: String!, $isFree: Boolean!, $price: Float) {
      createNotebook(name: $name, overview: $overview, isFree: $isFree, price: $price) {
        ... on NotebookType {
          id
          name
          cover
          createdAt
          hasPages
          slug
          pagesCount
          overview
          price
          isFree
        }
        ... on NotebookAuthenticationError {
          __typename
          message
        }
      }
    }
  `;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate price if not free
      if (!formData.isFree && (!formData.price || parseFloat(formData.price) <= 0)) {
        toast({
          title: "Invalid Price",
          description: "Please enter a valid price greater than 0 for paid notebooks.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      const response = await client.mutate({
        mutation: CREATE_NOTEBOOK_MUTATION,
        variables: {
          name: formData.name,
          overview: formData.overview,
          isFree: formData.isFree,
          price: formData.isFree ? null : parseFloat(formData.price),
        },
      });

      if (response.data?.createNotebook?.__typename === "NotebookAuthenticationError") {
        toast({
          title: "Authentication Error",
          description: response.data.createNotebook.message || "You must be logged in to create a notebook.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      if (response.data?.createNotebook) {
        toast({
          title: "Notebook Created",
          description: "Your notebook has been created successfully.",
        });
        
        if (user?.username) {
          router.push(`/user/${user.username}/notebook/${response.data.createNotebook.slug}`);
        }
      }
    } catch (error: any) {
      console.error("Error creating notebook:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create notebook. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Simplified validation since pricing is disabled
  const isFormValid = formData.name.trim() && formData.overview.trim();

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Create New Notebook
              </h1>
              <p className="text-muted-foreground">
                Design your personal knowledge sanctuary
              </p>
            </div>
          </div>
          <Separator />
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Notebook Details Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-6">
                  <FileText className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Notebook Details
                  </h2>
                </div>

                <div className="space-y-6">
                  {/* Name Field */}
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">
                      Notebook Name *
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter a meaningful name for your notebook..."
                      className="w-full"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Choose a name that clearly describes the notebook&apos;s topic
                      or purpose
                    </p>
                  </div>

                  {/* Overview Field */}
                  <div className="space-y-2">
                    <Label htmlFor="overview" className="text-sm font-medium">
                      Overview *
                    </Label>
                    <Textarea
                      id="overview"
                      name="overview"
                      value={formData.overview}
                      onChange={handleInputChange}
                      placeholder="Describe what this notebook will contain, its goals, and how you plan to use it..."
                      className="min-h-[120px] resize-none"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Provide a clear overview to help you and others understand
                      the notebook&apos;s scope
                    </p>
                  </div>
                </div>
              </div>

              {/* Pricing Section - Currently Disabled */}
              {/* <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-6">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Pricing
                  </h2>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                    <div className="space-y-0.5">
                      <Label htmlFor="isFree" className="text-base font-medium">
                        Paid
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Charge for access to this notebook
                      </p>
                    </div>
                    <Switch
                      id="isFree"
                      checked={!formData.isFree}
                      onCheckedChange={(checked) => handleIsFreeChange(!checked)}
                    />
                  </div>

                  {!formData.isFree && (
                    <div className="space-y-2">
                      <Label htmlFor="price" className="text-sm font-medium">
                        Price (INR) *
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          ₹
                        </span>
                        <Input
                          id="price"
                          name="price"
                          type="text"
                          inputMode="decimal"
                          value={formData.price}
                          onChange={handlePriceChange}
                          placeholder="0.00"
                          className="pl-7"
                          required={!formData.isFree}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Set a price for your notebook (minimum $0.01) can be changed later
                      </p>
                    </div>
                  )}
                </div>
              </div> */}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <ImageIcon className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Cover Image
                </h2>
              </div>
              <p className="text-sm text-muted-foreground">
                Notebook covers can be added from settings after creation.
              </p>
            </div>
          </div>

          {/* Submit Section */}
          <div className="flex justify-between items-center pt-6 border-t border-border">
            <div className="text-sm text-muted-foreground">
              <span className="text-destructive">*</span> Required fields
            </div>
            <div className="flex space-x-3">
              <Button type="button" variant="outline">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!isFormValid || isSubmitting}
                className="min-w-[120px]"
              >
                {isSubmitting ? "Creating..." : "Create Notebook"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Page;
