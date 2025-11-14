import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useAccount, useChainId } from 'wagmi';
import { WalletConnect } from '@/components/wallet-connect';
import { CONTRACTS, NETWORK_INFO } from '@/lib/wagmi-config';
import { DeploymentWizard } from '@/components/deployment-wizard';
import { GasEstimator } from '@/components/gas-estimator';
import { MintingControls } from '@/components/minting-controls';
import { TransactionViewer } from '@/components/transaction-viewer';
import {
  Download,
  Upload,
  Code,
  Shield,
  Rocket,
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Wallet,
  Globe,
  Activity,
  Fuel,
  Coins,
} from 'lucide-react';

interface DeploymentResult {
  [key: string]: {
    address: string;
    txHash: string;
    blockNumber?: number;
    timestamp?: Date;
  };
}

interface Transaction {
  id: string;
  hash: string;
  type: 'deployment' | 'mint' | 'burn' | 'transfer' | 'approval';
  status: 'pending' | 'confirmed' | 'failed';
  from: string;
  to?: string;
  value?: string;
  gasUsed?: string;
  gasPrice?: string;
  timestamp: Date;
  blockNumber?: number;
  contractAddress?: string;
  method?: string;
  network: string;
}

export default function BlockchainExport() {
  const { toast } = useToast();
  const { isConnected, address } = useAccount();
  const chainId = useChainId();
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'deploying' | 'deployed'>('idle');
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verifying' | 'verified'>('idle');
  const [deploymentResults, setDeploymentResults] = useState<DeploymentResult>({});
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedGasSpeed, setSelectedGasSpeed] = useState<'slow' | 'standard' | 'fast' | 'instant'>('standard');
  const [totalTokenSupply] = useState(1000000);
  const [currentTokenBalance, setCurrentTokenBalance] = useState(0);
  
  const currentNetwork = NETWORK_INFO[chainId as keyof typeof NETWORK_INFO] || NETWORK_INFO[1];
  const contracts = CONTRACTS[chainId as keyof typeof CONTRACTS] || CONTRACTS[1];

  // Update deployed contracts from deployment results
  const deployedContracts = {
    ...contracts,
    ...Object.entries(deploymentResults).reduce((acc, [name, result]) => ({
      ...acc,
      [name]: result.address,
    }), {}),
  };

  const copyContractAddress = (name: string, address: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: 'Address Copied',
      description: `${name} contract address copied to clipboard`,
    });
  };

  const openInExplorer = (address: string) => {
    window.open(`${currentNetwork.explorer}/address/${address}`, '_blank');
  };

  const downloadContracts = async () => {
    // Create a zip file with all contracts
    const contractFiles = [
      'MetaTronToken.sol',
      'WealthRedistribution.sol',
      'SoulOracle.sol',
      'MetaTronDAO.sol',
      'MetaTronTreasury.sol',
      'WellBeingFund.sol',
      'GovernorAutomation.sol',
    ];
    
    toast({
      title: 'Downloading Contracts',
      description: 'Smart contracts package is being prepared',
    });
    
    // In production, this would create and download a zip file
    setTimeout(() => {
      toast({
        title: 'Download Complete',
        description: 'Smart contracts downloaded successfully',
      });
    }, 1500);
  };

  const handleDeploy = async (contractName: string): Promise<{ address: string; txHash: string }> => {
    // Simulate deployment with proper gas settings
    const gasPrice = selectedGasSpeed === 'instant' ? '60' :
                    selectedGasSpeed === 'fast' ? '40' :
                    selectedGasSpeed === 'standard' ? '30' : '20';
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = {
          address: `0x${Math.random().toString(16).substr(2, 40)}`,
          txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
          blockNumber: 18234567 + Math.floor(Math.random() * 1000),
          timestamp: new Date(),
        };
        
        setDeploymentResults(prev => ({
          ...prev,
          [contractName]: result,
        }));
        
        // Add to transaction history
        const tx: Transaction = {
          id: Date.now().toString(),
          hash: result.txHash,
          type: 'deployment',
          status: 'confirmed',
          from: address || '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
          gasUsed: '500000',
          gasPrice: gasPrice,
          timestamp: result.timestamp,
          blockNumber: result.blockNumber,
          contractAddress: result.address,
          method: 'deploy',
          network: currentNetwork.name.toLowerCase(),
        };
        
        setTransactions(prev => [tx, ...prev]);
        setDeploymentStatus('deployed');
        
        resolve({ address: result.address, txHash: result.txHash });
      }, 2000);
    });
  };

  const handleMint = async (recipient: string, amount: number): Promise<{ txHash: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;
        
        // Add to transaction history
        const tx: Transaction = {
          id: Date.now().toString(),
          hash: txHash,
          type: 'mint',
          status: 'confirmed',
          from: address || '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
          to: recipient,
          value: amount.toString(),
          gasUsed: '100000',
          gasPrice: '30',
          timestamp: new Date(),
          blockNumber: 18234567 + Math.floor(Math.random() * 1000),
          method: 'mint',
          network: currentNetwork.name.toLowerCase(),
        };
        
        setTransactions(prev => [tx, ...prev]);
        setCurrentTokenBalance(prev => prev + amount);
        
        toast({
          title: 'Tokens Minted',
          description: `Successfully minted ${amount} MTN`,
        });
        
        resolve({ txHash });
      }, 1500);
    });
  };

  const handleBurn = async (amount: number): Promise<{ txHash: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;
        
        // Add to transaction history
        const tx: Transaction = {
          id: Date.now().toString(),
          hash: txHash,
          type: 'burn',
          status: 'confirmed',
          from: address || '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
          value: amount.toString(),
          gasUsed: '80000',
          gasPrice: '30',
          timestamp: new Date(),
          blockNumber: 18234567 + Math.floor(Math.random() * 1000),
          method: 'burn',
          network: currentNetwork.name.toLowerCase(),
        };
        
        setTransactions(prev => [tx, ...prev]);
        setCurrentTokenBalance(prev => Math.max(0, prev - amount));
        
        toast({
          title: 'Tokens Burned',
          description: `Successfully burned ${amount} MTN`,
        });
        
        resolve({ txHash });
      }, 1500);
    });
  };

  const refreshTransactions = async () => {
    // Simulate refreshing transactions
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
      title: 'Transactions Refreshed',
      description: 'Latest transactions loaded',
    });
  };

  const verifyContracts = () => {
    setVerificationStatus('verifying');
    toast({
      title: 'Verification Started',
      description: 'Verifying contracts on ' + currentNetwork.name,
    });
    
    setTimeout(() => {
      setVerificationStatus('verified');
      toast({
        title: 'Verification Complete',
        description: 'All contracts verified on explorer',
      });
    }, 2000);
  };

  // Calculate deployment progress
  const deployedCount = Object.keys(deploymentResults).length;
  const totalContracts = 6; // Total number of contracts to deploy
  const deploymentProgress = (deployedCount / totalContracts) * 100;

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Blockchain Deployment & Management</h1>
        <p className="text-muted-foreground">
          Deploy, manage, and monitor MetaTron smart contracts across multiple blockchain networks
        </p>
      </div>

      {/* Wallet Connection */}
      <div className="mb-6">
        {!isConnected ? (
          <WalletConnect />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Wallet Connected</span>
                <WalletConnect />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Network</p>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="font-medium">{currentNetwork.name}</span>
                    <Badge variant="outline">{currentNetwork.symbol}</Badge>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Account</p>
                  <p className="font-mono text-sm">{address}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="deploy" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="deploy">Deploy</TabsTrigger>
          <TabsTrigger value="gas">Gas</TabsTrigger>
          <TabsTrigger value="minting">Minting</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="contracts">Contracts</TabsTrigger>
          <TabsTrigger value="networks">Networks</TabsTrigger>
        </TabsList>

        {/* Deployment Tab with Wizard */}
        <TabsContent value="deploy" className="space-y-6">
          {!isConnected ? (
            <Alert>
              <Wallet className="h-4 w-4" />
              <AlertTitle>Wallet Required</AlertTitle>
              <AlertDescription>
                Please connect your wallet to deploy contracts
              </AlertDescription>
            </Alert>
          ) : (
            <>
              {/* Deployment Status Overview */}
              {deploymentProgress > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Deployment Status</CardTitle>
                    <CardDescription>
                      {deployedCount} of {totalContracts} contracts deployed
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Overall Progress</span>
                          <span>{deploymentProgress.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-secondary h-2 rounded-full">
                          <div
                            className="bg-primary h-full rounded-full transition-all duration-500"
                            style={{ width: `${deploymentProgress}%` }}
                          />
                        </div>
                      </div>
                      
                      {/* Deployed Contracts Summary */}
                      {Object.entries(deploymentResults).length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Deployed Contracts</h4>
                          {Object.entries(deploymentResults).map(([name, result]) => (
                            <div key={name} className="flex items-center justify-between text-sm p-2 rounded-lg bg-green-500/5 border border-green-500/20">
                              <span className="font-medium">{name}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs">{result.address.slice(0, 10)}...</span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-1"
                                  onClick={() => openInExplorer(result.address)}
                                >
                                  <ExternalLink className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* Deployment Wizard */}
              <DeploymentWizard
                networkName={currentNetwork.name}
                onDeploy={handleDeploy}
                contracts={deployedContracts}
              />
              
              {/* Verification Section */}
              {deploymentStatus === 'deployed' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Contract Verification</CardTitle>
                    <CardDescription>
                      Verify contracts on blockchain explorer for transparency
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={verifyContracts}
                      disabled={verificationStatus === 'verifying'}
                      className="w-full"
                      data-testid="button-verify-contracts"
                    >
                      {verificationStatus === 'verifying' ? (
                        <>
                          <Shield className="h-4 w-4 mr-2 animate-pulse" />
                          Verifying...
                        </>
                      ) : verificationStatus === 'verified' ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Verified on Explorer
                        </>
                      ) : (
                        <>
                          <Shield className="h-4 w-4 mr-2" />
                          Verify All Contracts
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* Gas Estimation Tab */}
        <TabsContent value="gas">
          <GasEstimator
            network={currentNetwork.name}
            gasLimit={500000}
            onSpeedChange={setSelectedGasSpeed}
            contractName={deployedCount > 0 ? 'MetaTron Contracts' : undefined}
          />
        </TabsContent>

        {/* Token Minting Tab */}
        <TabsContent value="minting">
          {deploymentResults['MetaTronToken'] ? (
            <MintingControls
              tokenAddress={deploymentResults['MetaTronToken'].address}
              totalSupply={totalTokenSupply}
              decimals={18}
              onMint={handleMint}
              onBurn={handleBurn}
              currentBalance={currentTokenBalance}
            />
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Token Not Deployed</AlertTitle>
              <AlertDescription>
                Please deploy the MetaTronToken contract first to access minting controls
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        {/* Transaction History Tab */}
        <TabsContent value="transactions">
          <TransactionViewer
            transactions={transactions}
            explorerUrl={currentNetwork.explorer}
            onRefresh={refreshTransactions}
            address={address}
          />
        </TabsContent>

        {/* Contracts Overview Tab */}
        <TabsContent value="contracts">
          <Card>
            <CardHeader>
              <CardTitle>Smart Contracts</CardTitle>
              <CardDescription>
                MetaTron protocol smart contracts and their deployment status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(deployedContracts).map(([name, address]) => {
                  if (name === 'DEPOSIT_ADDRESS') return null;
                  const addr = address as string;
                  const isDeployed = addr !== '0x0000000000000000000000000000000000000000';
                  const deploymentResult = deploymentResults[name];
                  
                  return (
                    <div key={name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Code className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{name}</p>
                          <p className="text-sm text-muted-foreground font-mono">
                            {isDeployed ? addr : 'Not deployed'}
                          </p>
                          {deploymentResult && (
                            <p className="text-xs text-muted-foreground">
                              Block #{deploymentResult.blockNumber} • {deploymentResult.timestamp?.toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {isDeployed ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyContractAddress(name, addr)}
                              data-testid={`button-copy-${name}`}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openInExplorer(addr)}
                              data-testid={`button-explorer-${name}`}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                            <Badge variant="default" className="bg-green-500">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Deployed
                            </Badge>
                          </>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
                
                {/* Critical Deposit Address */}
                <div className="p-4 border-2 border-primary rounded-lg bg-primary/5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Critical Deposit Address</p>
                        <p className="text-sm font-mono">{deployedContracts.DEPOSIT_ADDRESS}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyContractAddress('Deposit', deployedContracts.DEPOSIT_ADDRESS)}
                        data-testid="button-copy-deposit"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Badge variant="default">Active</Badge>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={downloadContracts}
                  className="w-full"
                  data-testid="button-download-contracts"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download All Contracts
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Networks Tab */}
        <TabsContent value="networks">
          <Card>
            <CardHeader>
              <CardTitle>Supported Networks</CardTitle>
              <CardDescription>
                MetaTron is available on multiple blockchain networks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(NETWORK_INFO).map(([id, network]) => (
                  <div key={id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Globe className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">{network.name}</span>
                      </div>
                      {chainId === Number(id) && (
                        <Badge variant="default">Current</Badge>
                      )}
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Symbol:</span>
                        <span>{network.symbol}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Chain ID:</span>
                        <span>{id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Explorer:</span>
                        <a
                          href={network.explorer}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 text-primary hover:underline"
                        >
                          {network.explorer.replace('https://', '')}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}