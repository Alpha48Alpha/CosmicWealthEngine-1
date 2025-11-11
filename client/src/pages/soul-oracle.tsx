import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SoulScoreMeter } from "@/components/soul-score-meter";
import { Sparkles, Plus, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

const contributionTypes = [
  { value: "meditation", label: "Meditation Session", baseValue: 0.15 },
  { value: "service", label: "Community Service", baseValue: 0.25 },
  { value: "ritual", label: "Sacred Ritual", baseValue: 0.20 },
  { value: "creation", label: "Creative Expression", baseValue: 0.18 },
  { value: "healing", label: "Healing Practice", baseValue: 0.22 },
];

export default function SoulOracle() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  const { data: contributions } = useQuery<any[]>({
    queryKey: ["/api/contributions"],
  });

  const contributeMutation = useMutation({
    mutationFn: async (data: { type: string; description: string; symbolicValue: number }) => {
      return apiRequest("POST", "/api/contributions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/contributions"] });
      toast({
        title: "Contribution Recorded",
        description: "Your soul alignment has been updated",
      });
      setType("");
      setDescription("");
      setDuration("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record contribution",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedType = contributionTypes.find(t => t.value === type);
    if (!selectedType || !description) return;

    const durationMultiplier = duration ? Math.min(parseFloat(duration) / 30, 2) : 1;
    const symbolicValue = selectedType.baseValue * durationMultiplier;

    contributeMutation.mutate({
      type,
      description,
      symbolicValue,
    });
  };

  const calculatePreviewScore = () => {
    if (!user || !type) return user?.soulScore || 29;
    const selectedType = contributionTypes.find(t => t.value === type);
    if (!selectedType) return user.soulScore;
    
    const durationMultiplier = duration ? Math.min(parseFloat(duration) / 30, 2) : 1;
    const symbolicValue = selectedType.baseValue * durationMultiplier;
    const newContribution = (user.spiritualContribution || 0) + symbolicValue;
    return Math.min(69, 40 * Math.min(1, newContribution) + 29);
  };

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-4xl font-bold font-display text-foreground mb-2">
          Soul Alignment Oracle
        </h1>
        <p className="text-muted-foreground">
          Record your spiritual contributions and watch your soul score evolve
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Current Alignment</CardTitle>
              <CardDescription>
                Your soul resonance measured by M(x) = 40x + 29
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center py-8">
              <SoulScoreMeter score={user?.soulScore || 29} size="lg" showFormula={true} />
            </CardContent>
          </Card>

          {type && (
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="text-base font-display flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  Preview After Contribution
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <SoulScoreMeter score={calculatePreviewScore()} size="md" />
              </CardContent>
            </Card>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Record Contribution
            </CardTitle>
            <CardDescription>
              Share your spiritual practices to increase alignment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Contribution Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="type" data-testid="select-contribution-type">
                    <SelectValue placeholder="Select a type" />
                  </SelectTrigger>
                  <SelectContent>
                    {contributionTypes.map((ct) => (
                      <SelectItem key={ct.value} value={ct.value}>
                        {ct.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your spiritual practice..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  data-testid="input-description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes, optional)</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  min="1"
                  data-testid="input-duration"
                />
                <p className="text-xs text-muted-foreground">
                  Longer practices increase your contribution value
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={!type || !description || contributeMutation.isPending}
                data-testid="button-submit-contribution"
              >
                {contributeMutation.isPending ? "Recording..." : "Record Contribution"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display">Contribution History</CardTitle>
          <CardDescription>Your spiritual journey timeline</CardDescription>
        </CardHeader>
        <CardContent>
          {!contributions || contributions.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">No contributions yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Start recording your spiritual practices above
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {contributions.map((contribution) => (
                <div 
                  key={contribution.id} 
                  className="flex items-start justify-between p-4 rounded-md border border-border hover-elevate"
                  data-testid={`contribution-${contribution.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-foreground capitalize">
                        {contribution.type.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(contribution.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{contribution.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold font-display text-primary">
                      +{(contribution.symbolicValue * 40).toFixed(1)}
                    </p>
                    <p className="text-xs text-muted-foreground">points</p>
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
