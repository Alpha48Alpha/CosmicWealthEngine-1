import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SoulScoreMeter } from "@/components/soul-score-meter";
import { User as UserIcon, Coins, TrendingUp, Sparkles } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  const { data: stats } = useQuery<{
    totalContributions: number;
    totalEarned: number;
    rank: number;
    totalUsers: number;
  }>({
    queryKey: ["/api/user/stats"],
  });

  const withdrawMutation = useMutation({
    mutationFn: async (amount: number) => {
      return apiRequest("POST", "/api/user/withdraw", { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      toast({
        title: "Withdrawal Successful",
        description: "Funds have been transferred to your wallet",
      });
      setAmount("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process withdrawal",
        variant: "destructive",
      });
    },
  });

  const contributeToPoolMutation = useMutation({
    mutationFn: async (amount: number) => {
      return apiRequest("POST", "/api/pool/contribute", { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pool/stats"] });
      toast({
        title: "Contribution Added",
        description: "Your funds have been added to the redistribution pool",
      });
      setAmount("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to contribute to pool",
        variant: "destructive",
      });
    },
  });

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);
    if (withdrawAmount > 0 && withdrawAmount <= (user?.balance || 0)) {
      withdrawMutation.mutate(withdrawAmount);
    }
  };

  const handleContribute = (e: React.FormEvent) => {
    e.preventDefault();
    const contributeAmount = parseFloat(amount);
    if (contributeAmount > 0) {
      contributeToPoolMutation.mutate(contributeAmount);
    }
  };

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-4xl font-bold font-display text-foreground mb-2">
          Profile
        </h1>
        <p className="text-muted-foreground">
          Manage your account and view your cosmic journey
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <UserIcon className="w-5 h-5" />
              Account Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                <UserIcon className="w-12 h-12 text-primary-foreground" />
              </div>
            </div>
            
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold font-display text-foreground" data-testid="text-username">
                {user?.username || "User"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Member since {new Date().toLocaleDateString()}
              </p>
            </div>

            <div className="flex justify-center pt-4">
              <SoulScoreMeter score={user?.soulScore || 29} size="md" showFormula={true} />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="space-y-0 pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Coins className="w-4 h-4 text-primary" />
                  Available Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-display tabular-nums text-foreground" data-testid="text-balance">
                  {user?.balance?.toFixed(2) || "0.00"}
                </div>
                <p className="text-sm text-muted-foreground mt-1">MTN Tokens</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="space-y-0 pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  Total Earned
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-display tabular-nums text-foreground">
                  {stats?.totalEarned?.toFixed(2) || "0.00"}
                </div>
                <p className="text-sm text-muted-foreground mt-1">MTN Tokens</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="space-y-0 pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Contributions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-display tabular-nums text-foreground">
                  {stats?.totalContributions || 0}
                </div>
                <p className="text-sm text-muted-foreground mt-1">Spiritual practices</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="space-y-0 pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-primary" />
                  Global Rank
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-display tabular-nums text-foreground">
                  #{stats?.rank || 1}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  of {stats?.totalUsers || 1} participants
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-display">Withdraw Funds</CardTitle>
                <CardDescription>
                  Transfer your MTN tokens to your wallet
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="withdraw-amount">Amount (MTN)</Label>
                    <Input
                      id="withdraw-amount"
                      type="number"
                      step="0.01"
                      min="0"
                      max={user?.balance || 0}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      data-testid="input-withdraw-amount"
                    />
                    <p className="text-xs text-muted-foreground">
                      Available: {user?.balance?.toFixed(2) || "0.00"} MTN
                    </p>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={!amount || parseFloat(amount) <= 0 || parseFloat(amount) > (user?.balance || 0) || withdrawMutation.isPending}
                    data-testid="button-withdraw"
                  >
                    {withdrawMutation.isPending ? "Processing..." : "Withdraw"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display">Contribute to Pool</CardTitle>
                <CardDescription>
                  Add funds to the redistribution pool
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContribute} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contribute-amount">Amount (MTN)</Label>
                    <Input
                      id="contribute-amount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      data-testid="input-contribute-amount"
                    />
                    <p className="text-xs text-muted-foreground">
                      Support the cosmic community
                    </p>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    variant="secondary"
                    disabled={!amount || parseFloat(amount) <= 0 || contributeToPoolMutation.isPending}
                    data-testid="button-contribute"
                  >
                    {contributeToPoolMutation.isPending ? "Processing..." : "Contribute"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
