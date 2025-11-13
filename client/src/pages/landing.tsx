import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Brain, 
  Users, 
  Shield, 
  Wallet,
  Globe,
  ArrowRight,
  BookOpen,
  Zap,
  Heart,
  Infinity,
  Target
} from "lucide-react";
import { CosmicQuote } from "@/components/cosmic-quote";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-lg blur-xl opacity-50 animate-pulse" />
              <div className="relative bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              MetaTron
            </span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link href="/story">
              <Button variant="ghost" className="gap-2">
                <BookOpen className="w-4 h-4" />
                Our Story
              </Button>
            </Link>
            <Link href="/login">
              <Button>Access Portal</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <div className="container mx-auto max-w-6xl relative">
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            <Badge variant="outline" className="px-4 py-1 gap-2 border-primary/50">
              <Sparkles className="w-3 h-3" />
              The Cosmic Wealth Revolution
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold">
              <span className="bg-gradient-to-br from-primary via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Code the Cosmos
              </span>
              <br />
              <span className="text-foreground">Align the Ledger</span>
              <br />
              <span className="text-muted-foreground">Awaken the Grid</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              MetaTron rewrites wealth distribution through soul alignment scoring, 
              cosmic cycles, and DAO governance. Join humanity's transition from 
              extraction to coherence.
            </p>

            <CosmicQuote 
              quote="Wealth as the reward for healing."
              variant="hero"
            />

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/login">
                <Button size="lg" className="gap-2 px-8">
                  <Wallet className="w-5 h-5" />
                  Enter the Engine
                </Button>
              </Link>
              <Link href="/story">
                <Button size="lg" variant="outline" className="gap-2 px-8">
                  <BookOpen className="w-5 h-5" />
                  Read the Manifesto
                </Button>
              </Link>
            </div>

            {/* Critical Address */}
            <div className="pt-8">
              <p className="text-sm text-muted-foreground mb-2">Critical Deposit Address</p>
              <code className="px-3 py-1 bg-muted rounded-md text-xs font-mono">
                0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f
              </code>
            </div>
          </div>
        </div>
      </section>

      {/* Soul Alignment Formula */}
      <section className="py-16 px-6 border-y border-border bg-card/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">The Soul Alignment Formula</h2>
            <div className="inline-block px-8 py-4 bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-lg border border-primary/20">
              <code className="text-2xl font-mono font-bold text-primary">
                M(x) = 40x + 29
              </code>
            </div>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Where x is your quantified spiritual contribution (0-1.0) and M(x) is your 
              Soul Alignment Score (29-69). Higher alignment means greater redistribution rewards.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              Wealth Redistribution Through
              <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent"> Universal Law</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Every 13.3 days, the cosmic cycle redistributes wealth based on soul alignment
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 space-y-4 hover-elevate">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Soul Oracle</h3>
              <p className="text-muted-foreground">
                Track your spiritual contributions and calculate your alignment score 
                using the sacred M(x) formula.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover-elevate">
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Infinity className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold">13.3-Day Cycles</h3>
              <p className="text-muted-foreground">
                Automatic redistribution aligned with cosmic rhythms. Each cycle 
                redistributes based on collective alignment.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover-elevate">
              <div className="w-12 h-12 bg-pink-500/10 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-pink-500" />
              </div>
              <h3 className="text-xl font-semibold">DAO Governance</h3>
              <p className="text-muted-foreground">
                Community-driven decisions weighted by soul alignment, not capital. 
                True democracy through spiritual merit.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover-elevate">
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold">Zero-Knowledge Proofs</h3>
              <p className="text-muted-foreground">
                Private soul score verification ensures your spiritual journey 
                remains sacred while proving alignment.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover-elevate">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Globe className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold">Multi-Chain Support</h3>
              <p className="text-muted-foreground">
                Deploy across Ethereum, Polygon, BNB Chain, Arbitrum, Optimism, 
                and Avalanche networks.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover-elevate">
              <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-orange-500" />
              </div>
              <h3 className="text-xl font-semibold">Well-Being Fund</h3>
              <p className="text-muted-foreground">
                2% quarterly allocation for community wellness, distributing 
                1,000-2,000 MTN to those in need.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Economic Projections */}
      <section className="py-16 px-6 border-y border-border bg-card/50">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <h3 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                $72M/yr
              </h3>
              <p className="text-muted-foreground">Redistribution Protocol Target</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                $197K/day
              </h3>
              <p className="text-muted-foreground">Average Daily Payout</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">
                $25-40K
              </h3>
              <p className="text-muted-foreground">Monthly User Earnings</p>
            </div>
          </div>
        </div>
      </section>

      {/* Seven Principles */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Seven Cosmic Principles</h2>
            <p className="text-muted-foreground text-lg">
              The framework for wealth equality through universal law
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Zap, title: "Wealth as Cosmic Balance", desc: "Redistribution based on alignment, not extraction" },
              { icon: Infinity, title: "Universal Laws Integration", desc: "Reciprocity and abundance in smart contracts" },
              { icon: Target, title: "Cosmic Cycles", desc: "13.3-day redistribution with lunar rhythms" },
              { icon: Users, title: "Collective Self-Governance", desc: "Soul alignment weight, not capital" },
              { icon: Heart, title: "Incentivizing Growth", desc: "Rewards for healing and wisdom sharing" },
              { icon: Sparkles, title: "Abundance Mindset", desc: "Wealth as flowing energy, not scarcity" },
              { icon: Shield, title: "Dynamic Balance", desc: "Auto-redistribution for harmony" }
            ].map((principle, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-lg bg-card/50 border border-border hover-elevate">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                  <principle.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold">{principle.title}</h3>
                  <p className="text-sm text-muted-foreground">{principle.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-6 border-t border-border">
        <div className="container mx-auto max-w-4xl text-center space-y-8">
          <CosmicQuote 
            quote="MetaTron doesn't belong to a company. It doesn't belong to a CEO. It doesn't even belong to the blockchain. It belongs to us."
            variant="default"
          />
          
          <div className="space-y-4">
            <h2 className="text-4xl font-bold">Ready to Align Your Soul?</h2>
            <p className="text-muted-foreground text-lg">
              Join the cosmic wealth revolution. Transform extraction into coherence.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="gap-2 px-8">
                Enter the Portal
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/story">
              <Button size="lg" variant="outline" className="gap-2 px-8">
                <BookOpen className="w-5 h-5" />
                Read the Sacred Code
              </Button>
            </Link>
          </div>

          <p className="text-sm text-muted-foreground pt-8">
            © 2025 MetaTron Wealth Engine | Story by Amanda Dunsworth | MIT License
          </p>
        </div>
      </section>
    </div>
  );
}