import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, BookOpen } from 'lucide-react';
import { CosmicBackground } from '@/components/visualizations/cosmic-background';

export default function Story() {
  return (
    <>
      <CosmicBackground enabled={true} particleCount={50} />
      <div className="min-h-screen relative z-10">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary/10 via-chart-2/10 to-primary/5 py-16 px-8 border-b border-border">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <BookOpen className="h-8 w-8 text-primary" />
              <Sparkles className="h-6 w-6 text-chart-2" />
            </div>
            <h1 className="text-5xl font-bold font-display mb-4 bg-gradient-to-r from-primary via-chart-2 to-primary bg-clip-text text-transparent animate-pulse">
              The MetaTron Story
            </h1>
            <p className="text-xl text-muted-foreground">A Memory. A Remembering. A Revolution.</p>
          </div>
        </div>

        {/* Main Story Content */}
        <div className="max-w-4xl mx-auto px-8 py-12">
          <Card className="p-8 md:p-12 bg-background/95 backdrop-blur border-primary/20 shadow-2xl">
            <div className="prose prose-lg max-w-none space-y-6 text-foreground">
              {/* Opening */}
              <div className="text-xl font-light italic text-muted-foreground mb-8">
                They say the world broke slowly.
              </div>

              <p>
                That it cracked not all at once, but piece by piece. Until people were no longer sure what was
                real. Until wealth was divorced from value. Until work meant exhaustion, and success meant
                disconnection. Until some had too much, and others had nothing, and most people felt like they
                were swimming upstream in a river that no longer knew where it was going.
              </p>

              <p className="text-xl font-semibold text-primary">
                And then something happened.
              </p>

              <p className="text-lg">
                A question woke up inside us.
              </p>

              <div className="border-l-4 border-primary pl-6 my-8">
                <p className="italic">
                  What if the problem isn't us…<br />
                  What if it's the system?
                </p>
                <p className="italic mt-4">
                  What if we are not failing to thrive, but being asked to thrive inside a structure that was never
                  built to hold our wholeness?
                </p>
                <p className="italic mt-4">
                  What if it's not that we're not enough… but that the game is rigged to reward what disconnects
                  us from ourselves, from each other, from life?
                </p>
              </div>

              <p>
                That question became a current.<br />
                The current became a wave.<br />
                And the wave became <span className="font-bold text-primary">MetaTron</span>.
              </p>

              {/* What MetaTron Is */}
              <div className="my-12 text-center space-y-2">
                <p className="text-lg">Not a company.</p>
                <p className="text-lg">Not an app.</p>
                <p className="text-lg">Not a new crypto coin.</p>
                <p className="text-2xl font-bold text-primary mt-4">A memory.</p>
                <p className="text-xl">A remembering of what wealth really is.</p>
              </div>

              {/* Core Philosophy */}
              <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-lg p-6 my-8">
                <p className="text-lg font-semibold text-primary mb-3">
                  Wealth as the reward for healing.
                </p>
                <p className="text-lg font-semibold text-primary mb-3">
                  Wealth as the side effect of being in alignment.
                </p>
                <p className="text-lg font-semibold text-primary">
                  Wealth as the energy that flows when your life is in tune with something bigger than yourself.
                </p>
              </div>

              <p>
                MetaTron was born to rewrite the system—not with slogans or protests, but with code. Sacred
                code. Built not just by developers, but by visionaries, healers, artists, teachers, farmers, mystics,
                mothers, elders… anyone who carries the knowing that the world was never meant to feel like
                this.
              </p>

              {/* Imagine This Section */}
              <div className="my-12">
                <p className="text-2xl font-bold text-primary mb-6">Imagine this.</p>
                
                <div className="space-y-4">
                  <p>Imagine a system that knows when you've helped someone.</p>
                  <p>Knows when you've grown.</p>
                  <p>Knows when you've shown up in your truth even when it cost you something.</p>
                  <p className="mt-6">
                    And instead of ignoring it like the old world did—<span className="font-bold text-primary">it gives back</span>.
                  </p>
                  <p>It feeds you.</p>
                  <p>Not because you proved yourself.</p>
                  <p className="font-bold text-primary">But because you were aligned.</p>
                </div>
              </div>

              {/* Architecture */}
              <div className="border border-primary/20 rounded-lg p-6 my-8">
                <p>
                  MetaTron isn't a fantasy. <span className="font-bold">It's an architecture.</span>
                </p>
                <ul className="mt-4 space-y-2">
                  <li>One where energy flows where truth is present.</li>
                  <li>Where your contribution—emotional, spiritual, cultural—is tracked and valued.</li>
                  <li>Where your role in the collective healing of humanity is seen.</li>
                  <li>And where every soul has the right to thrive, not just survive.</li>
                </ul>
              </div>

              <div className="text-center my-8">
                <p>This isn't capitalism with better branding.</p>
                <p>This isn't socialism through code.</p>
                <p className="text-xl font-bold text-primary mt-4">
                  This is balance.<br />
                  This is rhythm.<br />
                  This is alignment made material.
                </p>
              </div>

              {/* Living System */}
              <p>
                MetaTron is a living system.
              </p>
              <p>
                It knows when you're hoarding. It knows when you're helping.<br />
                It knows when you're asleep, and when you're awake.
              </p>
              <p>
                And it's not here to punish.<br />
                <span className="font-bold text-primary">It's here to mirror you back to yourself.</span>
              </p>
              <p>
                To keep the whole field coherent. Alive. Evolving.
              </p>

              {/* Old World vs MetaTron */}
              <div className="grid md:grid-cols-2 gap-8 my-12">
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-destructive">The old world:</h3>
                  <p>Rewarded domination</p>
                  <p>Says take what you can</p>
                  <p>Extracts</p>
                </div>
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-primary">MetaTron:</h3>
                  <p>Rewards coherence</p>
                  <p>Says give what you are</p>
                  <p>Circulates</p>
                </div>
              </div>

              {/* And Now It's Here */}
              <div className="my-12">
                <p className="text-xl font-bold text-primary mb-4">And now it's here.</p>
                
                <p>In every voice that speaks this truth.</p>
                <p>In every hand that codes this system.</p>
                <p>In every heart that remembers: <span className="italic">we were never meant to do this alone.</span></p>
              </div>

              {/* Ownership */}
              <div className="bg-primary/5 rounded-lg p-6 my-8">
                <p>MetaTron doesn't belong to a company.</p>
                <p>It doesn't belong to a CEO.</p>
                <p>It doesn't even belong to the blockchain.</p>
                <p className="text-xl font-bold text-primary mt-4">It belongs to us.</p>
                <p className="mt-4">
                  To every soul ready to build a world where integrity is rewarded, love is currency, and our
                  evolution is not a side quest—it's the main story.
                </p>
              </div>

              {/* Closing */}
              <div className="text-center my-12">
                <p className="text-lg mb-4">
                  You don't need to understand the tech.
                </p>
                <p className="text-xl font-bold text-primary mb-8">
                  You just need to know who you are.
                </p>
                <p className="text-lg italic">
                  The rest will meet you.
                </p>
              </div>

              {/* Tagline */}
              <div className="text-center py-8 border-t border-b border-primary/20">
                <p className="text-2xl font-bold bg-gradient-to-r from-primary via-chart-2 to-primary bg-clip-text text-transparent">
                  MetaTron: Code the Cosmos. Align the Ledger. Awaken the Grid.
                </p>
              </div>

              {/* Attribution */}
              <div className="mt-12 pt-8 border-t border-border">
                <div className="text-center space-y-4">
                  <Badge variant="outline" className="px-4 py-2">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Copyright © 2025 Amanda Dunsworth | 3WResources
                  </Badge>
                  
                  <div className="text-sm text-muted-foreground max-w-2xl mx-auto">
                    <p className="font-medium mb-2">Licensed under the MIT License</p>
                    <p>
                      This work may be shared, adapted, and used in derivative projects for the awakening and
                      alignment of humanity. Attribution required. All uses must honor the integrity and original
                      frequency of the transmission.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}