import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { SoulScoreMeter } from "@/components/soul-score-meter";
import { ConnectWallet } from "@/components/connect-wallet";
import { User as UserIcon, Coins, TrendingUp, Sparkles, Copy, Check, Wallet, ExternalLink, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAccount } from "wagmi";
import { Link } from "wouter";
import { format } from "date-fns";
import type { User, WithdrawalHistory } from "@shared/schema";

const DEPOSIT_ADDRESS = "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f";

const NETWORKS = [
  { id: "ethereum", name: "Ethereum" },
  { id: "polygon", name: "Polygon" },
  { id: "base", name: "Base" },
  { id: "arbitrum", name: "Arbitrum" },
  { id: "optimism", name: "Optimism" },
  { id: "sepolia", name: "Sepolia (Testnet)" },
];

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { address: walletAddress, isConnected } = useAccount();
  const [amount, setAmount] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState("ethereum");
  const [copiedAddress, setCopiedAddress] = useState(false);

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

  const { data: recentWithdrawals } = useQuery<WithdrawalHistory[]>({
    queryKey: ["/api/withdrawals/history"],
  });

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedAddress(true);
    toast({
      title: "Address Copied",
      description: "Deposit address copied to clipboard",
    });
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const blockchainWithdrawMutation = useMutation({
    mutationFn: async (data: { amount: number; recipientAddress: string; network: string }) => {
      return apiRequest("POST", "/api/withdrawals/initiate", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/withdrawals/history"] });
      toast({
        title: "Withdrawal Initiated",
        description: "Your blockchain withdrawal has been initiated. Note: This is a simulated withdrawal. Deploy the smart contract for real transactions.",
      });
      setAmount("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to initiate withdrawal",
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

  const handleBlockchainWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);
    if (withdrawAmount > 0 && withdrawAmount <= (user?.balance || 0)) {
      const recipientAddress = walletAddress || DEPOSIT_ADDRESS;
      blockchainWithdrawMutation.mutate({
        amount: withdrawAmount,
        recipientAddress,
        network: selectedNetwork,
      });
    }
  };

  const handleContribute = (e: React.FormEvent) => {
    e.preventDefault();
    const contributeAmount = parseFloat(amount);
    if (contributeAmount > 0) {
      contributeToPoolMutation.mutate(contributeAmount);
    }
  };

  const recentWithdrawalsList = recentWithdrawals?.slice(0, 3) || [];

  return (
    <div className="space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-display text-foreground mb-2">
            Profile
          </h1>
          <p className="text-muted-foreground">
            Manage your account and view your cosmic journey
          </p>
        </div>
        <ConnectWallet />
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

          <Card className="bg-gradient-to-br from-primary/5 to-chart-2/5 border-primary/20">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Wallet className="w-5 h-5 text-primary" />
                Deposit Address
              </CardTitle>
              <CardDescription>
                Send MTN tokens to this EVM-compatible address (Ethereum, Polygon, Base, Arbitrum, Optimism)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-background/80 backdrop-blur p-4 rounded-md border">
                <code className="text-sm font-mono break-all block mb-3" data-testid="text-deposit-address">
                  {DEPOSIT_ADDRESS}
                </code>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(DEPOSIT_ADDRESS)}
                    className="flex-1"
                    data-testid="button-copy-deposit-address"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Address
                      </>
                    )}
                  </Button>
                  <Link href="/deposits">
                    <Button size="sm" className="flex-1">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      View Deposits
                    </Button>
                  </Link>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Note: This address is for receiving deposits on any EVM-compatible chain. Make sure to deploy the smart contract first.
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-display">Blockchain Withdrawal</CardTitle>
                <CardDescription>
                  {isConnected ? "Withdraw to your connected wallet" : "Withdraw to the deposit address"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBlockchainWithdraw} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="blockchain-amount">Amount (MTN)</Label>
                    <Input
                      id="blockchain-amount"
                      type="number"
                      step="0.01"
                      min="0"
                      max={user?.balance || 0}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      data-testid="input-blockchain-amount"
                    />
                    <p className="text-xs text-muted-foreground">
                      Available: {user?.balance?.toFixed(2) || "0.00"} MTN
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="network">Network</Label>
                    <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                      <SelectTrigger id="network" data-testid="select-network">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {NETWORKS.map((network) => (
                          <SelectItem key={network.id} value={network.id}>
                            {network.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Recipient Address</Label>
                    <code className="text-xs font-mono bg-muted p-2 rounded block break-all" data-testid="text-recipient-address">
                      {walletAddress || DEPOSIT_ADDRESS}
                    </code>
                    {!isConnected && (
                      <p className="text-xs text-muted-foreground">
                        Connect wallet to withdraw to your wallet address
                      </p>
                    )}
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={!amount || parseFloat(amount) <= 0 || parseFloat(amount) > (user?.balance || 0) || blockchainWithdrawMutation.isPending}
                    data-testid="button-blockchain-withdraw"
                  >
                    {blockchainWithdrawMutation.isPending ? "Processing..." : "Withdraw to Blockchain"}
                  </Button>
                  
                  <p className="text-xs text-muted-foreground">
                    Note: For real blockchain transactions, deploy the smart contract first using the Blockchain Export page.
                  </p>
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

          {recentWithdrawalsList.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display">Recent Withdrawals</CardTitle>
                  <Link href="/withdrawal-history">
                    <Button variant="ghost" size="sm" className="gap-1" data-testid="link-view-all-withdrawals">
                      View All
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
                <CardDescription>
                  Your latest blockchain withdrawal transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentWithdrawalsList.map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      className="flex items-center justify-between p-3 border rounded-md hover-elevate"
                      data-testid={`recent-withdrawal-${withdrawal.id}`}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium tabular-nums">
                            {withdrawal.amount.toFixed(2)} MTN
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {withdrawal.network.charAt(0).toUpperCase() + withdrawal.network.slice(1)}
                          </Badge>
                          <Badge 
                            variant={withdrawal.status === "confirmed" ? "default" : withdrawal.status === "failed" ? "destructive" : "secondary"}
                          >
                            {withdrawal.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(withdrawal.createdAt), "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      </div>
                      {withdrawal.txHash && (
                        <Button variant="ghost" size="sm" asChild>
                          <a
                            href={`https://etherscan.io/tx/${withdrawal.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`link-tx-${withdrawal.id}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
