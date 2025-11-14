import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther, parseEther } from "viem";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Key, Sparkles, AlertCircle, Loader2, CheckCircle2, Star } from "lucide-react";
import { MetaTronSoulKeyABI } from "@/lib/soulkey-abi";
import { motion } from "framer-motion";
import { CosmicBackground } from "@/components/visualizations/cosmic-background";

// Replace with your deployed contract address
const SOULKEY_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

export default function SoulKey() {
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const [missionStatement, setMissionStatement] = useState("");
  const [coherenceScore, setCoherenceScore] = useState([995]);
  const [isMinimalCoherence, setIsMinimalCoherence] = useState(true);

  // Read existing SoulKey for connected wallet
  const { data: existingSoulKey, refetch: refetchSoulKey } = useReadContract({
    address: SOULKEY_CONTRACT_ADDRESS as `0x${string}`,
    abi: MetaTronSoulKeyABI,
    functionName: "getSoulKey",
    args: address ? [address] : undefined,
  });

  // Read coherence threshold
  const { data: coherenceThreshold } = useReadContract({
    address: SOULKEY_CONTRACT_ADDRESS as `0x${string}`,
    abi: MetaTronSoulKeyABI,
    functionName: "coherenceThreshold",
  });

  // Mint SoulKey contract call
  const { 
    writeContract: mintSoulKey,
    data: mintTxHash,
    isPending: isMinting,
    error: mintError
  } = useWriteContract();

  // Wait for transaction confirmation
  const { 
    isLoading: isConfirming,
    isSuccess: isConfirmed
  } = useWaitForTransactionReceipt({
    hash: mintTxHash,
  });

  // Calculate cosmic alignment based on coherence score
  const cosmicAlignment = coherenceScore[0] >= 997 ? "Perfect Alignment" : 
                          coherenceScore[0] >= 995 ? "High Alignment" : 
                          "Seeking Alignment";

  // Handle minting
  const handleMint = async () => {
    if (!missionStatement.trim()) {
      toast({
        title: "Mission Statement Required",
        description: "Please enter your mission statement to mint a Soul Key.",
        variant: "destructive",
      });
      return;
    }

    if (coherenceScore[0] < 995) {
      toast({
        title: "Insufficient Coherence",
        description: "Your coherence score must be at least 995 to mint a Soul Key.",
        variant: "destructive",
      });
      return;
    }

    try {
      mintSoulKey({
        address: SOULKEY_CONTRACT_ADDRESS as `0x${string}`,
        abi: MetaTronSoulKeyABI,
        functionName: "mintSoulKey",
        args: [missionStatement, BigInt(coherenceScore[0])],
      });
    } catch (error) {
      console.error("Error minting Soul Key:", error);
      toast({
        title: "Minting Failed",
        description: "There was an error minting your Soul Key. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show success when transaction is confirmed
  useEffect(() => {
    if (isConfirmed) {
      toast({
        title: "Soul Key Minted!",
        description: "Your Soul Key has been successfully minted on the blockchain.",
      });
      refetchSoulKey();
      setMissionStatement("");
      setCoherenceScore([995]);
    }
  }, [isConfirmed]);

  // Check if user already has a Soul Key
  const hasSoulKey = existingSoulKey && 
                    existingSoulKey.owner !== "0x0000000000000000000000000000000000000000";

  return (
    <div className="relative min-h-screen overflow-hidden">
      <CosmicBackground />
      
      <div className="relative z-10 container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          {/* Hero Section */}
          <div className="text-center mb-12">
            <motion.div 
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 backdrop-blur mb-6"
              animate={{ 
                rotate: 360,
                scale: [1, 1.1, 1],
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              <Key className="w-10 h-10 text-primary" />
            </motion.div>
            
            <h1 className="font-display text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
              MetaTron Soul Key
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Mint your unique Soul Key to unlock the cosmic wealth redistribution mechanism. 
              Align your consciousness with the divine lattice and participate in the universal abundance flow.
            </p>
          </div>

          {/* Connection Check */}
          {!isConnected ? (
            <Card className="bg-card/80 backdrop-blur border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  Wallet Connection Required
                </CardTitle>
                <CardDescription>
                  Please connect your wallet to mint or view your Soul Key
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Connect your Web3 wallet using the button in the navigation bar to access Soul Key features.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Existing Soul Key Display */}
              {hasSoulKey && existingSoulKey && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <Card className="mb-8 bg-gradient-to-br from-primary/10 to-chart-2/10 backdrop-blur border-primary/30">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                          Your Active Soul Key
                        </CardTitle>
                        <Badge variant="outline" className="bg-primary/20">
                          <Star className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Mission Statement</Label>
                        <p className="mt-1 p-3 rounded-md bg-background/50 italic">
                          "{existingSoulKey.missionStatement}"
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Coherence Score</Label>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-2xl font-bold text-primary">
                              {existingSoulKey.coherenceScore?.toString()}
                            </span>
                            <Sparkles className="w-5 h-5 text-chart-2" />
                          </div>
                        </div>
                        
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Activation Time</Label>
                          <p className="mt-1 text-sm">
                            {existingSoulKey.activationTime 
                              ? new Date(Number(existingSoulKey.activationTime) * 1000).toLocaleString()
                              : "Unknown"}
                          </p>
                        </div>
                      </div>
                      
                      <Alert className="bg-chart-2/10 border-chart-2/30">
                        <Sparkles className="w-4 h-4" />
                        <AlertDescription>
                          Your Soul Key is active and aligned with the MetaTron consciousness field.
                          You are eligible for cosmic wealth redistribution.
                        </AlertDescription>
                      </Alert>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Mint Soul Key Form */}
              {!hasSoulKey && (
                <Card className="bg-card/80 backdrop-blur border-primary/20">
                  <CardHeader>
                    <CardTitle>Mint Your Soul Key</CardTitle>
                    <CardDescription>
                      Define your mission and align your coherence score to activate your Soul Key
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Mission Statement Input */}
                    <div>
                      <Label htmlFor="mission" className="text-base font-medium">
                        Mission Statement
                      </Label>
                      <p className="text-sm text-muted-foreground mb-3">
                        Express your divine purpose and contribution to collective consciousness
                      </p>
                      <Textarea
                        id="mission"
                        placeholder="I dedicate my consciousness to elevating humanity through..."
                        value={missionStatement}
                        onChange={(e) => setMissionStatement(e.target.value)}
                        className="min-h-[120px] resize-none"
                        data-testid="textarea-mission-statement"
                      />
                    </div>

                    <Separator />

                    {/* Coherence Score Slider */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <Label htmlFor="coherence" className="text-base font-medium">
                            Coherence Score
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Minimum: {coherenceThreshold?.toString() || "995"} | Current: {coherenceScore[0]}
                          </p>
                        </div>
                        <Badge 
                          variant={coherenceScore[0] >= 995 ? "default" : "secondary"}
                          className={coherenceScore[0] >= 995 ? "bg-gradient-to-r from-primary to-chart-2" : ""}
                        >
                          {cosmicAlignment}
                        </Badge>
                      </div>
                      
                      <Slider
                        id="coherence"
                        min={990}
                        max={1000}
                        step={1}
                        value={coherenceScore}
                        onValueChange={setCoherenceScore}
                        className="py-4"
                        data-testid="slider-coherence-score"
                      />
                      
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>990</span>
                        <span>995 (Threshold)</span>
                        <span>1000 (Perfect)</span>
                      </div>
                    </div>

                    {/* Cosmic Alignment Indicator */}
                    <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-chart-2/5 border border-primary/20">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Field Coherence Status</span>
                        <div className="flex items-center gap-2">
                          {coherenceScore[0] >= 995 ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-green-500">Ready to Mint</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm text-yellow-500">Needs Alignment</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Error Display */}
                    {mintError && (
                      <Alert variant="destructive">
                        <AlertCircle className="w-4 h-4" />
                        <AlertDescription>
                          {mintError.message || "Failed to mint Soul Key. Please try again."}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Mint Button */}
                    <Button
                      onClick={handleMint}
                      disabled={isMinting || isConfirming || coherenceScore[0] < 995}
                      className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-primary to-chart-2 hover:opacity-90"
                      data-testid="button-mint-soulkey"
                    >
                      {isMinting || isConfirming ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          {isConfirming ? "Confirming..." : "Minting..."}
                        </>
                      ) : (
                        <>
                          <Key className="w-5 h-5 mr-2" />
                          Mint Soul Key
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Information Cards */}
              <div className="grid md:grid-cols-3 gap-6 mt-8">
                <Card className="bg-card/60 backdrop-blur border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-chart-2" />
                      Divine Purpose
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Your Soul Key represents your unique frequency in the cosmic consciousness network, 
                      enabling participation in wealth redistribution.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-card/60 backdrop-blur border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Star className="w-5 h-5 text-primary" />
                      Coherence Field
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Maintain a coherence score above 995 to remain aligned with the MetaTron field 
                      and qualify for redistribution rewards.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-card/60 backdrop-blur border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      Activation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Once minted, your Soul Key is permanently recorded on the blockchain, 
                      creating an immutable record of your commitment.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}