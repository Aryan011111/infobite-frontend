import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  Wallet, 
  ArrowDownToLine,
  Clock,
  CheckCircle2,
  IndianRupee
} from "lucide-react";
import { gql } from "@apollo/client";
import { createServerClient } from "@/lib/ServerClient";

const GET_EARNINGS = gql`
  query MyQuery {
    me {
      totalEarnings
      totalWithdrawn
      availableBalance
    }
  }
`;

// Mock withdrawal history - replace with actual query when available
const mockWithdrawalHistory = [
  {
    id: 1,
    amount: 15000.00,
    date: "2025-10-15",
    status: "completed",
    method: "Bank Transfer"
  },
  {
    id: 2,
    amount: 8999.75,
    date: "2025-09-20",
    status: "completed",
    method: "UPI"
  },
  {
    id: 3,
    amount: 2800.00,
    date: "2025-10-20",
    status: "pending",
    method: "Bank Transfer"
  },
];

const EarningsPage = async () => {
  const client = createServerClient();
  
  let earningsData = {
    totalEarnings: 0,
    availableBalance: 0,
    totalWithdrawn: 0,
  };

  try {
    const { data } = await client.query({
      query: GET_EARNINGS,
    });
    
    if (data?.me) {
      earningsData = {
        totalEarnings: data.me.totalEarnings || 0,
        availableBalance: data.me.availableBalance || 0,
        totalWithdrawn: data.me.totalWithdrawn || 0,
      };
    }
  } catch (error) {
    console.error("Error fetching earnings:", error);
  }

  const { totalEarnings, availableBalance: currentBalance, totalWithdrawn } = earningsData;
  const currency = "INR";
  const withdrawalHistory = mockWithdrawalHistory;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Earnings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your earnings and withdrawal history
        </p>
      </div>

      <Separator />

      {/* Earnings Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Total Earnings */}
        <Card className="border-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Earnings
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Lifetime earnings
            </p>
          </CardContent>
        </Card>

        {/* Current Balance */}
        <Card className="border-2 border-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Current Balance
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{formatCurrency(currentBalance)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Available for withdrawal
            </p>
          </CardContent>
        </Card>

        {/* Total Withdrawn */}
        <Card className="border-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Withdrawn
            </CardTitle>
            <ArrowDownToLine className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalWithdrawn)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All-time withdrawals
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Withdraw Funds</CardTitle>
          <CardDescription>
            Minimum withdrawal amount is {formatCurrency(500)}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              disabled={currentBalance < 500}
              className="flex-1 sm:flex-none"
            >
              <IndianRupee className="mr-2 h-4 w-4" />
              Request Withdrawal
            </Button>
            {currentBalance < 500 && (
              <p className="text-sm text-muted-foreground">
                You need at least {formatCurrency(500)} to withdraw
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Withdrawal History */}
      <Card>
        <CardHeader>
          <CardTitle>Withdrawal History</CardTitle>
          <CardDescription>
            Your recent withdrawal transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {withdrawalHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No withdrawal history yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {withdrawalHistory.map((withdrawal) => (
                <div
                  key={withdrawal.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full ${
                      withdrawal.status === 'completed' 
                        ? 'bg-green-100 dark:bg-green-900/30' 
                        : 'bg-yellow-100 dark:bg-yellow-900/30'
                    }`}>
                      {withdrawal.status === 'completed' ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-lg">
                        {formatCurrency(withdrawal.amount)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {withdrawal.method} • {formatDate(withdrawal.date)}
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant={withdrawal.status === 'completed' ? 'default' : 'secondary'}
                    className="w-fit"
                  >
                    {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EarningsPage;
