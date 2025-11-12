import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Download, Copy, Check, Database, Package2, Sparkles, Hash } from "lucide-react";
import { format } from "date-fns";

interface IPFSArtifact {
  id: string;
  entityType: string;
  entityId: string;
  metadata: string;
  cid: string | null;
  pinned: boolean;
  pinnedAt: Date | null;
  createdAt: Date;
}

export default function IPFSMetadata() {
  const { toast } = useToast();
  const [prepareEntityType, setPrepareEntityType] = useState<string>("contribution");
  const [prepareEntityId, setPrepareEntityId] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
  const [copiedCID, setCopiedCID] = useState<string | null>(null);

  const { data: artifacts = [], isLoading } = useQuery<IPFSArtifact[]>({
    queryKey: ["/api/ipfs/artifacts"],
  });

  const { data: contributions = [] } = useQuery<any[]>({
    queryKey: ["/api/contributions"],
  });

  const prepareMutation = useMutation({
    mutationFn: async (data: { entityType: string; entityId: string }) => {
      const response = await apiRequest("POST", "/api/ipfs/prepare", data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Artifact Prepared",
        description: data.message || "IPFS artifact prepared successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ipfs/artifacts"] });
      setPrepareEntityId("");
    },
    onError: (error: any) => {
      toast({
        title: "Preparation Failed",
        description: error.message || "Failed to prepare IPFS artifact",
        variant: "destructive",
      });
    },
  });

  const handlePrepare = () => {
    if (!prepareEntityId.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter an entity ID",
        variant: "destructive",
      });
      return;
    }

    prepareMutation.mutate({
      entityType: prepareEntityType,
      entityId: prepareEntityId.trim(),
    });
  };

  const handleDownload = async (artifactId: string, cid: string | null) => {
    try {
      const response = await fetch(`/api/ipfs/artifacts/${artifactId}/download`);
      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ipfs-${cid || artifactId}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download Started",
        description: "Metadata file is being downloaded",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download artifact metadata",
        variant: "destructive",
      });
    }
  };

  const handleCopyCID = (cid: string) => {
    navigator.clipboard.writeText(cid);
    setCopiedCID(cid);
    setTimeout(() => setCopiedCID(null), 2000);
    toast({
      title: "CID Copied",
      description: "CID has been copied to clipboard",
    });
  };

  const filteredArtifacts = artifacts.filter((artifact) => {
    if (filterType === "all") return true;
    return artifact.entityType === filterType;
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
          <Database className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-page-title">
            IPFS Metadata
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-description">
            Prepare and manage IPFS metadata artifacts for contributions and rituals
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="card-prepare-artifact">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package2 className="w-5 h-5" />
              Prepare New Artifact
            </CardTitle>
            <CardDescription>
              Generate IPFS metadata and CID for contributions or rituals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="entity-type">Entity Type</Label>
              <Select
                value={prepareEntityType}
                onValueChange={setPrepareEntityType}
              >
                <SelectTrigger id="entity-type" data-testid="select-entity-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contribution" data-testid="option-contribution">Contribution</SelectItem>
                  <SelectItem value="ritual" data-testid="option-ritual">Ritual (Sample)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {prepareEntityType === "contribution" && contributions.length > 0 && (
              <div className="space-y-2">
                <Label>Recent Contributions</Label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {contributions.slice(0, 5).map((contrib: any) => (
                    <div
                      key={contrib.id}
                      className="p-2 rounded-md border border-border hover-elevate cursor-pointer"
                      onClick={() => setPrepareEntityId(contrib.id)}
                      data-testid={`contribution-item-${contrib.id}`}
                    >
                      <div className="text-sm font-medium">{contrib.type}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        ID: {contrib.id}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="entity-id">Entity ID</Label>
              <Input
                id="entity-id"
                value={prepareEntityId}
                onChange={(e) => setPrepareEntityId(e.target.value)}
                placeholder={prepareEntityType === "contribution" ? "Enter contribution ID" : "Enter ritual ID"}
                data-testid="input-entity-id"
              />
            </div>

            <Button
              onClick={handlePrepare}
              disabled={prepareMutation.isPending}
              className="w-full"
              data-testid="button-prepare"
            >
              {prepareMutation.isPending ? "Preparing..." : "Prepare Artifact"}
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-stats">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Statistics
            </CardTitle>
            <CardDescription>Overview of IPFS metadata artifacts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Artifacts</p>
                <p className="text-2xl font-bold" data-testid="text-total-artifacts">
                  {artifacts.length}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Contributions</p>
                <p className="text-2xl font-bold" data-testid="text-contribution-count">
                  {artifacts.filter((a) => a.entityType === "contribution").length}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Rituals</p>
                <p className="text-2xl font-bold" data-testid="text-ritual-count">
                  {artifacts.filter((a) => a.entityType === "ritual").length}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Pinned</p>
                <p className="text-2xl font-bold" data-testid="text-pinned-count">
                  {artifacts.filter((a) => a.pinned).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-artifacts-list">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Artifacts</CardTitle>
              <CardDescription>All prepared IPFS metadata artifacts</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="filter-type" className="sr-only">
                Filter by type
              </Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger id="filter-type" className="w-40" data-testid="select-filter">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" data-testid="filter-all">All Types</SelectItem>
                  <SelectItem value="contribution" data-testid="filter-contribution">Contributions</SelectItem>
                  <SelectItem value="ritual" data-testid="filter-ritual">Rituals</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-loading">
              Loading artifacts...
            </div>
          ) : filteredArtifacts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-no-artifacts">
              No artifacts found. Prepare your first artifact above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Artifact ID</TableHead>
                    <TableHead>IPFS CID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredArtifacts.map((artifact) => (
                    <TableRow key={artifact.id} data-testid={`artifact-row-${artifact.id}`}>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-type-${artifact.id}`}>
                          {artifact.entityType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono">
                        <div className="flex items-center gap-2">
                          <Hash className="w-4 h-4 text-primary" />
                          <span className="font-bold text-lg" data-testid={`artifact-id-${artifact.id}`}>
                            {(() => {
                              try {
                                const metadata = JSON.parse(artifact.metadata);
                                return metadata.artifactId || `IPFS-${artifact.id.slice(0, 8).toUpperCase()}`;
                              } catch {
                                return `IPFS-${artifact.id.slice(0, 8).toUpperCase()}`;
                              }
                            })()}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              try {
                                const metadata = JSON.parse(artifact.metadata);
                                navigator.clipboard.writeText(metadata.artifactId || artifact.id);
                              } catch {
                                navigator.clipboard.writeText(artifact.id);
                              }
                              toast({ title: "ID Copied!", description: "Artifact ID copied to clipboard" });
                            }}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        {artifact.cid ? (
                          <div className="flex items-center gap-2">
                            <code className="text-xs" data-testid={`text-cid-${artifact.id}`}>
                              {artifact.cid.substring(0, 12)}...
                            </code>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleCopyCID(artifact.cid!)}
                              data-testid={`button-copy-cid-${artifact.id}`}
                            >
                              {copiedCID === artifact.cid ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-xs">No CID</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={artifact.pinned ? "default" : "secondary"}
                          data-testid={`badge-status-${artifact.id}`}
                        >
                          {artifact.pinned ? "Pinned" : "Prepared"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground" data-testid={`text-created-${artifact.id}`}>
                        {format(new Date(artifact.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownload(artifact.id, artifact.cid)}
                          data-testid={`button-download-${artifact.id}`}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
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
