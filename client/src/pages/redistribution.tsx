import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RefreshCw, Clock, TrendingUp, Users } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { User } from "@shared/schema";

export default function Redistribution() {
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user/me"],
  });

  const { data: poolData } = useQuery<{ totalPool: number; totalSoulScore: number; userCount: number }>({
    queryKey: ["/api/pool/stats"],
  });

  const { data: nextRedistribution } = useQuery<{ 
    date: string; 
    daysRemaining: { total: number; days: number; hours: number; minutes: number };
    cycleProgress: number;
  }>({
    queryKey: ["/api/redistribution/next"],
  });

  const { data: rankings } = useQuery<Array<{ username: string; soulScore: number; projectedPayout: number }>>({
    queryKey: ["/api/redistribution/rankings"],
  });

  const { data: history } = useQuery<any[]>({
    queryKey: ["/api/redistribution/history"],
  });

  const userScore = user?.soulScore || 29;
  const totalScore = poolData?.totalSoulScore || 100;
  const pool = poolData?.totalPool || 0;
  const userShare = (userScore / totalScore) * 100;
  const projectedPayout = (userScore / totalScore) * pool;

  const chartData = [
    { name: "Your Share", value: userScore, color: "hsl(var(--primary))" },
    { name: "Others", value: Math.max(0, totalScore - userScore), color: "hsl(var(--muted))" },
  ];

  const days = nextRedistribution?.daysRemaining?.days || 13;
  const hours = nextRedistribution?.daysRemaining?.hours || 0;
  const cycleProgress = nextRedistribution?.cycleProgress || 0;

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-4xl font-bold font-display text-foreground mb-2">
          Redistribution Cycles
        </h1>
        <p className="text-muted-foreground">
          Track the cosmic wealth flow every 13.3 days
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-primary/30">
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Next Redistribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold font-display tabular-nums text-primary" data-testid="text-days-remaining">
                {days}
              </span>
              <span className="text-lg text-muted-foreground">days</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {hours} hours remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-primary" />
              Current Pool
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display tabular-nums text-foreground" data-testid="text-current-pool">
              {pool.toFixed(2)} MTN
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Ready for distribution
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Your Projected Share
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display tabular-nums text-foreground" data-testid="text-projected-payout">
              {projectedPayout.toFixed(2)} MTN
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {userShare.toFixed(1)}% of total pool
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Pool Distribution</CardTitle>
            <CardDescription>
              Your share based on soul alignment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">Your Share ({userShare.toFixed(1)}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-muted" />
                <span className="text-sm text-muted-foreground">Others</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Users className="w-5 h-5" />
              Top Contributors
            </CardTitle>
            <CardDescription>
              Ranked by soul alignment score
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!rankings || rankings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No rankings available yet
              </div>
            ) : (
              <div className="space-y-3">
                {rankings.slice(0, 10).map((rank, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate"
                    data-testid={`ranking-${idx}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold font-display text-muted-foreground w-6">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="font-medium text-sm text-foreground">{rank.username}</p>
                        <p className="text-xs text-muted-foreground">Score: {rank.soulScore.toFixed(1)}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-primary">
                      {rank.projectedPayout.toFixed(2)} MTN
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display">Redistribution History</CardTitle>
          <CardDescription>Past cosmic wealth cycles</CardDescription>
        </CardHeader>
        <CardContent>
          {!history || history.length === 0 ? (
            <div className="text-center py-12">
              <RefreshCw className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">No redistribution history yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                The first cycle completes in {days} days and {hours} hours
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((cycle) => (
                <div 
                  key={cycle.id}
                  className="flex items-center justify-between p-4 rounded-md border border-border"
                  data-testid={`history-${cycle.id}`}
                >
                  <div>
                    <p className="font-medium text-sm text-foreground">Cycle #{cycle.cycleNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(cycle.executedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold font-display text-foreground">
                      {cycle.totalPool.toFixed(2)} MTN
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {cycle.participantCount} participants
                    </p>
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
