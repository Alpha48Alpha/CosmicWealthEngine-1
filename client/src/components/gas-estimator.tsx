import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  Fuel, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  RefreshCw,
  Zap,
  Clock,
  DollarSign
} from 'lucide-react';

interface GasPrice {
  slow: number;
  standard: number;
  fast: number;
  instant: number;
}

interface NetworkGasPrices {
  ethereum: GasPrice;
  polygon: GasPrice;
  bsc: GasPrice;
  arbitrum: GasPrice;
  optimism: GasPrice;
  avalanche: GasPrice;
}

interface GasEstimatorProps {
  network: string;
  gasLimit?: number;
  onSpeedChange?: (speed: keyof GasPrice) => void;
  contractName?: string;
}

export function GasEstimator({ 
  network, 
  gasLimit = 500000, 
  onSpeedChange,
  contractName
}: GasEstimatorProps) {
  const { toast } = useToast();
  const [selectedSpeed, setSelectedSpeed] = useState<keyof GasPrice>('standard');
  const [gasPrices, setGasPrices] = useState<NetworkGasPrices>({
    ethereum: { slow: 20, standard: 30, fast: 40, instant: 60 },
    polygon: { slow: 30, standard: 50, fast: 100, instant: 200 },
    bsc: { slow: 3, standard: 5, fast: 7, instant: 10 },
    arbitrum: { slow: 0.1, standard: 0.15, fast: 0.2, instant: 0.3 },
    optimism: { slow: 0.001, standard: 0.01, fast: 0.05, instant: 0.1 },
    avalanche: { slow: 25, standard: 35, fast: 45, instant: 60 },
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [priceInUSD, setPriceInUSD] = useState<{ [key: string]: number }>({
    ethereum: 2500,
    polygon: 0.8,
    bsc: 300,
    arbitrum: 2500,
    optimism: 2500,
    avalanche: 30,
  });

  // Simulate fetching live gas prices
  const refreshGasPrices = async () => {
    setIsRefreshing(true);
    try {
      // In production, this would fetch real gas prices from an API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate price fluctuation
      const newPrices = { ...gasPrices };
      Object.keys(newPrices).forEach(net => {
        Object.keys(newPrices[net as keyof NetworkGasPrices]).forEach(speed => {
          const currentPrice = newPrices[net as keyof NetworkGasPrices][speed as keyof GasPrice];
          const fluctuation = (Math.random() - 0.5) * 0.2; // ±10% fluctuation
          newPrices[net as keyof NetworkGasPrices][speed as keyof GasPrice] = 
            Math.max(0.001, currentPrice * (1 + fluctuation));
        });
      });
      
      setGasPrices(newPrices);
      toast({
        title: 'Gas Prices Updated',
        description: 'Latest gas prices fetched successfully',
      });
    } catch (error) {
      toast({
        title: 'Failed to Update',
        description: 'Could not fetch latest gas prices',
        variant: 'destructive',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // Refresh gas prices every 30 seconds
    const interval = setInterval(refreshGasPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSpeedChange = (speed: keyof GasPrice) => {
    setSelectedSpeed(speed);
    if (onSpeedChange) {
      onSpeedChange(speed);
    }
  };

  // Calculate gas cost
  const currentNetwork = network.toLowerCase();
  const currentGasPrice = gasPrices[currentNetwork as keyof NetworkGasPrices]?.[selectedSpeed] || 30;
  const gasCostInGwei = (gasLimit * currentGasPrice) / 1e9;
  const nativePrice = priceInUSD[currentNetwork] || 2500;
  const gasCostInUSD = gasCostInGwei * nativePrice;

  // Estimate confirmation time based on speed
  const confirmationTimes = {
    slow: '5-10 min',
    standard: '1-3 min',
    fast: '15-30 sec',
    instant: '< 15 sec',
  };

  const getSpeedIcon = (speed: keyof GasPrice) => {
    switch (speed) {
      case 'slow':
        return <Clock className="h-4 w-4" />;
      case 'standard':
        return <Fuel className="h-4 w-4" />;
      case 'fast':
        return <Zap className="h-4 w-4" />;
      case 'instant':
        return <Zap className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getSpeedColor = (speed: keyof GasPrice) => {
    switch (speed) {
      case 'slow':
        return 'text-blue-500';
      case 'standard':
        return 'text-green-500';
      case 'fast':
        return 'text-orange-500';
      case 'instant':
        return 'text-red-500';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Fuel className="h-5 w-5" />
              Gas Estimator
            </CardTitle>
            <CardDescription>
              Live gas prices for {network}
              {contractName && ` - ${contractName}`}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={refreshGasPrices}
            disabled={isRefreshing}
            data-testid="button-refresh-gas"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Gas Speed Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Transaction Speed</label>
          <Select value={selectedSpeed} onValueChange={handleSpeedChange}>
            <SelectTrigger data-testid="select-gas-speed">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(gasPrices[currentNetwork as keyof NetworkGasPrices] || {}).map((speed) => (
                <SelectItem key={speed} value={speed}>
                  <div className="flex items-center gap-2">
                    {getSpeedIcon(speed as keyof GasPrice)}
                    <span className="capitalize">{speed}</span>
                    <span className="text-xs text-muted-foreground">
                      ({confirmationTimes[speed as keyof GasPrice]})
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current Gas Prices */}
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(gasPrices[currentNetwork as keyof NetworkGasPrices] || {}).map(([speed, price]) => {
            const isSelected = speed === selectedSpeed;
            return (
              <div
                key={speed}
                className={`p-3 rounded-lg border ${
                  isSelected ? 'border-primary bg-primary/5' : 'border-muted'
                } cursor-pointer transition-colors`}
                onClick={() => handleSpeedChange(speed as keyof GasPrice)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`flex items-center gap-1 text-sm font-medium ${getSpeedColor(speed as keyof GasPrice)}`}>
                    {getSpeedIcon(speed as keyof GasPrice)}
                    <span className="capitalize">{speed}</span>
                  </span>
                  {isSelected && <Badge variant="secondary">Selected</Badge>}
                </div>
                <p className="text-lg font-semibold">{price.toFixed(2)} Gwei</p>
                <p className="text-xs text-muted-foreground">
                  {confirmationTimes[speed as keyof GasPrice]}
                </p>
              </div>
            );
          })}
        </div>

        {/* Cost Estimation */}
        <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
          <h4 className="text-sm font-medium">Deployment Cost Estimation</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Gas Limit</p>
              <p className="text-sm font-medium">{gasLimit.toLocaleString()} units</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gas Price</p>
              <p className="text-sm font-medium">{currentGasPrice.toFixed(2)} Gwei</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Network Fee</p>
              <p className="text-sm font-medium">{gasCostInGwei.toFixed(6)} {currentNetwork === 'ethereum' ? 'ETH' : currentNetwork.toUpperCase()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">USD Value</p>
              <p className="text-sm font-medium flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                {gasCostInUSD.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Gas Price Trend */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center gap-2">
              <span>Gas prices are currently</span>
              {currentGasPrice > 50 ? (
                <>
                  <Badge variant="destructive" className="gap-1">
                    <TrendingUp className="h-3 w-3" />
                    High
                  </Badge>
                  <span className="text-sm">- Consider waiting for lower prices</span>
                </>
              ) : (
                <>
                  <Badge variant="default" className="gap-1 bg-green-500">
                    <TrendingDown className="h-3 w-3" />
                    Low
                  </Badge>
                  <span className="text-sm">- Good time to deploy</span>
                </>
              )}
            </div>
          </AlertDescription>
        </Alert>

        {/* Tips */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Gas prices update automatically every 30 seconds</p>
          <p>• Choose "Slow" for non-urgent transactions to save on fees</p>
          <p>• Network congestion affects actual confirmation times</p>
        </div>
      </CardContent>
    </Card>
  );
}