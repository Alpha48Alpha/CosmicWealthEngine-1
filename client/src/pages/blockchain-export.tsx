import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAccount, useConnect, useDisconnect, useChainId } from 'wagmi';
import { useMetaTronContracts } from '@/hooks/useContracts';
import { 
  Code2, 
  FileCode, 
  CheckCircle2, 
  AlertCircle,
  Wallet,
  Coins,
  Activity,
  Copy
} from "lucide-react";
import { useState } from "react";
import { CONTRACT_ADDRESSES } from "@/lib/contracts";

export default function BlockchainExport() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  
  const {
    contracts,
    soulScore,
    mtnBalance,
    poolInfo,
    timeUntilNext,
    cycleNumber,
    handleDeposit,
    isDepositing,
  } = useMetaTronContracts();

  const [depositAmount, setDepositAmount] = useState("0.01");

  const formatTime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getNetworkName = (id: number) => {
    const networks: Record<number, string> = {
      1: "Ethereum Mainnet",
      11155111: "Sepolia Testnet",
      137: "Polygon",
      8453: "Base",
      42161: "Arbitrum",
      10: "Optimism"
    };
    return networks[id] || "Unknown Network";
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Blockchain Integration</h1>
        <p className="text-muted-foreground">
          Smart contracts deployed on multiple networks with cosmic wealth redistribution
        </p>
      </div>

      {/* Wallet Connection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Wallet Connection
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isConnected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Connected Account</p>
                  <p className="font-mono text-sm">{address}</p>
                  <Badge variant="outline" className="mt-1">
                    {getNetworkName(chainId)}
                  </Badge>
                </div>
                <Button variant="outline" onClick={() => disconnect()}>
                  Disconnect
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Soul Score</p>
                  <p className="text-2xl font-bold">{soulScore}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">MTN Balance</p>
                  <p className="text-2xl font-bold">{mtnBalance} MTN</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Connect your wallet to interact with MetaTron contracts
              </p>
              <div className="flex gap-2">
                {connectors.map((connector) => (
                  <Button
                    key={connector.id}
                    onClick={() => connect({ connector })}
                    data-testid={`button-connect-${connector.id}`}
                  >
                    Connect {connector.name}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contract Status */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Contract Status
          </CardTitle>
          <CardDescription>
            Live contracts on {getNetworkName(chainId)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">MetaTronToken (MTN)</p>
                <p className="text-xs font-mono text-muted-foreground">
                  {contracts.token || "Not deployed"}
                </p>
              </div>
              <Badge variant="outline" className="bg-green-500/10">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">WealthRedistribution</p>
                <p className="text-xs font-mono text-muted-foreground">
                  {contracts.redistribution || "Not deployed"}
                </p>
              </div>
              <Badge variant="outline" className="bg-green-500/10">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">SoulOracle</p>
                <p className="text-xs font-mono text-muted-foreground">
                  {contracts.oracle || "Not deployed"}
                </p>
              </div>
              <Badge variant="outline" className="bg-green-500/10">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">MetaTronDAO</p>
                <p className="text-xs font-mono text-muted-foreground">
                  {contracts.dao || "Not deployed"}
                </p>
              </div>
              <Badge variant="outline" className="bg-green-500/10">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Redistribution Pool */}
      {isConnected && poolInfo && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5" />
              Redistribution Pool - Cycle #{cycleNumber}
            </CardTitle>
            <CardDescription>
              Next redistribution in {formatTime(timeUntilNext)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Pool</p>
                  <p className="text-2xl font-bold">{poolInfo.totalAmount} ETH</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Participants</p>
                  <p className="text-2xl font-bold">{poolInfo.participantCount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Soul Score</p>
                  <p className="text-2xl font-bold">{poolInfo.totalSoulScore}</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-md"
                  placeholder="Amount in ETH"
                  step="0.01"
                  min="0.001"
                  data-testid="input-deposit-amount"
                />
                <Button
                  onClick={() => handleDeposit(depositAmount)}
                  disabled={isDepositing}
                  data-testid="button-deposit-pool"
                >
                  {isDepositing ? "Depositing..." : "Deposit to Pool"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Deposit Address */}
      <Alert className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium mb-1">Official Deposit Address</p>
              <p className="font-mono text-sm">0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard("0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f")}
              data-testid="button-copy-address"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </AlertDescription>
      </Alert>

      {/* Deployment Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Deployment Instructions</CardTitle>
          <CardDescription>
            Deploy MetaTron contracts to any supported network
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="deploy">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="deploy">Deploy</TabsTrigger>
              <TabsTrigger value="verify">Verify</TabsTrigger>
              <TabsTrigger value="interact">Interact</TabsTrigger>
            </TabsList>
            
            <TabsContent value="deploy" className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># 1. Set up environment</p>
                <p className="font-mono text-sm text-muted-foreground">cp .env.example .env</p>
                <p className="font-mono text-sm text-muted-foreground"># Add your private key and RPC URLs</p>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># 2. Deploy to testnet first</p>
                <p className="font-mono text-sm text-muted-foreground">npx hardhat run scripts/deploy.js --network sepolia</p>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># 3. Deploy to mainnet</p>
                <p className="font-mono text-sm text-muted-foreground">npx hardhat run scripts/deploy.js --network mainnet</p>
              </div>
            </TabsContent>
            
            <TabsContent value="verify" className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># Verify all contracts</p>
                <p className="font-mono text-sm text-muted-foreground">npx hardhat run scripts/verify.js --network mainnet</p>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># Or verify individually</p>
                <p className="font-mono text-sm text-muted-foreground">npx hardhat verify --network mainnet 0xYOUR_TOKEN_ADDRESS</p>
              </div>
            </TabsContent>
            
            <TabsContent value="interact" className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># Update contract addresses</p>
                <p className="font-mono text-sm text-muted-foreground">// Edit client/src/lib/contracts.ts</p>
                <p className="font-mono text-sm text-muted-foreground">// Add deployed addresses from deployed-addresses.json</p>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-sm mb-2"># Use the app!</p>
                <p className="font-mono text-sm text-muted-foreground">// Connect wallet and interact with contracts</p>
                <p className="font-mono text-sm text-muted-foreground">// Soul scores, deposits, and governance all on-chain!</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}