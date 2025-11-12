import { useState } from 'react';
import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from 'wagmi';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Wallet, ChevronDown, Copy, ExternalLink, Power, AlertCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { NETWORK_INFO } from '@/lib/wagmi-config';

export function WalletConnect() {
  const { address, isConnected, connector } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChain, chains } = useSwitchChain();
  const { toast } = useToast();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const currentNetwork = NETWORK_INFO[chainId] || NETWORK_INFO[1]; // Default to mainnet

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      toast({
        title: 'Address Copied',
        description: 'Wallet address copied to clipboard',
      });
    }
  };

  const openExplorer = () => {
    if (address && currentNetwork) {
      window.open(`${currentNetwork.explorer}/address/${address}`, '_blank');
    }
  };

  if (!isConnected) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Connect Your Wallet</CardTitle>
          <CardDescription>
            Connect your Web3 wallet to access the MetaTron Wealth Engine
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Supported networks: Ethereum, Polygon, BNB Chain, Arbitrum, Optimism, Avalanche
            </AlertDescription>
          </Alert>
          
          <div className="space-y-2">
            {connectors.map((connector) => (
              <Button
                key={connector.id}
                onClick={() => connect({ connector })}
                disabled={isPending}
                className="w-full justify-start"
                variant="outline"
                data-testid={`button-connect-${connector.id}`}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Wallet className="h-4 w-4 mr-2" />
                )}
                {connector.name}
              </Button>
            ))}
          </div>
          
          <p className="text-sm text-muted-foreground text-center">
            No wallet? Install{' '}
            <a
              href="https://metamask.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              MetaMask
            </a>
            {' or use WalletConnect'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {/* Network Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" data-testid="button-network-select">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span>{currentNetwork.name}</span>
              <ChevronDown className="h-3 w-3" />
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Select Network</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {chains.map((chain) => (
            <DropdownMenuItem
              key={chain.id}
              onClick={() => switchChain({ chainId: chain.id })}
              data-testid={`menu-network-${chain.id}`}
            >
              <div className="flex items-center gap-2 w-full">
                {chainId === chain.id && (
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                )}
                {chainId !== chain.id && (
                  <div className="h-2 w-2 rounded-full border" />
                )}
                <span>{chain.name}</span>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Wallet Address */}
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" data-testid="button-wallet-menu">
            <Wallet className="h-4 w-4 mr-2" />
            {address && formatAddress(address)}
            <ChevronDown className="h-3 w-3 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <span>Connected Wallet</span>
              <Badge variant="outline" className="text-xs font-mono">
                {address && formatAddress(address)}
              </Badge>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={copyAddress} data-testid="menu-copy-address">
            <Copy className="h-4 w-4 mr-2" />
            Copy Address
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={openExplorer} data-testid="menu-view-explorer">
            <ExternalLink className="h-4 w-4 mr-2" />
            View on Explorer
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem
            onClick={() => {
              disconnect();
              setIsDropdownOpen(false);
            }}
            className="text-destructive"
            data-testid="menu-disconnect"
          >
            <Power className="h-4 w-4 mr-2" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}