import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Shield, CheckCircle2, XCircle, Info, Copy, Eye } from "lucide-react";
import { format } from "date-fns";

interface ProofCriteria {
  threshold: {
    name: string;
    description: string;
    criteriaSchema: any;
    example: { minScore: number };
  };
  range: {
    name: string;
    description: string;
    criteriaSchema: any;
    example: { minScore: number; maxScore: number };
  };
  equality: {
    name: string;
    description: string;
    criteriaSchema: any;
    example: { targetScore: number };
  };
}

interface GenerateProofResult {
  commitment: string;
  nonce: string;
  valid: boolean;
  message: string;
  soulScore: number;
}

interface VerifyProofResult {
  valid: boolean;
  message: string;
}

interface ZKProof {
  id: string;
  userId: string;
  proofType: string;
  commitment: string;
  criteria: any;
  verified: boolean;
  createdAt: string;
}

export default function ZKSimulation() {
  const { toast } = useToast();
  const [activeProofType, setActiveProofType] = useState<"threshold" | "range" | "equality">("threshold");
  
  // Proof generation state
  const [thresholdMin, setThresholdMin] = useState("50");
  const [rangeMin, setRangeMin] = useState("40");
  const [rangeMax, setRangeMax] = useState("60");
  const [equalityTarget, setEqualityTarget] = useState("50");
  const [generatedProof, setGeneratedProof] = useState<GenerateProofResult | null>(null);
  
  // Verification state
  const [verifyCommitment, setVerifyCommitment] = useState("");
  const [verifyNonce, setVerifyNonce] = useState("");
  const [verifyScore, setVerifyScore] = useState("");
  const [verifyProofType, setVerifyProofType] = useState<"threshold" | "range" | "equality">("threshold");
  const [verifyThresholdMin, setVerifyThresholdMin] = useState("");
  const [verifyRangeMin, setVerifyRangeMin] = useState("");
  const [verifyRangeMax, setVerifyRangeMax] = useState("");
  const [verifyEqualityTarget, setVerifyEqualityTarget] = useState("");
  const [verificationResult, setVerificationResult] = useState<VerifyProofResult | null>(null);

  // Fetch supported proof types
  const { data: proofCriteria } = useQuery<ProofCriteria>({
    queryKey: ['/api/zk/criteria'],
  });

  // Fetch user's proof history
  const { data: proofHistory, isLoading: historyLoading } = useQuery<ZKProof[]>({
    queryKey: ['/api/zk/proofs'],
  });

  // Generate proof mutation
  const generateProofMutation = useMutation({
    mutationFn: async (data: { proofType: string; criteria: any }) => {
      const res = await apiRequest('POST', '/api/zk/generate-proof', data);
      return await res.json() as GenerateProofResult;
    },
    onSuccess: (data) => {
      setGeneratedProof(data);
      queryClient.invalidateQueries({ queryKey: ['/api/zk/proofs'] });
      toast({
        title: "Proof Generated",
        description: data.message,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate proof",
        variant: "destructive",
      });
    },
  });

  // Verify proof mutation
  const verifyProofMutation = useMutation({
    mutationFn: async (data: {
      commitment: string;
      criteria: any;
      revealedScore: number;
      nonce: string;
      proofType: string;
    }) => {
      const res = await apiRequest('POST', '/api/zk/verify-proof', data);
      return await res.json() as VerifyProofResult;
    },
    onSuccess: (data) => {
      setVerificationResult(data);
      toast({
        title: data.valid ? "Proof Verified" : "Verification Failed",
        description: data.message,
        variant: data.valid ? "default" : "destructive",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to verify proof",
        variant: "destructive",
      });
    },
  });

  const handleGenerateProof = () => {
    let criteria: any;
    
    switch (activeProofType) {
      case "threshold":
        criteria = { minScore: Number(thresholdMin) };
        break;
      case "range":
        criteria = { minScore: Number(rangeMin), maxScore: Number(rangeMax) };
        break;
      case "equality":
        criteria = { targetScore: Number(equalityTarget) };
        break;
    }
    
    generateProofMutation.mutate({
      proofType: activeProofType,
      criteria,
    });
  };

  const handleVerifyProof = () => {
    let criteria: any;
    
    switch (verifyProofType) {
      case "threshold":
        criteria = { minScore: Number(verifyThresholdMin) };
        break;
      case "range":
        criteria = { minScore: Number(verifyRangeMin), maxScore: Number(verifyRangeMax) };
        break;
      case "equality":
        criteria = { targetScore: Number(verifyEqualityTarget) };
        break;
    }
    
    verifyProofMutation.mutate({
      commitment: verifyCommitment,
      criteria,
      revealedScore: Number(verifyScore),
      nonce: verifyNonce,
      proofType: verifyProofType,
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  const useGeneratedProof = () => {
    if (generatedProof) {
      setVerifyCommitment(generatedProof.commitment);
      setVerifyNonce(generatedProof.nonce);
      setVerifyScore(generatedProof.soulScore.toString());
      setVerifyProofType(activeProofType);
      
      switch (activeProofType) {
        case "threshold":
          setVerifyThresholdMin(thresholdMin);
          break;
        case "range":
          setVerifyRangeMin(rangeMin);
          setVerifyRangeMax(rangeMax);
          break;
        case "equality":
          setVerifyEqualityTarget(equalityTarget);
          break;
      }
      
      toast({
        title: "Proof Loaded",
        description: "Generated proof loaded into verification form",
      });
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
            <Shield className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-4xl font-display font-bold text-foreground">Zero-Knowledge Proof Simulation</h1>
            <p className="text-muted-foreground">Prove your soul score meets criteria without revealing the exact value</p>
          </div>
        </div>
      </div>

      {/* Educational Section */}
      <Card className="mb-8 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            What are Zero-Knowledge Proofs?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground">
            Zero-knowledge proofs allow you to prove that a statement is true without revealing any information 
            beyond the validity of the statement itself. In MetaTron, this enables privacy-preserving soul score verification.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-semibold mb-2">How it Works</h4>
              <p className="text-sm text-muted-foreground">
                Your soul score is hashed with a random nonce to create a commitment. You can prove the score meets 
                criteria without revealing the exact value.
              </p>
            </div>
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-semibold mb-2">Use Cases</h4>
              <p className="text-sm text-muted-foreground">
                Prove eligibility for governance rights, access to exclusive features, or participation in 
                restricted redistributions while maintaining privacy.
              </p>
            </div>
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-semibold mb-2">Simulation</h4>
              <p className="text-sm text-muted-foreground">
                This is a simplified simulation using SHA-256 commitments. Real-world implementations use 
                advanced cryptographic techniques like zk-SNARKs.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Proof Generation Section */}
        <Card>
          <CardHeader>
            <CardTitle>Generate Proof</CardTitle>
            <CardDescription>Create a zero-knowledge proof for your soul score</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeProofType} onValueChange={(value) => setActiveProofType(value as any)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="threshold" data-testid="tab-threshold">Threshold</TabsTrigger>
                <TabsTrigger value="range" data-testid="tab-range">Range</TabsTrigger>
                <TabsTrigger value="equality" data-testid="tab-equality">Equality</TabsTrigger>
              </TabsList>
              
              <TabsContent value="threshold" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="threshold-min">Minimum Score</Label>
                  <Input
                    id="threshold-min"
                    type="number"
                    value={thresholdMin}
                    onChange={(e) => setThresholdMin(e.target.value)}
                    placeholder="50"
                    min="0"
                    max="100"
                    data-testid="input-threshold-min"
                  />
                  <p className="text-xs text-muted-foreground">
                    Prove your soul score is at least this value
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="range" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="range-min">Min Score</Label>
                    <Input
                      id="range-min"
                      type="number"
                      value={rangeMin}
                      onChange={(e) => setRangeMin(e.target.value)}
                      placeholder="40"
                      min="0"
                      max="100"
                      data-testid="input-range-min"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="range-max">Max Score</Label>
                    <Input
                      id="range-max"
                      type="number"
                      value={rangeMax}
                      onChange={(e) => setRangeMax(e.target.value)}
                      placeholder="60"
                      min="0"
                      max="100"
                      data-testid="input-range-max"
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Prove your soul score falls within this range
                </p>
              </TabsContent>
              
              <TabsContent value="equality" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="equality-target">Target Score</Label>
                  <Input
                    id="equality-target"
                    type="number"
                    value={equalityTarget}
                    onChange={(e) => setEqualityTarget(e.target.value)}
                    placeholder="50"
                    min="0"
                    max="100"
                    data-testid="input-equality-target"
                  />
                  <p className="text-xs text-muted-foreground">
                    Prove your soul score equals this exact value (less private)
                  </p>
                </div>
              </TabsContent>
            </Tabs>
            
            <Button
              onClick={handleGenerateProof}
              className="w-full mt-6"
              disabled={generateProofMutation.isPending}
              data-testid="button-generate-proof"
            >
              {generateProofMutation.isPending ? "Generating..." : "Generate Proof"}
            </Button>
            
            {generatedProof && (
              <div className="mt-6 space-y-4">
                <Separator />
                <Alert className={generatedProof.valid ? "border-green-500/50" : "border-red-500/50"}>
                  {generatedProof.valid ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <AlertTitle>Proof Generated</AlertTitle>
                  <AlertDescription data-testid="text-proof-message">
                    {generatedProof.message}
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">Your Soul Score</Label>
                      <Badge variant="outline" data-testid="badge-soul-score">
                        {generatedProof.soulScore.toFixed(1)}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center justify-between mb-1">
                      <Label className="text-xs text-muted-foreground">Commitment Hash</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(generatedProof.commitment, "Commitment")}
                        data-testid="button-copy-commitment"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="font-mono text-xs bg-muted p-2 rounded break-all" data-testid="text-commitment">
                      {generatedProof.commitment}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center justify-between mb-1">
                      <Label className="text-xs text-muted-foreground">Nonce</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(generatedProof.nonce, "Nonce")}
                        data-testid="button-copy-nonce"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="font-mono text-xs bg-muted p-2 rounded break-all" data-testid="text-nonce">
                      {generatedProof.nonce}
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={useGeneratedProof}
                    data-testid="button-use-proof"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Use in Verification
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Verification Section */}
        <Card>
          <CardHeader>
            <CardTitle>Verify Proof</CardTitle>
            <CardDescription>Validate a zero-knowledge proof</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="verify-commitment">Commitment Hash</Label>
              <Input
                id="verify-commitment"
                value={verifyCommitment}
                onChange={(e) => setVerifyCommitment(e.target.value)}
                placeholder="Paste commitment hash"
                className="font-mono text-xs"
                data-testid="input-verify-commitment"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="verify-nonce">Nonce</Label>
              <Input
                id="verify-nonce"
                value={verifyNonce}
                onChange={(e) => setVerifyNonce(e.target.value)}
                placeholder="Paste nonce"
                className="font-mono text-xs"
                data-testid="input-verify-nonce"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="verify-score">Revealed Score</Label>
              <Input
                id="verify-score"
                type="number"
                value={verifyScore}
                onChange={(e) => setVerifyScore(e.target.value)}
                placeholder="Enter soul score to verify"
                data-testid="input-verify-score"
              />
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Label>Proof Type</Label>
              <Tabs value={verifyProofType} onValueChange={(value) => setVerifyProofType(value as any)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="threshold" data-testid="tab-verify-threshold">Threshold</TabsTrigger>
                  <TabsTrigger value="range" data-testid="tab-verify-range">Range</TabsTrigger>
                  <TabsTrigger value="equality" data-testid="tab-verify-equality">Equality</TabsTrigger>
                </TabsList>
                
                <TabsContent value="threshold" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="verify-threshold-min">Minimum Score</Label>
                    <Input
                      id="verify-threshold-min"
                      type="number"
                      value={verifyThresholdMin}
                      onChange={(e) => setVerifyThresholdMin(e.target.value)}
                      placeholder="50"
                      data-testid="input-verify-threshold-min"
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="range" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="verify-range-min">Min</Label>
                      <Input
                        id="verify-range-min"
                        type="number"
                        value={verifyRangeMin}
                        onChange={(e) => setVerifyRangeMin(e.target.value)}
                        placeholder="40"
                        data-testid="input-verify-range-min"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="verify-range-max">Max</Label>
                      <Input
                        id="verify-range-max"
                        type="number"
                        value={verifyRangeMax}
                        onChange={(e) => setVerifyRangeMax(e.target.value)}
                        placeholder="60"
                        data-testid="input-verify-range-max"
                      />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="equality" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="verify-equality-target">Target Score</Label>
                    <Input
                      id="verify-equality-target"
                      type="number"
                      value={verifyEqualityTarget}
                      onChange={(e) => setVerifyEqualityTarget(e.target.value)}
                      placeholder="50"
                      data-testid="input-verify-equality-target"
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
            
            <Button
              onClick={handleVerifyProof}
              className="w-full"
              disabled={verifyProofMutation.isPending || !verifyCommitment || !verifyNonce || !verifyScore}
              data-testid="button-verify-proof"
            >
              {verifyProofMutation.isPending ? "Verifying..." : "Verify Proof"}
            </Button>
            
            {verificationResult && (
              <div className="mt-6">
                <Separator className="mb-4" />
                <Alert className={verificationResult.valid ? "border-green-500/50" : "border-red-500/50"}>
                  {verificationResult.valid ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <AlertTitle>
                    {verificationResult.valid ? "Proof Verified ✓" : "Verification Failed ✗"}
                  </AlertTitle>
                  <AlertDescription data-testid="text-verification-message">
                    {verificationResult.message}
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Proof History */}
      <Card>
        <CardHeader>
          <CardTitle>Your Proof History</CardTitle>
          <CardDescription>View all your generated zero-knowledge proofs</CardDescription>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading proof history...</div>
          ) : !proofHistory || proofHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No proofs generated yet. Create your first proof above!
            </div>
          ) : (
            <div className="space-y-3">
              {proofHistory.map((proof) => (
                <div
                  key={proof.id}
                  className="p-4 rounded-md border bg-card hover-elevate"
                  data-testid={`proof-history-${proof.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" data-testid={`badge-proof-type-${proof.id}`}>
                        {proof.proofType}
                      </Badge>
                      {proof.verified && (
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(proof.createdAt), "MMM d, yyyy HH:mm")}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">Criteria</Label>
                      <div className="text-sm font-medium">
                        {proof.proofType === 'threshold' && `Min: ${proof.criteria.minScore}`}
                        {proof.proofType === 'range' && `Range: ${proof.criteria.minScore} - ${proof.criteria.maxScore}`}
                        {proof.proofType === 'equality' && `Target: ${proof.criteria.targetScore}`}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-muted-foreground">Commitment</Label>
                      <div className="font-mono text-xs bg-muted p-2 rounded break-all mt-1">
                        {proof.commitment}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
