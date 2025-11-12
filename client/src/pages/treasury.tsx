import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Zap, 
  DollarSign, 
  FileText, 
  Settings, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp,
  AlertCircle,
  Code,
  Play,
  Layers,
  Vote,
  Activity,
  Target,
  Shield
} from "lucide-react";

// Type definitions for API responses
interface Proposal {
  id: string;
  description: string;
  status: string;
  votes?: {
    for: number;
    against: number;
    abstain: number;
  };
  targets?: string[];
  values?: string[];
  signatures?: string[];
  calldatas?: string[];
  createdAt: string;
}

interface ProposalResponse {
  proposals: Proposal[];
}

interface Rule {
  id: string;
  ruleType: string;
  enabled: boolean;
  description: string;
  executionCount?: number;
  createdAt: string;
}

interface RulesResponse {
  rules: Rule[];
}

interface StatsResponse {
  treasury?: {
    balance: string;
    token: string;
    threshold?: string;
    meetsThreshold?: boolean;
  };
  proposals?: {
    pending: number;
    executed: number;
    total: number;
  };
  rules?: {
    enabled: number;
    total: number;
  };
}

interface ConfigResponse {
  TREASURY?: string;
  WELL_BEING_FUND?: string;
  DAO_GOVERNOR?: string;
  TOKEN_ADDRESS?: string;
  TREASURY_BALANCE_THRESHOLD?: string;
  WELL_BEING_QUARTERLY_BUDGET_BPS?: number;
  WELL_BEING_PER_RECIPIENT_MIN?: string;
  WELL_BEING_PER_RECIPIENT_MAX?: string;
}

interface EncodeResponse {
  encoded: string;
  functionName: string;
  params: any;
}

