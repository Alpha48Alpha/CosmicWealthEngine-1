import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { History, ExternalLink, TrendingDown, Filter } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { WithdrawalHistory } from "@shared/schema";

const getExplorerUrl = (network: string, txHash: string) => {
  const explorers: Record<string, string> = {
    ethereum: `https://etherscan.io/tx/${txHash}`,
    polygon: `https://polygonscan.com/tx/${txHash}`,
    base: `https://basescan.org/tx/${txHash}`,
    arbitrum: `https://arbiscan.io/tx/${txHash}`,
    optimism: `https://optimistic.etherscan.io/tx/${txHash}`,
    sepolia: `https://sepolia.etherscan.io/tx/${txHash}`,
  };
  return explorers[network.toLowerCase()] || `https://etherscan.io/tx/${txHash}`;
};

const getStatusBadge = (status: string) => {
  const statusMap: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
    pending: { variant: "secondary", label: "Pending" },
    confirmed: { variant: "default", label: "Confirmed" },
    failed: { variant: "destructive", label: "Failed" },
  };
  
  const config = statusMap[status] || statusMap.pending;
  return (
    <Badge variant={config.variant} data-testid={`badge-status-${status}`}>
      {config.label}
    </Badge>
  );
};

export default function WithdrawalHistoryPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [networkFilter, setNetworkFilter] = useState<string>("all");

  const { data: withdrawals, isLoading } = useQuery<WithdrawalHistory[]>({
    queryKey: ["/api/withdrawals/history"],
  });

  const filteredWithdrawals = withdrawals?.filter((w) => {
    if (statusFilter !== "all" && w.status !== statusFilter) return false;
    if (networkFilter !== "all" && w.network !== networkFilter) return false;
    return true;
  }) || [];

  const totalWithdrawn = withdrawals?.reduce((sum, w) => sum + w.amount, 0) || 0;
  const uniqueNetworks = Array.from(new Set(withdrawals?.map(w => w.network) || []));

  return (
    <div className="space-y-8 p-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <History className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold font-display text-foreground">
            Withdrawal History
          </h1>
        </div>
        <p className="text-muted-foreground">
          Track all your blockchain withdrawals and transaction status
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-primary" />
              Total Withdrawn
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display tabular-nums text-foreground" data-testid="text-total-withdrawn">
              {totalWithdrawn.toFixed(2)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">MTN Tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Network</label>
                <Select value={networkFilter} onValueChange={setNetworkFilter}>
                  <SelectTrigger data-testid="select-network-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Networks</SelectItem>
                    {uniqueNetworks.map((network) => (
                      <SelectItem key={network} value={network}>
                        {network.charAt(0).toUpperCase() + network.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display">All Withdrawals</CardTitle>
          <CardDescription>
            {filteredWithdrawals.length} withdrawal{filteredWithdrawals.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredWithdrawals.length === 0 ? (
            <div className="text-center py-12" data-testid="empty-state">
              <History className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No withdrawals yet</h3>
              <p className="text-muted-foreground">
                Your withdrawal history will appear here once you make your first withdrawal.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Network</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Transaction</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWithdrawals.map((withdrawal) => (
                    <TableRow key={withdrawal.id} data-testid={`row-withdrawal-${withdrawal.id}`}>
                      <TableCell>
                        <div className="text-sm" data-testid={`text-date-${withdrawal.id}`}>
                          {format(new Date(withdrawal.createdAt), 'MMM d, yyyy')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(withdrawal.createdAt), 'h:mm a')}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium tabular-nums" data-testid={`text-amount-${withdrawal.id}`}>
                        {withdrawal.amount.toFixed(2)} MTN
                      </TableCell>
                      <TableCell>
                        <code className="text-xs font-mono bg-muted px-2 py-1 rounded" data-testid={`text-address-${withdrawal.id}`}>
                          {withdrawal.recipientAddress.slice(0, 10)}...{withdrawal.recipientAddress.slice(-8)}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-network-${withdrawal.id}`}>
                          {withdrawal.network.charAt(0).toUpperCase() + withdrawal.network.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(withdrawal.status)}
                      </TableCell>
                      <TableCell>
                        {withdrawal.txHash ? (
                          <a
                            href={getExplorerUrl(withdrawal.network, withdrawal.txHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                            data-testid={`link-explorer-${withdrawal.id}`}
                          >
                            View
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
