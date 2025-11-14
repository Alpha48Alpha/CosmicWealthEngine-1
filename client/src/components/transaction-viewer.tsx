import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  Activity,
  ExternalLink,
  Copy,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Filter,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Hash,
  Calendar,
  DollarSign
} from 'lucide-react';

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

interface TransactionViewerProps {
  transactions?: Transaction[];
  explorerUrl?: string;
  onRefresh?: () => Promise<void>;
  address?: string;
}

export function TransactionViewer({
  transactions: propTransactions,
  explorerUrl = 'https://etherscan.io',
  onRefresh,
  address
}: TransactionViewerProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | Transaction['type']>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Mock transactions for demonstration
  const [transactions, setTransactions] = useState<Transaction[]>(propTransactions || [
    {
      id: '1',
      hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      type: 'deployment',
      status: 'confirmed',
      from: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
      gasUsed: '500000',
      gasPrice: '30',
      timestamp: new Date(Date.now() - 3600000),
      blockNumber: 18234567,
      contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
      method: 'deploy',
      network: 'ethereum',
    },
    {
      id: '2',
      hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      type: 'mint',
      status: 'confirmed',
      from: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
      to: '0x1234567890abcdef1234567890abcdef12345678',
      value: '10000',
      gasUsed: '100000',
      gasPrice: '25',
      timestamp: new Date(Date.now() - 1800000),
      blockNumber: 18234568,
      method: 'mint',
      network: 'ethereum',
    },
    {
      id: '3',
      hash: '0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321',
      type: 'transfer',
      status: 'pending',
      from: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
      to: '0x9876543210fedcba9876543210fedcba98765432',
      value: '500',
      timestamp: new Date(Date.now() - 300000),
      method: 'transfer',
      network: 'ethereum',
    },
  ]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
      // Simulate fetching new transactions
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: 'Transactions Updated',
        description: 'Latest transactions fetched successfully',
      });
    } catch (error) {
      toast({
        title: 'Refresh Failed',
        description: 'Could not fetch latest transactions',
        variant: 'destructive',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: `${label} copied to clipboard`,
    });
  };

  const openInExplorer = (hash: string) => {
    window.open(`${explorerUrl}/tx/${hash}`, '_blank');
  };

  const getStatusIcon = (status: Transaction['status']) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getTypeIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'deployment':
        return <ArrowUpRight className="h-4 w-4 text-blue-500" />;
      case 'mint':
        return <ArrowUpRight className="h-4 w-4 text-green-500" />;
      case 'burn':
        return <ArrowDownRight className="h-4 w-4 text-red-500" />;
      case 'transfer':
        return <ArrowUpRight className="h-4 w-4 text-purple-500" />;
      case 'approval':
        return <CheckCircle2 className="h-4 w-4 text-orange-500" />;
    }
  };

  const getTypeColor = (type: Transaction['type']) => {
    switch (type) {
      case 'deployment':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'mint':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'burn':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'transfer':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'approval':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = searchQuery === '' || 
      tx.hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.to?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterType === 'all' || tx.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const pendingCount = transactions.filter(tx => tx.status === 'pending').length;
  const confirmedCount = transactions.filter(tx => tx.status === 'confirmed').length;
  const failedCount = transactions.filter(tx => tx.status === 'failed').length;

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  const formatHash = (hash: string) => `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Transaction History
            </CardTitle>
            <CardDescription>
              View deployment and token transactions
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            data-testid="button-refresh-transactions"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats Overview */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg border text-center">
            <p className="text-2xl font-bold text-yellow-500">{pendingCount}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
          <div className="p-3 rounded-lg border text-center">
            <p className="text-2xl font-bold text-green-500">{confirmedCount}</p>
            <p className="text-xs text-muted-foreground">Confirmed</p>
          </div>
          <div className="p-3 rounded-lg border text-center">
            <p className="text-2xl font-bold text-red-500">{failedCount}</p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by hash or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
              data-testid="input-search-transactions"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilterType('all')}
            className={filterType === 'all' ? 'bg-primary/10' : ''}
            data-testid="button-filter-all"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Transaction Type Tabs */}
        <Tabs value={filterType} onValueChange={(v) => setFilterType(v as any)}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="deployment">Deploy</TabsTrigger>
            <TabsTrigger value="mint">Mint</TabsTrigger>
            <TabsTrigger value="burn">Burn</TabsTrigger>
            <TabsTrigger value="transfer">Transfer</TabsTrigger>
            <TabsTrigger value="approval">Approval</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Transaction List */}
        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No transactions found
              </div>
            ) : (
              filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      {/* Transaction Header */}
                      <div className="flex items-center gap-2">
                        {getTypeIcon(tx.type)}
                        <Badge variant="outline" className={getTypeColor(tx.type)}>
                          {tx.type}
                        </Badge>
                        {getStatusIcon(tx.status)}
                        <Badge variant={
                          tx.status === 'confirmed' ? 'default' :
                          tx.status === 'pending' ? 'secondary' :
                          'destructive'
                        }>
                          {tx.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {tx.timestamp.toLocaleString()}
                        </span>
                      </div>

                      {/* Transaction Details */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <div className="flex items-center gap-1">
                          <Hash className="h-3 w-3 text-muted-foreground" />
                          <span className="font-mono">{formatHash(tx.hash)}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-5 px-1"
                            onClick={() => copyToClipboard(tx.hash, 'Transaction hash')}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        {tx.blockNumber && (
                          <div className="text-muted-foreground">
                            Block #{tx.blockNumber}
                          </div>
                        )}

                        <div>
                          <span className="text-muted-foreground">From: </span>
                          <span className="font-mono">{formatAddress(tx.from)}</span>
                        </div>

                        {tx.to && (
                          <div>
                            <span className="text-muted-foreground">To: </span>
                            <span className="font-mono">{formatAddress(tx.to)}</span>
                          </div>
                        )}

                        {tx.value && (
                          <div>
                            <span className="text-muted-foreground">Value: </span>
                            <span className="font-semibold">{tx.value} MTN</span>
                          </div>
                        )}

                        {tx.gasUsed && tx.gasPrice && (
                          <div>
                            <span className="text-muted-foreground">Gas: </span>
                            <span className="text-xs">
                              {(parseInt(tx.gasUsed) * parseInt(tx.gasPrice) / 1e9).toFixed(6)} ETH
                            </span>
                          </div>
                        )}

                        {tx.contractAddress && (
                          <div className="col-span-2">
                            <span className="text-muted-foreground">Contract: </span>
                            <span className="font-mono">{formatAddress(tx.contractAddress)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openInExplorer(tx.hash)}
                      data-testid={`button-explorer-${tx.id}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Account Summary */}
        {address && (
          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <h4 className="text-sm font-medium">Account Summary</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Address</p>
                <p className="font-mono">{formatAddress(address)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Transactions</p>
                <p className="font-semibold">{transactions.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Deployments</p>
                <p className="font-semibold">
                  {transactions.filter(tx => tx.type === 'deployment').length}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Token Operations</p>
                <p className="font-semibold">
                  {transactions.filter(tx => tx.type === 'mint' || tx.type === 'burn').length}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}