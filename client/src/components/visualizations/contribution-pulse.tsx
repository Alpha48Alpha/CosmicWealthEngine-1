import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { Contribution } from "@shared/schema";

const contributionTypeColors: Record<string, string> = {
  meditation: "hsl(262, 83%, 58%)",
  volunteering: "hsl(282, 75%, 68%)",
  creativity: "hsl(242, 70%, 70%)",
  learning: "hsl(195, 75%, 68%)",
  kindness: "hsl(340, 80%, 70%)",
  default: "hsl(262, 70%, 60%)",
};

export function ContributionPulse() {
  const { data: contributions = [] } = useQuery<Contribution[]>({
    queryKey: ["/api/contributions"],
  });

  const recentContributions = contributions.slice(0, 10);

  const contributionsByType = contributions.reduce((acc, c) => {
    const type = c.type || "other";
    if (!acc[type]) {
      acc[type] = { type, count: 0, totalValue: 0 };
    }
    acc[type].count++;
    acc[type].totalValue += c.symbolicValue;
    return acc;
  }, {} as Record<string, { type: string; count: number; totalValue: number }>);

  const chartData = Object.values(contributionsByType).sort((a, b) => b.count - a.count);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div className="space-y-6" data-testid="component-contribution-pulse">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-display flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            Contribution Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {recentContributions.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground">No contributions yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start contributing to see your impact
                  </p>
                </div>
              ) : (
                recentContributions.map((contribution, index) => {
                  const type = contribution.type || "default";
                  const color = contributionTypeColors[type] || contributionTypeColors.default;
                  const timestamp = new Date(contribution.timestamp);
                  const timeAgo = getTimeAgo(timestamp);

                  return (
                    <motion.div
                      key={contribution.id}
                      initial={{ opacity: 0, x: -20, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.3,
                        delay: prefersReducedMotion ? 0 : index * 0.05,
                      }}
                      className="relative p-4 rounded-md bg-card border border-card-border hover-elevate"
                      data-testid={`contribution-item-${index}`}
                    >
                      {!prefersReducedMotion && index < 3 && (
                        <motion.div
                          className="absolute inset-0 rounded-md"
                          initial={{ opacity: 0 }}
                          animate={{
                            opacity: [0, 0.2, 0],
                            scale: [1, 1.05, 1],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: index * 0.3,
                          }}
                          style={{
                            background: `radial-gradient(circle, ${color}20, transparent)`,
                          }}
                        />
                      )}

                      <div className="relative flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <motion.div
                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${color}30` }}
                            animate={
                              prefersReducedMotion
                                ? {}
                                : {
                                    scale: [1, 1.1, 1],
                                  }
                            }
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              delay: index * 0.2,
                            }}
                          >
                            <Heart className="w-5 h-5" style={{ color }} />
                          </motion.div>

                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {contribution.description}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <span className="capitalize">{type.replace("_", " ")}</span>
                              <span>•</span>
                              <span>{timeAgo}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <div className="text-lg font-bold font-display text-primary">
                            +{(contribution.symbolicValue * 40).toFixed(1)}
                          </div>
                          <div className="text-xs text-muted-foreground">Soul Points</div>
                        </div>
                      </div>

                      <div className="relative h-1 bg-muted rounded-full overflow-hidden mt-3">
                        <motion.div
                          className="absolute inset-y-0 left-0 rounded-full"
                          style={{ backgroundColor: color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${contribution.symbolicValue * 100}%` }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.8, delay: index * 0.05 }}
                        />
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Contribution Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="type"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickFormatter={(value) => value.replace("_", " ")}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                  formatter={(value: any, name: string) => {
                    if (name === "count") return [value, "Contributions"];
                    return [value.toFixed(2), "Total Value"];
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={contributionTypeColors[entry.type] || contributionTypeColors.default}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
