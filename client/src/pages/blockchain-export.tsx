import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Package, Download, Copy, CheckCircle, Loader2, Code, FileCode, FileJson } from "lucide-react";
import { format } from "date-fns";

interface Network {
  id: string;
  name: string;
  chainId: number;
}

interface ExportMetadata {
  id: string;
  network: string;
  version: string;
  totalUsers: number;
  totalSoulScore: number;
  totalBalance: number;
  exportHash: string;
  createdAt: string;
}

interface ExportFull {
  id: string;
  solidityContract: string;
  deploymentScript: string;
  manifestJson: any;
  exportHash: string;
  version: string;
  network: string;
  totalUsers: number;
  totalSoulScore: number;
  totalBalance: number;
}

export default function BlockchainExport() {
  const [selectedNetwork, setSelectedNetwork] = useState<string>("");
  const [currentExport, setCurrentExport] = useState<ExportFull | null>(null);
  const { toast } = useToast();

  const { data: networks, isLoading: networksLoading } = useQuery<Network[]>({
    queryKey: ["/api/blockchain/networks"],
  });

  const { data: exportHistory, isLoading: historyLoading } = useQuery<ExportMetadata[]>({
    queryKey: ["/api/blockchain/exports"],
  });

  const generateMutation = useMutation({
    mutationFn: async (network: string) => {
      const res = await apiRequest("POST", "/api/blockchain/export", { network });
      return await res.json();
    },
    onSuccess: (data) => {
      setCurrentExport(data);
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain/exports"] });
      toast({
        title: "Export Generated Successfully",
        description: `Blockchain export created with version ${data.version}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Export Failed",
        description: error.message || "Failed to generate blockchain export",
        variant: "destructive",
      });
    },
  });

  const loadExport = async (id: string) => {
    try {
      const res = await fetch(`/api/blockchain/exports/${id}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to load export");
      const exportData = await res.json();
      setCurrentExport(exportData);
    } catch (error) {
      toast({
        title: "Load Failed",
        description: "Failed to load export",
        variant: "destructive",
      });
    }
  };

  const handleGenerate = () => {
    if (!selectedNetwork) {
      toast({
        title: "Network Required",
        description: "Please select a network",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate(selectedNetwork);
  };

  const copyToClipboard = (content: string, label: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied to Clipboard",
      description: `${label} copied successfully`,
    });
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-7xl">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
          <Package className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Blockchain Export</h1>
          <p className="text-muted-foreground">Generate Solidity contracts for smart contract deployment</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export Configuration</CardTitle>
          <CardDescription>Select a blockchain network to generate deployment artifacts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Network</label>
              <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                <SelectTrigger data-testid="select-network">
                  <SelectValue placeholder="Select network" />
                </SelectTrigger>
                <SelectContent>
                  {networks?.map((network) => (
                    <SelectItem key={network.id} value={network.id} data-testid={`option-network-${network.id}`}>
                      {network.name} (Chain ID: {network.chainId})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleGenerate}
              disabled={!selectedNetwork || generateMutation.isPending}
              data-testid="button-generate-export"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Package className="mr-2 h-4 w-4" />
                  Generate Export
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {currentExport && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Export Metadata</CardTitle>
              <CardDescription>Version {currentExport.version} - Generated for {currentExport.network}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold" data-testid="text-total-users">{currentExport.totalUsers}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Soul Score</p>
                  <p className="text-2xl font-bold" data-testid="text-total-soul-score">{currentExport.totalSoulScore.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Balance</p>
                  <p className="text-2xl font-bold" data-testid="text-total-balance">{currentExport.totalBalance.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Export Hash</p>
                  <p className="text-sm font-mono truncate" data-testid="text-export-hash">{currentExport.exportHash.substring(0, 16)}...</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Artifacts</CardTitle>
              <CardDescription>Preview and download deployment files</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="solidity">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="solidity" data-testid="tab-solidity">
                    <Code className="mr-2 h-4 w-4" />
                    Solidity Contract
                  </TabsTrigger>
                  <TabsTrigger value="deployment" data-testid="tab-deployment">
                    <FileCode className="mr-2 h-4 w-4" />
                    Deployment Script
                  </TabsTrigger>
                  <TabsTrigger value="manifest" data-testid="tab-manifest">
                    <FileJson className="mr-2 h-4 w-4" />
                    Manifest JSON
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="solidity" className="space-y-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(currentExport.solidityContract, "Solidity contract")}
                      data-testid="button-copy-solidity"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadFile(currentExport.solidityContract, "MetaTronCosmicWealth.sol")}
                      data-testid="button-download-solidity"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto text-xs font-mono max-h-96 overflow-y-auto" data-testid="code-solidity">
                    {currentExport.solidityContract}
                  </pre>
                </TabsContent>

                <TabsContent value="deployment" className="space-y-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(currentExport.deploymentScript, "Deployment script")}
                      data-testid="button-copy-deployment"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadFile(currentExport.deploymentScript, "deploy.js")}
                      data-testid="button-download-deployment"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto text-xs font-mono max-h-96 overflow-y-auto" data-testid="code-deployment">
                    {currentExport.deploymentScript}
                  </pre>
                </TabsContent>

                <TabsContent value="manifest" className="space-y-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(JSON.stringify(currentExport.manifestJson, null, 2), "Manifest JSON")}
                      data-testid="button-copy-manifest"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadFile(JSON.stringify(currentExport.manifestJson, null, 2), "manifest.json")}
                      data-testid="button-download-manifest"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto text-xs font-mono max-h-96 overflow-y-auto" data-testid="code-manifest">
                    {JSON.stringify(currentExport.manifestJson, null, 2)}
                  </pre>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deployment Instructions</CardTitle>
              <CardDescription>How to deploy your MetaTron smart contract</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">1. Setup Hardhat Project</h4>
                <pre className="bg-muted p-3 rounded-md text-sm font-mono">
                  npm install --save-dev hardhat @nomicfoundation/hardhat-ethers ethers
                </pre>
              </div>
              <div>
                <h4 className="font-semibold mb-2">2. Add Contract and Deployment Script</h4>
                <p className="text-sm text-muted-foreground">
                  Place the Solidity contract in <code className="bg-muted px-1 py-0.5 rounded">contracts/MetaTronCosmicWealth.sol</code> and the deployment script in <code className="bg-muted px-1 py-0.5 rounded">scripts/deploy.js</code>
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">3. Configure Network</h4>
                <p className="text-sm text-muted-foreground">
                  Update your <code className="bg-muted px-1 py-0.5 rounded">hardhat.config.js</code> with network settings for {currentExport.network}
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">4. Deploy Contract</h4>
                <pre className="bg-muted p-3 rounded-md text-sm font-mono">
                  npx hardhat run scripts/deploy.js --network {currentExport.network}
                </pre>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Export History</CardTitle>
          <CardDescription>Previous blockchain exports</CardDescription>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : exportHistory && exportHistory.length > 0 ? (
            <div className="space-y-2">
              {exportHistory.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between p-4 border rounded-md hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => loadExport(exp.id)}
                  data-testid={`export-item-${exp.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{exp.network}</span>
                      <span className="text-sm text-muted-foreground">v{exp.version}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(exp.createdAt), "MMM d, yyyy 'at' h:mm a")}
                    </div>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div>
                      <span className="text-muted-foreground">Users: </span>
                      <span className="font-medium">{exp.totalUsers}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Soul Score: </span>
                      <span className="font-medium">{exp.totalSoulScore.toFixed(2)}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" data-testid={`button-view-export-${exp.id}`}>
                    View
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No exports yet. Generate your first export above.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
