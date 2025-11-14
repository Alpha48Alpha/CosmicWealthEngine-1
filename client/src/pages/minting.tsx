import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Coins, 
  Rocket, 
  Lock, 
  Unlock, 
  TrendingUp, 
  Users, 
  Sparkles,
  Timer,
  Zap,
  Shield,
  Target,
  Heart
} from "lucide-react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { formatEther, parseEther } from "viem";

export default function Minting() {
  const { toast } = useToast();
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [mintAmount, setMintAmount] = useState("");
  const [mintRecipient, setMintRecipient] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);

  // Mock data - will be replaced with actual blockchain data
  const tokenMetrics = {
    totalSupply: "100000000",
    circulatingSupply: "25000000",
    lockedSupply: "75000000",
    burnedTokens: "1250000",
    holders: 1337,
    price: "$0.42",
    marketCap: "$42000000",
    redistributionPool: "5000000"
  };

  const vestingSchedule = [
    { recipient: "Treasury", amount: "30000000", unlockDate: "2026-01-01", status: "locked" },
    { recipient: "Team", amount: "20000000", unlockDate: "2027-01-01", status: "locked" },
    { recipient: "Advisors", amount: "10000000", unlockDate: "2026-07-01", status: "locked" },
    { recipient: "Community", amount: "15000000", unlockDate: "2025-07-01", status: "partial" }
  ];

  const mintingHistory = [
    { date: "2025-01-11", amount: "1000000", recipient: "Treasury", tx: "0xabc...123" },
    { date: "2025-01-10", amount: "500000", recipient: "Rewards Pool", tx: "0xdef...456" },
    { date: "2025-01-09", amount: "250000", recipient: "Staking Rewards", tx: "0xghi...789" }
  ];

  const handleMint = async () => {
    if (!isConnected || !walletClient) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to mint tokens",
        variant: "destructive"
      });
      return;
    }

    if (!mintAmount || !mintRecipient) {
      toast({
        title: "Missing Information",
        description: "Please enter amount and recipient address",
        variant: "destructive"
      });
      return;
    }

    setIsDeploying(true);
    try {
      // Simulate minting transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Minting Initiated",
        description: `Minting ${mintAmount} MTN to ${mintRecipient.slice(0, 6)}...${mintRecipient.slice(-4)}`,
      });

      setMintAmount("");
      setMintRecipient("");
    } catch (error) {
      toast({
        title: "Minting Failed",
        description: "Transaction failed. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const handleBurn = async (amount: string) => {
    if (!isConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to burn tokens",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Burn Initiated",
      description: `Burning ${amount} MTN tokens`,
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Token Minting Center</h1>
          <p className="text-muted-foreground mt-2">
            Manage MTN token supply and distribution
          </p>
        </div>
        <Badge variant="outline" className="gap-2 px-4 py-2">
          <Sparkles className="w-4 h-4" />
          DAO Controlled
        </Badge>
      </div>

      {/* Token Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover-elevate">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Supply</CardTitle>
              <Coins className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(tokenMetrics.totalSupply).toLocaleString()} MTN
            </div>
            <p className="text-xs text-muted-foreground">Fixed supply</p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Circulating</CardTitle>
              <Unlock className="w-4 h-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(tokenMetrics.circulatingSupply).toLocaleString()} MTN
            </div>
            <Progress value={25} className="mt-2" />
            <p className="text-xs text-muted-foreground">25% unlocked</p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Locked</CardTitle>
              <Lock className="w-4 h-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(tokenMetrics.lockedSupply).toLocaleString()} MTN
            </div>
            <p className="text-xs text-muted-foreground">Vesting schedule active</p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Market Cap</CardTitle>
              <TrendingUp className="w-4 h-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tokenMetrics.marketCap}</div>
            <p className="text-xs text-muted-foreground">
              {tokenMetrics.holders.toLocaleString()} holders
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="mint" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="mint">Mint Tokens</TabsTrigger>
          <TabsTrigger value="burn">Burn Tokens</TabsTrigger>
          <TabsTrigger value="vesting">Vesting</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Mint Tab */}
        <TabsContent value="mint" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mint New Tokens</CardTitle>
              <CardDescription>
                Create new MTN tokens (requires DAO approval)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isConnected ? (
                <div className="text-center py-8">
                  <Shield className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Connect wallet to mint tokens</p>
                </div>
              ) : (
                <>
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount to Mint</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Enter MTN amount"
                        value={mintAmount}
                        onChange={(e) => setMintAmount(e.target.value)}
                        data-testid="input-mint-amount"
                      />
                      <p className="text-sm text-muted-foreground">
                        Maximum: 10,000,000 MTN per transaction
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="recipient">Recipient Address</Label>
                      <Input
                        id="recipient"
                        placeholder="0x..."
                        value={mintRecipient}
                        onChange={(e) => setMintRecipient(e.target.value)}
                        data-testid="input-mint-recipient"
                      />
                      <p className="text-sm text-muted-foreground">
                        Enter the wallet address to receive tokens
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Minting Purpose</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="justify-start">
                          <Heart className="w-4 h-4 mr-2" />
                          Redistribution Pool
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          <Users className="w-4 h-4 mr-2" />
                          Community Rewards
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          <Target className="w-4 h-4 mr-2" />
                          Treasury Reserve
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          <Zap className="w-4 h-4 mr-2" />
                          Staking Rewards
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>DAO Approval Required</span>
                      <Badge variant="secondary">Pending</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Estimated Gas</span>
                      <span>~0.005 ETH</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Time to Mint</span>
                      <span>~2 minutes</span>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleMint}
                    disabled={isDeploying}
                    data-testid="button-mint"
                  >
                    {isDeploying ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Minting...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-4 h-4 mr-2" />
                        Mint Tokens
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Burn Tab */}
        <TabsContent value="burn" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Burn Tokens</CardTitle>
              <CardDescription>
                Permanently remove MTN from circulation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <p className="text-sm text-destructive">
                  ⚠️ Warning: Burned tokens are permanently destroyed and cannot be recovered.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Burned</span>
                    <span className="text-2xl font-bold text-destructive">
                      {Number(tokenMetrics.burnedTokens).toLocaleString()} MTN
                    </span>
                  </div>
                  <Progress value={1.25} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    1.25% of total supply burned
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Quick Burn Options</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleBurn("1000")}
                    >
                      Burn 1K MTN
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleBurn("10000")}
                    >
                      Burn 10K MTN
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleBurn("100000")}
                    >
                      Burn 100K MTN
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vesting Tab */}
        <TabsContent value="vesting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Vesting Schedule</CardTitle>
              <CardDescription>
                Token unlock timeline and distribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vestingSchedule.map((vest, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium">{vest.recipient}</p>
                      <p className="text-sm text-muted-foreground">
                        Unlocks: {new Date(vest.unlockDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-bold">
                        {Number(vest.amount).toLocaleString()} MTN
                      </p>
                      <Badge variant={vest.status === "locked" ? "secondary" : "default"}>
                        {vest.status === "locked" ? <Lock className="w-3 h-3 mr-1" /> : <Timer className="w-3 h-3 mr-1" />}
                        {vest.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Minting History</CardTitle>
              <CardDescription>
                Recent token minting transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mintingHistory.map((mint, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg hover-elevate">
                    <div className="space-y-1">
                      <p className="font-medium">
                        {Number(mint.amount).toLocaleString()} MTN
                      </p>
                      <p className="text-xs text-muted-foreground">
                        To: {mint.recipient} • {mint.date}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      View TX
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Critical Address */}
      <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-1">Critical Deposit Address</p>
              <code className="text-xs font-mono">0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f</code>
            </div>
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}