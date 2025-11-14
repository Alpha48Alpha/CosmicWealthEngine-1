import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Coins, 
  Send, 
  Users, 
  Lock, 
  Unlock,
  PieChart,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Wallet,
  ArrowRight
} from 'lucide-react';

interface TokenDistribution {
  address: string;
  amount: number;
  percentage: number;
  label: string;
  locked?: boolean;
  vestingPeriod?: string;
}

interface MintingControlsProps {
  tokenAddress?: string;
  totalSupply?: number;
  decimals?: number;
  onMint: (recipient: string, amount: number) => Promise<{ txHash: string }>;
  onBurn?: (amount: number) => Promise<{ txHash: string }>;
  currentBalance?: number;
}

export function MintingControls({
  tokenAddress,
  totalSupply = 1000000,
  decimals = 18,
  onMint,
  onBurn,
  currentBalance = 0,
}: MintingControlsProps) {
  const { toast } = useToast();
  const [mintAmount, setMintAmount] = useState('');
  const [mintRecipient, setMintRecipient] = useState('');
  const [burnAmount, setBurnAmount] = useState('');
  const [isMinting, setIsMinting] = useState(false);
  const [isBurning, setIsBurning] = useState(false);
  const [distributions, setDistributions] = useState<TokenDistribution[]>([
    {
      address: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
      amount: totalSupply * 0.2,
      percentage: 20,
      label: 'Treasury',
      locked: true,
      vestingPeriod: '2 years',
    },
    {
      address: '0x0000000000000000000000000000000000000001',
      amount: totalSupply * 0.15,
      percentage: 15,
      label: 'Team',
      locked: true,
      vestingPeriod: '4 years',
    },
    {
      address: '0x0000000000000000000000000000000000000002',
      amount: totalSupply * 0.1,
      percentage: 10,
      label: 'Advisors',
      locked: true,
      vestingPeriod: '2 years',
    },
    {
      address: '0x0000000000000000000000000000000000000003',
      amount: totalSupply * 0.3,
      percentage: 30,
      label: 'Community Rewards',
      locked: false,
    },
    {
      address: '0x0000000000000000000000000000000000000004',
      amount: totalSupply * 0.25,
      percentage: 25,
      label: 'Public Sale',
      locked: false,
    },
  ]);

  const handleMint = async () => {
    if (!mintRecipient || !mintAmount) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter recipient address and amount',
        variant: 'destructive',
      });
      return;
    }

    setIsMinting(true);
    try {
      const result = await onMint(mintRecipient, parseFloat(mintAmount));
      toast({
        title: 'Tokens Minted',
        description: `Successfully minted ${mintAmount} MTN to ${mintRecipient.slice(0, 10)}...`,
      });
      setMintAmount('');
      setMintRecipient('');
    } catch (error: any) {
      toast({
        title: 'Minting Failed',
        description: error.message || 'Failed to mint tokens',
        variant: 'destructive',
      });
    } finally {
      setIsMinting(false);
    }
  };

  const handleBurn = async () => {
    if (!burnAmount || !onBurn) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter amount to burn',
        variant: 'destructive',
      });
      return;
    }

    setIsBurning(true);
    try {
      const result = await onBurn(parseFloat(burnAmount));
      toast({
        title: 'Tokens Burned',
        description: `Successfully burned ${burnAmount} MTN`,
      });
      setBurnAmount('');
    } catch (error: any) {
      toast({
        title: 'Burn Failed',
        description: error.message || 'Failed to burn tokens',
        variant: 'destructive',
      });
    } finally {
      setIsBurning(false);
    }
  };

  const handleDistribute = async (distribution: TokenDistribution) => {
    if (!onMint) return;
    
    try {
      await onMint(distribution.address, distribution.amount);
      toast({
        title: 'Distribution Complete',
        description: `Sent ${distribution.amount} MTN to ${distribution.label}`,
      });
    } catch (error: any) {
      toast({
        title: 'Distribution Failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const circulatingSupply = totalSupply - distributions.filter(d => d.locked).reduce((sum, d) => sum + d.amount, 0);
  const percentageMinted = (currentBalance / totalSupply) * 100;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-5 w-5" />
          Token Minting Controls
        </CardTitle>
        <CardDescription>
          Manage MetaTron token supply and distribution
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Token Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg border">
            <p className="text-xs text-muted-foreground mb-1">Total Supply</p>
            <p className="text-lg font-semibold">{totalSupply.toLocaleString()} MTN</p>
          </div>
          <div className="p-3 rounded-lg border">
            <p className="text-xs text-muted-foreground mb-1">Circulating</p>
            <p className="text-lg font-semibold">{circulatingSupply.toLocaleString()} MTN</p>
          </div>
          <div className="p-3 rounded-lg border">
            <p className="text-xs text-muted-foreground mb-1">Locked</p>
            <p className="text-lg font-semibold">
              {distributions.filter(d => d.locked).reduce((sum, d) => sum + d.amount, 0).toLocaleString()} MTN
            </p>
          </div>
          <div className="p-3 rounded-lg border">
            <p className="text-xs text-muted-foreground mb-1">Your Balance</p>
            <p className="text-lg font-semibold">{currentBalance.toLocaleString()} MTN</p>
          </div>
        </div>

        {/* Minting Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Minting Progress</span>
            <span>{percentageMinted.toFixed(1)}% of total supply</span>
          </div>
          <Progress value={percentageMinted} className="h-2" />
        </div>

        <Tabs defaultValue="mint" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="mint">Mint</TabsTrigger>
            <TabsTrigger value="distribute">Distribute</TabsTrigger>
            {onBurn && <TabsTrigger value="burn">Burn</TabsTrigger>}
          </TabsList>

          {/* Mint Tab */}
          <TabsContent value="mint" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient Address</Label>
                <Input
                  id="recipient"
                  placeholder="0x..."
                  value={mintRecipient}
                  onChange={(e) => setMintRecipient(e.target.value)}
                  data-testid="input-mint-recipient"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (MTN)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="1000"
                  value={mintAmount}
                  onChange={(e) => setMintAmount(e.target.value)}
                  data-testid="input-mint-amount"
                />
              </div>
              <Button
                onClick={handleMint}
                disabled={isMinting || !mintRecipient || !mintAmount}
                className="w-full"
                data-testid="button-mint-tokens"
              >
                {isMinting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Minting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Mint Tokens
                  </>
                )}
              </Button>
            </div>

            {tokenAddress && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Token Contract</AlertTitle>
                <AlertDescription className="font-mono text-xs">
                  {tokenAddress}
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          {/* Distribution Tab */}
          <TabsContent value="distribute" className="space-y-4">
            <div className="space-y-3">
              {distributions.map((dist, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{dist.label}</h4>
                        {dist.locked ? (
                          <Badge variant="secondary">
                            <Lock className="h-3 w-3 mr-1" />
                            Locked
                          </Badge>
                        ) : (
                          <Badge variant="default" className="bg-green-500">
                            <Unlock className="h-3 w-3 mr-1" />
                            Unlocked
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs font-mono text-muted-foreground">
                        {dist.address}
                      </p>
                      {dist.vestingPeriod && (
                        <p className="text-xs text-muted-foreground">
                          Vesting: {dist.vestingPeriod}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{dist.amount.toLocaleString()} MTN</p>
                      <p className="text-sm text-muted-foreground">{dist.percentage}%</p>
                    </div>
                  </div>
                  {!dist.locked && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDistribute(dist)}
                      className="w-full"
                      data-testid={`button-distribute-${dist.label.toLowerCase()}`}
                    >
                      <Send className="h-3 w-3 mr-1" />
                      Distribute
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Distribution Chart */}
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <PieChart className="h-4 w-4" />
                <span className="text-sm font-medium">Token Allocation</span>
              </div>
              <div className="space-y-2">
                {distributions.map((dist, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${
                        index === 0 ? 'bg-blue-500' :
                        index === 1 ? 'bg-green-500' :
                        index === 2 ? 'bg-yellow-500' :
                        index === 3 ? 'bg-purple-500' :
                        'bg-orange-500'
                      }`} />
                      {dist.label}
                    </span>
                    <span className="font-medium">{dist.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Burn Tab */}
          {onBurn && (
            <TabsContent value="burn" className="space-y-4">
              <Alert className="border-destructive/50 bg-destructive/5">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <AlertTitle>Warning</AlertTitle>
                <AlertDescription>
                  Burning tokens permanently removes them from circulation. This action cannot be undone.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="burnAmount">Amount to Burn (MTN)</Label>
                  <Input
                    id="burnAmount"
                    type="number"
                    placeholder="1000"
                    value={burnAmount}
                    onChange={(e) => setBurnAmount(e.target.value)}
                    data-testid="input-burn-amount"
                  />
                </div>
                <Button
                  variant="destructive"
                  onClick={handleBurn}
                  disabled={isBurning || !burnAmount}
                  className="w-full"
                  data-testid="button-burn-tokens"
                >
                  {isBurning ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Burning...
                    </>
                  ) : (
                    <>
                      🔥 Burn Tokens
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </CardContent>
    </Card>
  );
}