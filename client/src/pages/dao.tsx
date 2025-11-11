import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, ThumbsUp, ThumbsDown, Plus, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { User, DAOProposal } from "@shared/schema";

const proposalTypes = [
  { value: "weight_adjustment", label: "Redistribution Weight Adjustment" },
  { value: "cycle_duration", label: "Cycle Duration Change" },
  { value: "threshold_change", label: "Soul Score Threshold" },
  { value: "symbolic_trigger", label: "Symbolic Trigger Event" },
];

export default function DAO() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [proposalType, setProposalType] = useState("");
  const [targetValue, setTargetValue] = useState("");

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  const { data: proposals } = useQuery<DAOProposal[]>({
    queryKey: ["/api/dao/proposals"],
  });

  const { data: votingPower } = useQuery<{ weight: number; percentage: number }>({
    queryKey: ["/api/dao/voting-power"],
  });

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
      setIsCreateOpen(false);
      setTitle("");
      setDescription("");
      setProposalType("");
      setTargetValue("");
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

  const handleCreateProposal = (e: React.FormEvent) => {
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
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-proposal">
              <Plus className="w-4 h-4" />
              New Proposal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="font-display">Create Proposal</DialogTitle>
              <DialogDescription>
                Submit a proposal for DAO consideration
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateProposal} className="space-y-4">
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
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={createProposalMutation.isPending} data-testid="button-submit-proposal">
                  {createProposalMutation.isPending ? "Creating..." : "Create Proposal"}
                </Button>
              </div>
            </form>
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
