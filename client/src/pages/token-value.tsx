import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, TrendingUp, Hash, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function TokenValue() {
  const { toast } = useToast();
  
  const { data: metrics } = useQuery({
    queryKey: ["/api/metrics/token-value"],
  });
  
  const { data: artifacts } = useQuery({
    queryKey: ["/api/ipfs/artifacts"],
  });
  
  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `ID ${text} copied to clipboard`,
    });
  };
  
  // Parse artifact metadata to get tier and artifactId
  const parseArtifact = (artifact: any) => {
    if (!artifact) return { tier: "standard", artifactId: null };
    try {
      const metadata = JSON.parse(artifact.metadata);
      return {
        tier: metadata.tier || "standard",
        artifactId: metadata.artifactId || null,
      };
    } catch {
      return { tier: "standard", artifactId: null };
    }
  };
  
  const premiumArtifacts = artifacts?.filter((a: any) => {
    const { tier } = parseArtifact(a);
    return tier === "premium";
  });
  
  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Token Value Generation</h1>
        <p className="text-muted-foreground">Maximum value artifacts with enhanced rewards</p>
      </div>
      
      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Value Generated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-total-value">
              {metrics?.totalValue?.toFixed(2) || "0.00"} MTN
            </div>
            <p className="text-xs text-muted-foreground">All-time earnings</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active Multiplier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {metrics?.currentMultiplier?.toFixed(2) || "2.00"}x
            </div>
            <p className="text-xs text-muted-foreground">Current bonus rate</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Premium Artifacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {premiumArtifacts?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Highest tier</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Latest Artifact ID</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xs break-all" data-testid="text-latest-artifact-id">
              {artifacts?.[0] ? (parseArtifact(artifacts[0]).artifactId || artifacts[0].cid?.slice(0, 12) + "..." || "No ID") : "No artifacts yet"}
            </div>
            {artifacts?.[0] && (
              <Button 
                size="sm" 
                variant="outline" 
                className="mt-2 w-full"
                onClick={() => copyToClipboard(parseArtifact(artifacts[0]).artifactId || artifacts[0].cid)}
                data-testid="button-copy-id"
              >
                Copy ID
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Premium Artifacts List */}
      <Card>
        <CardHeader>
          <CardTitle>Premium Artifact IDs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {artifacts?.slice(0, 10).map((artifact: any) => {
              const { tier, artifactId } = parseArtifact(artifact);
              return (
                <div key={artifact.id} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-3">
                    <Hash className="w-4 h-4 text-primary" />
                    <div>
                      <p className="font-mono text-sm font-bold" data-testid={`text-artifact-${artifact.id}`}>
                        {artifactId || artifact.cid?.slice(0, 12) + "..."}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {artifact.entityType} • {new Date(artifact.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={tier === "premium" ? "default" : "secondary"}>
                      {tier}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(artifactId || artifact.cid)}
                    >
                      <Hash className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
            {(!artifacts || artifacts.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                No artifacts created yet. Make contributions to generate artifacts.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Bonus Multiplier Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Token Bonus Multipliers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2">
            <div className="flex justify-between p-2 bg-muted rounded">
              <span>Volunteering</span>
              <Badge className="bg-gradient-to-r from-purple-500 to-pink-500">2.0x</Badge>
            </div>
            <div className="flex justify-between p-2 bg-muted rounded">
              <span>Creativity</span>
              <Badge className="bg-gradient-to-r from-blue-500 to-purple-500">1.75x</Badge>
            </div>
            <div className="flex justify-between p-2 bg-muted rounded">
              <span>Meditation</span>
              <Badge className="bg-gradient-to-r from-green-500 to-blue-500">1.5x</Badge>
            </div>
            <div className="flex justify-between p-2 bg-muted rounded">
              <span>Kindness</span>
              <Badge className="bg-gradient-to-r from-pink-500 to-red-500">1.5x</Badge>
            </div>
            <div className="flex justify-between p-2 bg-muted rounded">
              <span>Learning</span>
              <Badge className="bg-gradient-to-r from-orange-500 to-yellow-500">1.25x</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}