export default function Treasury() {
  const { toast } = useToast();
  
  // State for batch proposals
  const [batchTargets, setBatchTargets] = useState<string[]>([]);
  const [batchValues, setBatchValues] = useState<string[]>([]);
  const [batchSignatures, setBatchSignatures] = useState<string[]>([]);
  const [batchCalldatas, setBatchCalldatas] = useState<string[]>([]);
  const [batchDescription, setBatchDescription] = useState("");
  
  // State for encoder
  const [encoderFunction, setEncoderFunction] = useState("");
  const [encoderParams, setEncoderParams] = useState("");
  
  // State for rules
  const [ruleType, setRuleType] = useState("balance_threshold");
  const [ruleDescription, setRuleDescription] = useState("");
  
  // Query for treasury stats
  const { data: stats, isLoading: statsLoading } = useQuery<StatsResponse>({
    queryKey: ["/api/treasury/stats"],
  });
  
  // Query for proposals
  const { data: proposalsData } = useQuery<ProposalResponse>({
    queryKey: ["/api/treasury/proposals"],
  });
  
  // Query for automation rules
  const { data: rulesData } = useQuery<RulesResponse>({
    queryKey: ["/api/treasury/rules"],
  });
  
  // Query for config (to get contract addresses)
  const { data: config } = useQuery<ConfigResponse>({
    queryKey: ["/api/config"],
  });
  
  // Mutation for batch proposals
  const createBatchProposal = useMutation({
    mutationFn: async (data: {
      targets: string[];
      values: string[];
      signatures: string[];
      calldatas: string[];
      description: string;
    }) => {
      return apiRequest("POST", "/api/treasury/proposals/batch", data);
    },
    onSuccess: () => {
      toast({
        title: "Batch Proposal Created",
        description: "The batch proposal has been submitted for execution",
      });
      // Reset form
      setBatchTargets([]);
      setBatchValues([]);
      setBatchSignatures([]);
      setBatchCalldatas([]);
      setBatchDescription("");
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/stats"] });
    },
  });
  
  // Mutation for encoder
  const encodeCalldata = useMutation<EncodeResponse, Error, {
    functionName: string;
    params: any;
  }>({
    mutationFn: async (data) => {
      return apiRequest("POST", "/api/treasury/encode", data) as unknown as EncodeResponse;
    },
    onSuccess: (data) => {
      toast({
        title: "Function Encoded",
        description: `Calldata: ${data.encoded}`,
      });
    },
  });
  
  // Mutation for creating rules
  const createRule = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/treasury/rules", data);
    },
    onSuccess: () => {
      toast({
        title: "Automation Rule Created",
        description: "The rule has been activated",
      });
      setRuleDescription("");
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/rules"] });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/stats"] });
    },
  });
  
  // Mutation for voting
  const voteOnProposal = useMutation({
    mutationFn: async ({ proposalId, vote }: { proposalId: string; vote: string }) => {
      return apiRequest("POST", `/api/treasury/proposals/${proposalId}/vote`, { vote });
    },
    onSuccess: () => {
      toast({
        title: "Vote Cast",
        description: "Your vote has been recorded",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/proposals"] });
    },
  });
  
  // Mutation for executing proposals
  const executeProposal = useMutation({
    mutationFn: async (proposalId: string) => {
      return apiRequest("POST", `/api/treasury/proposals/${proposalId}/execute`, {});
    },
    onSuccess: () => {
      toast({
        title: "Proposal Executed",
        description: "The proposal has been executed on-chain",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/stats"] });
    },
  });
  
  // Mutation for toggling rules
  const toggleRule = useMutation({
    mutationFn: async (ruleId: string) => {
      return apiRequest("PATCH", `/api/treasury/rules/${ruleId}/toggle`, {});
    },
    onSuccess: () => {
      toast({
        title: "Rule Updated",
        description: "The automation rule has been toggled",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/rules"] });
      queryClient.invalidateQueries({ queryKey: ["/api/treasury/stats"] });
    },
  });
  
  // Function to load example proposal
  const loadExampleProposal = () => {
    setBatchTargets([
      config?.TREASURY || "0xTreasuryAddressHere",
      config?.WELL_BEING_FUND || "0xWellBeingFundSafeOrModule",
    ]);
    setBatchValues(["0", "0"]);
    setBatchSignatures([
      "distribute(address,address,uint256)",
      "configure(uint16,uint256,uint256)",
    ]);
    setBatchCalldatas(["0x", "0x"]);
    setBatchDescription(
      "Proposal: Tribute Distribution (5,000) to @user-123 + establish Relational Health & Well-Being Bonus config.\n\n" +
      "Section 1 — Tribute\n" +
      "- Action: TRIBUTE_DISTRIBUTION\n" +
      "- Recipient: 0xRecipientWalletHere\n" +
      "- Amount: 5,000 tokens\n" +
      "- Condition: execute only if Treasury balance(TOKEN_ADDRESS) > 100,000 at execution.\n\n" +
      "Section 2 — Well-Being Program\n" +
      "- Configure WellBeingFund: budget=2% quarterly, per-recipient=1,000–2,000 tokens, stewarded and transparent.\n\n" +
      "Rationale: recognize community healing/wisdom; formalize a compliant well-being incentive aligned with DAO coherence."
    );
  };
  
  const proposals = proposalsData?.proposals || [];
  const rules = rulesData?.rules || [];
  
  return (
    <div className="container mx-auto p-6 space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Treasury Automation</h1>
            <p className="text-muted-foreground">
              Manage batch proposals, automation rules, and treasury operations
            </p>
          </div>
          <Badge variant="outline" className="flex items-center gap-2">
            <Activity className="h-3 w-3" />
            {stats?.treasury?.token || "MTT"} Treasury
          </Badge>
        </div>
        
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Treasury Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.treasury?.balance || "0"} {stats?.treasury?.token || "MTT"}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Proposals</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.proposals?.pending || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.proposals?.total || 0} total
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Rules</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.rules?.enabled || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.rules?.total || 0} total
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Execution Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.proposals?.total && stats.proposals.total > 0 
                  ? Math.round((stats.proposals.executed / stats.proposals.total) * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.proposals?.executed || 0} executed
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Main Tabs */}
      <Tabs defaultValue="proposals" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="proposals">Proposals</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="encoder">ABI Encoder</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
        </TabsList>
        
        {/* Proposals Tab */}
        <TabsContent value="proposals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Proposals</CardTitle>
              <CardDescription>
                View and vote on active treasury proposals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {proposals.length === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>No Active Proposals</AlertTitle>
                    <AlertDescription>
                      Create a new batch proposal in the Automation tab.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-4">
                    {proposals.map((proposal: any) => (
                      <Card key={proposal.id}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">
                              {proposal.id}
                            </CardTitle>
                            <Badge variant={proposal.status === 'executed' ? 'default' : 'secondary'}>
                              {proposal.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {proposal.description}
                          </p>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              {proposal.votes?.for || 0} For
                            </span>
                            <span className="flex items-center gap-1">
                              <XCircle className="h-3 w-3 text-red-500" />
                              {proposal.votes?.against || 0} Against
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-yellow-500" />
                              {proposal.votes?.abstain || 0} Abstain
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {proposal.targets?.length || 0} actions
                            </span>
                            <Separator orientation="vertical" className="h-4" />
                            <span className="text-xs text-muted-foreground">
                              Created {new Date(proposal.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </CardContent>
                        {proposal.status === 'pending' && (
                          <CardFooter className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => voteOnProposal.mutate({ proposalId: proposal.id, vote: 'for' })}
                              data-testid={`button-vote-for-${proposal.id}`}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              For
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => voteOnProposal.mutate({ proposalId: proposal.id, vote: 'against' })}
                              data-testid={`button-vote-against-${proposal.id}`}
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Against
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => voteOnProposal.mutate({ proposalId: proposal.id, vote: 'abstain' })}
                              data-testid={`button-vote-abstain-${proposal.id}`}
                            >
                              <Clock className="h-3 w-3 mr-1" />
                              Abstain
                            </Button>
                            <Button
                              size="sm"
                              className="ml-auto"
                              onClick={() => executeProposal.mutate(proposal.id)}
                              disabled={executeProposal.isPending}
                              data-testid={`button-execute-${proposal.id}`}
                            >
                              <Play className="h-3 w-3 mr-1" />
                              Execute
                            </Button>
                          </CardFooter>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Automation Tab - Batch Proposals */}
        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create Batch Proposal</CardTitle>
              <CardDescription>
                Create a multi-action proposal with automated calldata encoding
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Targets (comma-separated addresses)</Label>
                <Textarea
                  placeholder="0xTreasury, 0xWellBeingFund"
                  value={batchTargets.join(", ")}
                  onChange={(e) => setBatchTargets(e.target.value.split(",").map(s => s.trim()).filter(s => s))}
                  className="mt-1"
                  data-testid="input-batch-targets"
                />
              </div>
              
              <div>
                <Label>Values (comma-separated, usually "0" for non-payable)</Label>
                <Input
                  placeholder="0, 0"
                  value={batchValues.join(", ")}
                  onChange={(e) => setBatchValues(e.target.value.split(",").map(s => s.trim()).filter(s => s))}
                  className="mt-1"
                  data-testid="input-batch-values"
                />
              </div>
              
              <div>
                <Label>Function Signatures</Label>
                <Textarea
                  placeholder="distribute(address,address,uint256)"
                  value={batchSignatures.join("\n")}
                  onChange={(e) => setBatchSignatures(e.target.value.split("\n").filter(s => s))}
                  className="mt-1"
                  data-testid="input-batch-signatures"
                />
              </div>
              
              <div>
                <Label>Encoded Calldatas (0x... or leave empty for auto-encode)</Label>
                <Textarea
                  placeholder="0x..."
                  value={batchCalldatas.join("\n")}
                  onChange={(e) => setBatchCalldatas(e.target.value.split("\n"))}
                  className="mt-1"
                  data-testid="input-batch-calldatas"
                />
              </div>
              
              <div>
                <Label>Proposal Description</Label>
                <Textarea
                  placeholder="Describe the batch proposal..."
                  value={batchDescription}
                  onChange={(e) => setBatchDescription(e.target.value)}
                  rows={8}
                  className="mt-1"
                  data-testid="input-batch-description"
                />
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={loadExampleProposal}
                  data-testid="button-load-example"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Load Example Proposal
                </Button>
                
                <Button
                  onClick={() => createBatchProposal.mutate({
                    targets: batchTargets,
                    values: batchValues,
                    signatures: batchSignatures,
                    calldatas: batchCalldatas,
                    description: batchDescription,
                  })}
                  disabled={
                    batchTargets.length === 0 || 
                    !batchDescription || 
                    createBatchProposal.isPending
                  }
                  className="flex-1"
                  data-testid="button-create-batch"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {createBatchProposal.isPending ? "Creating..." : "Create Batch Proposal"}
                </Button>
              </div>
              
              {/* Display formatted proposal */}
              {batchTargets.length > 0 && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-semibold mb-2">Proposal Preview</h4>
                  <pre className="text-xs overflow-x-auto">
{JSON.stringify({
  targets: batchTargets,
  values: batchValues,
  signatures: batchSignatures,
  calldatas: batchCalldatas.map(c => c || "0x"),
  description: batchDescription,
}, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* ABI Encoder Tab */}
        <TabsContent value="encoder" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ABI Function Encoder</CardTitle>
              <CardDescription>
                Encode function calls for treasury operations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Function Name</Label>
                <select
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2"
                  value={encoderFunction}
                  onChange={(e) => setEncoderFunction(e.target.value)}
                  data-testid="select-encoder-function"
                >
                  <option value="">Select a function</option>
                  <option value="distribute">distribute(address,address,uint256)</option>
                  <option value="configure">configure(uint16,uint256,uint256)</option>
                </select>
              </div>
              
              <div>
                <Label>Parameters (JSON format)</Label>
                <Textarea
                  placeholder='{"token": "0x...", "recipient": "0x...", "amount": "1000"}'
                  value={encoderParams}
                  onChange={(e) => setEncoderParams(e.target.value)}
                  rows={4}
                  className="mt-1 font-mono"
                  data-testid="input-encoder-params"
                />
              </div>
              
              <Button
                onClick={() => {
                  try {
                    const params = JSON.parse(encoderParams);
                    encodeCalldata.mutate({
                      functionName: encoderFunction,
                      params,
                    });
                  } catch (error) {
                    toast({
                      title: "Invalid JSON",
                      description: "Please enter valid JSON parameters",
                      variant: "destructive",
                    });
                  }
                }}
                disabled={!encoderFunction || !encoderParams || encodeCalldata.isPending}
                className="w-full"
                data-testid="button-encode"
              >
                <Code className="h-4 w-4 mr-2" />
                {encodeCalldata.isPending ? "Encoding..." : "Encode Function"}
              </Button>
              
              {encodeCalldata.data && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Encoded Calldata</AlertTitle>
                  <AlertDescription className="font-mono text-xs break-all">
                    {encodeCalldata.data.encoded}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Rules Tab */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automation Rules</CardTitle>
              <CardDescription>
                Configure automatic treasury actions based on conditions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4">
                  <div>
                    <Label>Rule Type</Label>
                    <select
                      className="mt-1 w-full rounded-md border bg-background px-3 py-2"
                      value={ruleType}
                      onChange={(e) => setRuleType(e.target.value)}
                      data-testid="select-rule-type"
                    >
                      <option value="balance_threshold">Balance Threshold</option>
                      <option value="time_based">Time-Based</option>
                      <option value="vote_threshold">Vote Threshold</option>
                    </select>
                  </div>
                  
                  <div>
                    <Label>Rule Description</Label>
                    <Textarea
                      placeholder="Describe when and what this rule should do..."
                      value={ruleDescription}
                      onChange={(e) => setRuleDescription(e.target.value)}
                      rows={3}
                      className="mt-1"
                      data-testid="input-rule-description"
                    />
                  </div>
                  
                  <Button
                    onClick={() => createRule.mutate({
                      ruleType,
                      conditions: {},
                      actions: [],
                      description: ruleDescription,
                    })}
                    disabled={!ruleDescription || createRule.isPending}
                    data-testid="button-create-rule"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    {createRule.isPending ? "Creating..." : "Create Rule"}
                  </Button>
                </div>
                
                <Separator />
                
                {/* Rules List */}
                <div className="space-y-2">
                  <h3 className="font-semibold">Active Rules</h3>
                  {rules.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No automation rules configured</p>
                  ) : (
                    <div className="space-y-2">
                      {rules.map((rule: any) => (
                        <Card key={rule.id}>
                          <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                                  {rule.enabled ? 'Active' : 'Inactive'}
                                </Badge>
                                <span className="text-sm font-medium">{rule.ruleType}</span>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => toggleRule.mutate(rule.id)}
                                data-testid={`button-toggle-rule-${rule.id}`}
                              >
                                {rule.enabled ? 'Disable' : 'Enable'}
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-muted-foreground">{rule.description}</p>
                            <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                              <span>Executions: {rule.executionCount || 0}</span>
                              <span>Created: {new Date(rule.createdAt).toLocaleDateString()}</span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}