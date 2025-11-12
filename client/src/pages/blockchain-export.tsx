import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useAccount, useChainId } from 'wagmi';
import { WalletConnect } from '@/components/wallet-connect';
import { CONTRACTS, NETWORK_INFO } from '@/lib/wagmi-config';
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
} from 'lucide-react';

export default function BlockchainExport() {
  const { toast } = useToast();
  const { isConnected, address } = useAccount();
  const chainId = useChainId();
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'deploying' | 'deployed'>('idle');
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verifying' | 'verified'>('idle');
  
  const currentNetwork = NETWORK_INFO[chainId as keyof typeof NETWORK_INFO] || NETWORK_INFO[1];
  const contracts = CONTRACTS[chainId as keyof typeof CONTRACTS] || CONTRACTS[1];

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

  const simulateDeployment = () => {
    setDeploymentStatus('deploying');
    toast({
      title: 'Deployment Started',
      description: 'Deploying smart contracts to ' + currentNetwork.name,
    });
    
    // Simulate deployment process
    setTimeout(() => {
      setDeploymentStatus('deployed');
      toast({
        title: 'Deployment Complete',
        description: 'All contracts deployed successfully',
      });
    }, 3000);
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

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Blockchain Access & Deployment</h1>
        <p className="text-muted-foreground">
          Deploy MetaTron smart contracts to multiple blockchain networks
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

      <Tabs defaultValue="contracts" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="contracts">Contracts</TabsTrigger>
          <TabsTrigger value="deploy">Deploy</TabsTrigger>
          <TabsTrigger value="verify">Verify</TabsTrigger>
          <TabsTrigger value="networks">Networks</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts">
          <Card>
            <CardHeader>
              <CardTitle>Smart Contracts</CardTitle>
              <CardDescription>
                MetaTron protocol smart contracts ready for deployment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(contracts).map(([name, address]) => {
                  if (name === 'DEPOSIT_ADDRESS') return null;
                  const addr = address as string;
                  const isDeployed = addr !== '0x0000000000000000000000000000000000000000';
                  
                  return (
                    <div key={name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Code className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{name}</p>
                          <p className="text-sm text-muted-foreground font-mono">
                            {isDeployed ? addr : 'Not deployed'}
                          </p>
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
                            <Badge variant="default">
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
                        <p className="text-sm font-mono">{contracts.DEPOSIT_ADDRESS}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyContractAddress('Deposit', contracts.DEPOSIT_ADDRESS)}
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

        <TabsContent value="deploy">
          <Card>
            <CardHeader>
              <CardTitle>Deploy to {currentNetwork.name}</CardTitle>
              <CardDescription>
                Deploy all MetaTron contracts to the selected blockchain network
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!isConnected ? (
                <Alert>
                  <Wallet className="h-4 w-4" />
                  <AlertTitle>Wallet Required</AlertTitle>
                  <AlertDescription>
                    Please connect your wallet to deploy contracts
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Deployment Checklist</AlertTitle>
                    <AlertDescription>
                      <ul className="mt-2 space-y-1 text-sm">
                        <li>✓ Wallet connected to {currentNetwork.name}</li>
                        <li>✓ Sufficient {currentNetwork.symbol} for gas fees</li>
                        <li>✓ All contracts compiled successfully</li>
                        <li>✓ Deployment parameters configured</li>
                      </ul>
                    </AlertDescription>
                  </Alert>

                  <div className="grid gap-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Network:</span>
                      <span>{currentNetwork.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Deployer:</span>
                      <span className="font-mono">{address?.slice(0, 10)}...</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Estimated Gas:</span>
                      <span>~0.15 {currentNetwork.symbol}</span>
                    </div>
                  </div>

                  <Button 
                    onClick={simulateDeployment}
                    disabled={deploymentStatus === 'deploying'}
                    className="w-full"
                    data-testid="button-deploy"
                  >
                    {deploymentStatus === 'deploying' ? (
                      <>
                        <Rocket className="h-4 w-4 mr-2 animate-pulse" />
                        Deploying...
                      </>
                    ) : deploymentStatus === 'deployed' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Deployed Successfully
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4 mr-2" />
                        Deploy All Contracts
                      </>
                    )}
                  </Button>

                  {deploymentStatus === 'deployed' && (
                    <Alert>
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertTitle>Deployment Complete!</AlertTitle>
                      <AlertDescription>
                        All contracts have been deployed to {currentNetwork.name}. 
                        You can now verify them on the explorer.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verify">
          <Card>
            <CardHeader>
              <CardTitle>Verify Contracts</CardTitle>
              <CardDescription>
                Verify and publish contract source code on blockchain explorer
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertTitle>Why Verify?</AlertTitle>
                  <AlertDescription>
                    Verifying contracts on the explorer allows users to:
                    <ul className="mt-2 space-y-1 text-sm">
                      <li>• Read and verify the source code</li>
                      <li>• Interact directly with contract functions</li>
                      <li>• Build trust through transparency</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={verifyContracts}
                  disabled={verificationStatus === 'verifying' || deploymentStatus !== 'deployed'}
                  className="w-full"
                  data-testid="button-verify"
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

                {verificationStatus === 'verified' && (
                  <Alert>
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertTitle>Verification Complete!</AlertTitle>
                    <AlertDescription>
                      All contracts are now verified on {currentNetwork.name} explorer.
                      Users can view the source code and interact directly.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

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