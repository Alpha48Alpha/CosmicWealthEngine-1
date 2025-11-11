import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Users, ThumbsUp, ThumbsDown, Plus, Clock, CheckCircle, XCircle, AlertTriangle, ChevronDown, Sparkles, Code } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { User, DAOProposal } from "@shared/schema";

const proposalTypes = [
  { value: "weight_adjustment", label: "Redistribution Weight Adjustment" },
  { value: "cycle_duration", label: "Cycle Duration Change" },
  { value: "threshold_change", label: "Soul Score Threshold" },
  { value: "symbolic_trigger", label: "Symbolic Trigger Event" },
];

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  description?: string;
  parsedPattern?: any;
}

interface ExamplePattern {
  pattern: any;
  description: string;
  validation: ValidationResult;
}

export default function DAO() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [proposalMode, setProposalMode] = useState<"simple" | "pattern">("simple");
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [proposalType, setProposalType] = useState("");
  const [targetValue, setTargetValue] = useState("");
  
  const [patternJson, setPatternJson] = useState("");
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [showWarningConfirm, setShowWarningConfirm] = useState(false);

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  const { data: proposals } = useQuery<DAOProposal[]>({
    queryKey: ["/api/dao/proposals"],
  });

  const { data: votingPower } = useQuery<{ weight: number; percentage: number }>({
    queryKey: ["/api/dao/voting-power"],
  });

  const { data: examplesData, isLoading: examplesLoading } = useQuery<{ examples: ExamplePattern[] }>({
    queryKey: ["/api/dao/proposals/examples"],
    enabled: isCreateOpen && proposalMode === "pattern",
  });

  useEffect(() => {
    if (proposalMode === "pattern" && patternJson.trim()) {
      const timeoutId = setTimeout(async () => {
        setIsValidating(true);
        try {
          const pattern = JSON.parse(patternJson);
          const result = await apiRequest("POST", "/api/dao/proposals/validate", { pattern }) as unknown as ValidationResult;
          setValidationResult(result);
        } catch (error) {
          setValidationResult({
            valid: false,
            errors: ["Invalid JSON format"],
            warnings: [],
          });
        } finally {
          setIsValidating(false);
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    } else {
      setValidationResult(null);
    }
  }, [patternJson, proposalMode]);

  const createProposalMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/dao/proposals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dao/proposals"] });
      toast({
        title: "Proposal Created",
        description: "Your proposal has been submitted to the DAO",
      });
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create proposal",
        variant: "destructive",
      });
    },
  });

  const voteMutation = useMutation({
    mutationFn: async (data: { proposalId: string; support: boolean }) => {
      return apiRequest("POST", "/api/dao/vote", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dao/proposals"] });
      toast({
        title: "Vote Recorded",
        description: "Your vote has been counted",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record vote",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setIsCreateOpen(false);
    setTitle("");
    setDescription("");
    setProposalType("");
    setTargetValue("");
    setPatternJson("");
    setValidationResult(null);
    setShowWarningConfirm(false);
  };

  const handleCreateSimpleProposal = (e: React.FormEvent) => {
    e.preventDefault();
    
    const votingEndsAt = new Date();
    votingEndsAt.setDate(votingEndsAt.getDate() + 7);

    createProposalMutation.mutate({
      title,
      description,
      proposalType,
      targetValue: targetValue ? parseFloat(targetValue) : null,
      votingEndsAt: votingEndsAt.toISOString(),
      createdBy: user?.id || "unknown",
    });
  };

  const handleCreatePatternProposal = (e: React.FormEvent) => {
    e.preventDefault();

    if (validationResult && !validationResult.valid) {
      toast({
        title: "Invalid Pattern",
        description: "Please fix validation errors before submitting",
        variant: "destructive",
      });
      return;
    }

    if (validationResult && validationResult.warnings.length > 0 && !showWarningConfirm) {
      setShowWarningConfirm(true);
      return;
    }

    const votingEndsAt = new Date();
    votingEndsAt.setDate(votingEndsAt.getDate() + 7);

    try {
      const pattern = JSON.parse(patternJson);
      createProposalMutation.mutate({
        title: title || `Pattern Proposal: ${validationResult?.description || "Cosmic Change"}`,
        description: description || validationResult?.description || "Pattern-based proposal",
        proposalType: pattern.action.toLowerCase(),
        pattern,
        votingEndsAt: votingEndsAt.toISOString(),
        createdBy: user?.id || "unknown",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to parse pattern JSON",
        variant: "destructive",
      });
    }
  };

  const loadExamplePattern = (example: ExamplePattern) => {
    setPatternJson(JSON.stringify(example.pattern, null, 2));
    setTitle("");
    setDescription("");
  };

  const getStatusBadge = (proposal: DAOProposal) => {
    const now = new Date();
    const endsAt = new Date(proposal.votingEndsAt);
    
    if (proposal.executed) {
      return <Badge className="bg-green-600">Executed</Badge>;
    } else if (now > endsAt) {
      return <Badge variant="secondary">Ended</Badge>;
    } else {
      return <Badge variant="default">Active</Badge>;
    }
  };

  const activeProposals = proposals?.filter(p => !p.executed && new Date(p.votingEndsAt) > new Date()) || [];
  const pastProposals = proposals?.filter(p => p.executed || new Date(p.votingEndsAt) <= new Date()) || [];

  return (
    <div className="space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-display text-foreground mb-2">
            DAO Governance
          </h1>
          <p className="text-muted-foreground">
            Participate in cosmic protocol decision-making
          </p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-proposal">
              <Plus className="w-4 h-4" />
              New Proposal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">Create Proposal</DialogTitle>
              <DialogDescription>
                Submit a proposal for DAO consideration using simple or pattern-based modes
              </DialogDescription>
            </DialogHeader>

            <Tabs value={proposalMode} onValueChange={(v) => setProposalMode(v as "simple" | "pattern")} className="w-full">
              <TabsList className="grid w-full grid-cols-2" data-testid="tabs-proposal-mode">
                <TabsTrigger value="simple" data-testid="tab-simple-proposal">
                  Simple Proposal
                </TabsTrigger>
                <TabsTrigger value="pattern" data-testid="tab-pattern-proposal" className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Pattern-Based
                </TabsTrigger>
              </TabsList>

              <TabsContent value="simple" className="space-y-4 mt-4">
                <form onSubmit={handleCreateSimpleProposal} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="proposal-title">Title</Label>
                    <Input
                      id="proposal-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Proposal title"
                      required
                      data-testid="input-proposal-title"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="proposal-type">Type</Label>
                    <Select value={proposalType} onValueChange={setProposalType} required>
                      <SelectTrigger id="proposal-type" data-testid="select-proposal-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {proposalTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="proposal-description">Description</Label>
                    <Textarea
                      id="proposal-description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your proposal..."
                      rows={4}
                      required
                      data-testid="input-proposal-description"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="target-value">Target Value (optional)</Label>
                    <Input
                      id="target-value"
                      type="number"
                      step="0.01"
                      value={targetValue}
                      onChange={(e) => setTargetValue(e.target.value)}
                      placeholder="e.g., 1.5 for weight multiplier"
                      data-testid="input-target-value"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1" disabled={createProposalMutation.isPending} data-testid="button-submit-proposal">
                      {createProposalMutation.isPending ? "Creating..." : "Create Proposal"}
                    </Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent value="pattern" className="space-y-4 mt-4">
                <Collapsible className="space-y-2">
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" className="w-full gap-2 justify-between" data-testid="button-toggle-examples">
                      <div className="flex items-center gap-2">
                        <Code className="w-4 h-4" />
                        <span>View Example Patterns</span>
                      </div>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3 pt-2">
                    {examplesLoading ? (
                      <div className="text-sm text-muted-foreground text-center py-4" data-testid="text-loading-examples">
                        Loading examples...
                      </div>
                    ) : (
                      examplesData?.examples.map((example, idx) => (
                        <Card key={idx} className="hover-elevate cursor-pointer" onClick={() => loadExamplePattern(example)} data-testid={`example-pattern-${idx}`}>
                          <CardHeader className="space-y-0 pb-3">
                            <div className="flex items-start justify-between gap-2">
                              <CardTitle className="text-sm font-medium">{example.description}</CardTitle>
                              {example.validation.valid && (
                                <Badge variant="outline" className="gap-1 text-green-600 border-green-600" data-testid={`badge-valid-${idx}`}>
                                  <CheckCircle className="w-3 h-3" />
                                  Valid
                                </Badge>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent>
                            <pre className="text-xs bg-muted/30 p-3 rounded-md overflow-x-auto" data-testid={`code-pattern-${idx}`}>
                              {JSON.stringify(example.pattern, null, 2)}
                            </pre>
                            {example.validation.warnings.length > 0 && (
                              <div className="mt-2 text-xs text-yellow-600 flex items-start gap-1" data-testid={`warning-preview-${idx}`}>
                                <AlertTriangle className="w-3 h-3 mt-0.5" />
                                <span>{example.validation.warnings[0]}</span>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </CollapsibleContent>
                </Collapsible>

                <form onSubmit={handleCreatePatternProposal} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="pattern-json">Pattern JSON</Label>
                    <Textarea
                      id="pattern-json"
                      value={patternJson}
                      onChange={(e) => setPatternJson(e.target.value)}
                      placeholder='{"action": "CHANGE_PARAMETER", "parameter": "soul_formula_multiplier", ...}'
                      rows={12}
                      className="font-mono text-sm"
                      required
                      data-testid="input-pattern-json"
                    />
                  </div>

                  {isValidating && (
                    <Alert data-testid="alert-validating">
                      <AlertTitle className="text-sm">Validating pattern...</AlertTitle>
                    </Alert>
                  )}

                  {validationResult && !isValidating && (
                    <div className="space-y-3">
                      {validationResult.valid ? (
                        <Alert className="border-green-600 bg-green-600/10" data-testid="alert-valid">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <AlertTitle className="text-green-600">Valid Pattern</AlertTitle>
                          {validationResult.description && (
                            <AlertDescription className="text-sm text-muted-foreground mt-1" data-testid="text-pattern-description">
                              {validationResult.description}
                            </AlertDescription>
                          )}
                        </Alert>
                      ) : (
                        <Alert variant="destructive" data-testid="alert-errors">
                          <XCircle className="w-4 h-4" />
                          <AlertTitle>Validation Errors</AlertTitle>
                          <AlertDescription>
                            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                              {validationResult.errors.map((error, idx) => (
                                <li key={idx} data-testid={`error-${idx}`}>{error}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}

                      {validationResult.warnings.length > 0 && (
                        <Alert className="border-yellow-600 bg-yellow-600/10" data-testid="alert-warnings">
                          <AlertTriangle className="w-4 h-4 text-yellow-600" />
                          <AlertTitle className="text-yellow-600">Warnings</AlertTitle>
                          <AlertDescription>
                            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                              {validationResult.warnings.map((warning, idx) => (
                                <li key={idx} className="text-muted-foreground" data-testid={`warning-${idx}`}>{warning}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  )}

                  {showWarningConfirm && validationResult && validationResult.warnings.length > 0 && (
                    <Alert className="border-yellow-600 bg-yellow-600/10" data-testid="alert-confirm-warnings">
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      <AlertTitle className="text-yellow-600">Confirm Submission</AlertTitle>
                      <AlertDescription className="text-sm text-muted-foreground mt-1">
                        This proposal has warnings. Are you sure you want to proceed?
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="pattern-title">Title (optional)</Label>
                    <Input
                      id="pattern-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Auto-generated from pattern"
                      data-testid="input-pattern-title"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pattern-description">Additional Description (optional)</Label>
                    <Textarea
                      id="pattern-description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Auto-generated from pattern"
                      rows={3}
                      data-testid="input-pattern-description"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1" data-testid="button-cancel-pattern">
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      disabled={createProposalMutation.isPending || !validationResult?.valid} 
                      data-testid="button-submit-pattern-proposal"
                    >
                      {createProposalMutation.isPending ? "Creating..." : showWarningConfirm ? "Confirm & Create" : "Create Proposal"}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Your Voting Power
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display tabular-nums text-foreground" data-testid="text-voting-power">
              {votingPower?.weight.toFixed(1) || user?.soulScore?.toFixed(1) || "29.0"}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Based on soul alignment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Proposals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display tabular-nums text-foreground">
              {activeProposals.length}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Open for voting
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Proposals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display tabular-nums text-foreground">
              {proposals?.length || 0}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              All time
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display mb-4">Active Proposals</h2>
          {activeProposals.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground">No active proposals</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Create a proposal to start the discussion
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {activeProposals.map((proposal) => (
                <Card key={proposal.id} className="hover-elevate" data-testid={`proposal-${proposal.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="font-display mb-2">{proposal.title}</CardTitle>
                        <div className="flex items-center gap-2 flex-wrap">
                          {getStatusBadge(proposal)}
                          <Badge variant="outline" className="capitalize">
                            {proposal.proposalType.replace('_', ' ')}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Ends {new Date(proposal.votingEndsAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{proposal.description}</p>
                    
                    {proposal.targetValue && (
                      <div className="p-3 rounded-md bg-muted/30">
                        <p className="text-sm font-medium text-foreground">
                          Target Value: <span className="text-primary font-bold">{proposal.targetValue}</span>
                        </p>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button 
                        className="flex-1 gap-2" 
                        onClick={() => voteMutation.mutate({ proposalId: proposal.id, support: true })}
                        disabled={voteMutation.isPending}
                        data-testid={`button-vote-yes-${proposal.id}`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        Support
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 gap-2"
                        onClick={() => voteMutation.mutate({ proposalId: proposal.id, support: false })}
                        disabled={voteMutation.isPending}
                        data-testid={`button-vote-no-${proposal.id}`}
                      >
                        <ThumbsDown className="w-4 h-4" />
                        Oppose
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {pastProposals.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold font-display mb-4">Past Proposals</h2>
            <div className="grid gap-4">
              {pastProposals.slice(0, 5).map((proposal) => (
                <Card key={proposal.id} className="opacity-75" data-testid={`past-proposal-${proposal.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="font-display text-base">{proposal.title}</CardTitle>
                        <div className="flex items-center gap-2 flex-wrap mt-2">
                          {getStatusBadge(proposal)}
                          <Badge variant="outline" className="capitalize">
                            {proposal.proposalType.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{proposal.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
