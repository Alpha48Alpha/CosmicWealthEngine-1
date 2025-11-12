import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Copy, ExternalLink, Wallet, TrendingUp, Clock, CheckCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const DEPOSIT_ADDRESS = "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f";

export default function Deposits() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [network, setNetwork] = useState("ethereum");
  const [txHash, setTxHash] = useState("");
  
  const { data: depositData } = useQuery({
    queryKey: ["/api/deposits"],
  });
  
  const { data: stats } = useQuery({
    queryKey: ["/api/deposits/stats"],
  });
  
  const createDepositMutation = useMutation({
    mutationFn: async (data: { amount: number; network: string; txHash?: string }) => {
      return apiRequest("POST", "/api/deposits/create", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deposits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deposits/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      toast({
        title: "Deposit Recorded",
        description: txHash ? "Deposit confirmed and balance credited!" : "Deposit pending confirmation",
      });
      setAmount("");
      setTxHash("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record deposit",
        variant: "destructive",
      });
    },
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const depositAmount = parseFloat(amount);
    if (depositAmount > 0) {
      createDepositMutation.mutate({ 
        amount: depositAmount, 
        network,
        txHash: txHash || undefined 
      });
    }
  };
  
  const copyAddress = () => {
    navigator.clipboard.writeText(DEPOSIT_ADDRESS);
    toast({
      title: "Address Copied!",
      description: "Deposit address copied to clipboard",
    });
  };
  
  const getExplorerUrl = (network: string, address: string) => {
    const explorers: Record<string, string> = {
      ethereum: `https://etherscan.io/address/${address}`,
      polygon: `https://polygonscan.com/address/${address}`,
      base: `https://basescan.org/address/${address}`,
      arbitrum: `https://arbiscan.io/address/${address}`,
      optimism: `https://optimistic.etherscan.io/address/${address}`,
    };
    return explorers[network] || explorers.ethereum;
  };
  
  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-4xl font-bold font-display mb-2">
          Deposit Center
        </h1>
        <p className="text-muted-foreground">
          Send MTN tokens to the official deposit address
        </p>
      </div>
      
      {/* Deposit Address Card */}
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Official Deposit Address
          </CardTitle>
          <CardDescription>
            Send your MTN tokens to this address on any supported network
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-md">
              <code className="text-sm font-mono block break-all" data-testid="deposit-address">
                {DEPOSIT_ADDRESS}
              </code>
            </div>
            <div className="flex gap-2">
              <Button onClick={copyAddress} className="flex-1" data-testid="button-copy-address">
                <Copy className="w-4 h-4 mr-2" />
                Copy Address
              </Button>
              <Select value={network} onValueChange={setNetwork}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ethereum">Ethereum</SelectItem>
                  <SelectItem value="polygon">Polygon</SelectItem>
                  <SelectItem value="base">Base</SelectItem>
                  <SelectItem value="arbitrum">Arbitrum</SelectItem>
                  <SelectItem value="optimism">Optimism</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline"
                onClick={() => window.open(getExplorerUrl(network, DEPOSIT_ADDRESS), "_blank")}
                data-testid="button-view-explorer"
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Deposited
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-deposited">
              {stats?.totalDeposited?.toFixed(2) || "0.00"} MTN
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Deposits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalDeposits || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Confirmed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats?.confirmed || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats?.pending || 0}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Record Deposit Form */}
      <Card>
        <CardHeader>
          <CardTitle>Record Deposit</CardTitle>
          <CardDescription>
            Record your deposit after sending tokens to the address above
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (MTN)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="100.00"
                  required
                  data-testid="input-deposit-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="txHash">Transaction Hash (Optional)</Label>
                <Input
                  id="txHash"
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="0x..."
                  data-testid="input-tx-hash"
                />
                <p className="text-xs text-muted-foreground">
                  Provide to instantly confirm deposit
                </p>
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full"
              disabled={createDepositMutation.isPending}
              data-testid="button-record-deposit"
            >
              {createDepositMutation.isPending ? "Recording..." : "Record Deposit"}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      {/* Deposit History */}
      <Card>
        <CardHeader>
          <CardTitle>Deposit History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Network</TableHead>
                <TableHead>Transaction</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {depositData?.deposits?.map((deposit: any) => (
                <TableRow key={deposit.id}>
                  <TableCell>
                    {new Date(deposit.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-mono">
                    {deposit.amount.toFixed(2)} MTN
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{deposit.network}</Badge>
                  </TableCell>
                  <TableCell>
                    {deposit.txHash ? (
                      <a
                        href={`${getExplorerUrl(deposit.network, deposit.txHash)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-xs font-mono"
                      >
                        {deposit.txHash.slice(0, 8)}...
                      </a>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={deposit.status === "confirmed" ? "default" : "secondary"}
                      className="flex items-center gap-1 w-fit"
                    >
                      {deposit.status === "confirmed" ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {deposit.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {(!depositData?.deposits || depositData.deposits.length === 0) && (
            <div className="text-center py-8 text-muted-foreground">
              No deposits yet. Send MTN tokens to the address above to get started!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}