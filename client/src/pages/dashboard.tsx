import { useQuery } from "@tanstack/react-query";
import { StatCard } from "@/components/stat-card";
import { SoulScoreMeter } from "@/components/soul-score-meter";
import { CosmicCalendar } from "@/components/cosmic-calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Sparkles, Users, TrendingUp } from "lucide-react";
import type { User, Redistribution } from "@shared/schema";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  const { data: poolData, isLoading: poolLoading } = useQuery<{ totalPool: number; totalSoulScore: number; userCount: number }>({
    queryKey: ["/api/pool/stats"],
  });

  const { data: nextRedistribution } = useQuery<{ 
    date: string;
    cycleProgress: number;
  }>({
    queryKey: ["/api/redistribution/next"],
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery<any[]>({
    queryKey: ["/api/activity/recent"],
  });

  if (userLoading || poolLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading cosmic data...</p>
        </div>
      </div>
    );
  }

  const nextDate = nextRedistribution?.date ? new Date(nextRedistribution.date) : new Date(Date.now() + 13.3 * 24 * 60 * 60 * 1000);

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-4xl font-bold font-display text-foreground mb-2" data-testid="heading-dashboard">
          Cosmic Dashboard
        </h1>
        <p className="text-muted-foreground">
          Track your soul alignment and redistribution cycles
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Your Soul Score"
          value={user?.soulScore?.toFixed(1) || "29.0"}
          subtitle="M(x) = 40x + 29"
          icon={Sparkles}
          testId="card-soul-score"
        />
        <StatCard
          title="Your Balance"
          value={`${user?.balance?.toFixed(2) || "0.00"} MTN`}
          subtitle="Available to withdraw"
          icon={Coins}
          testId="card-balance"
        />
        <StatCard
          title="Redistribution Pool"
          value={`${poolData?.totalPool?.toFixed(2) || "0.00"} MTN`}
          subtitle="Total awaiting distribution"
          icon={TrendingUp}
          testId="card-pool"
        />
        <StatCard
          title="Active Participants"
          value={poolData?.userCount || 0}
          subtitle="Contributors to the pool"
          icon={Users}
          testId="card-participants"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Soul Alignment</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center py-8">
              <SoulScoreMeter 
                score={user?.soulScore || 29} 
                size="lg" 
                showFormula={true}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading activity...
                </div>
              ) : !recentActivity || recentActivity.length === 0 ? (
                <div className="text-center py-12">
                  <Sparkles className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground">No recent activity</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start contributing to see your cosmic journey
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentActivity.map((activity, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate"
                    >
                      <div>
                        <p className="font-medium text-sm text-foreground">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{new Date(activity.timestamp).toLocaleDateString()}</p>
                      </div>
                      <span className="text-sm font-semibold text-primary">+{activity.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <CosmicCalendar 
            nextRedistribution={nextDate} 
            cycleProgress={nextRedistribution?.cycleProgress}
          />
        </div>
      </div>
    </div>
  );
}
