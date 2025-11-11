import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, AlertCircle, Pause, Play } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { Redistribution } from "@shared/schema";

interface RedistributionData {
  date: string;
  daysRemaining: {
    total: number;
    days: number;
    hours: number;
    minutes: number;
  };
  moonPhase: string;
  cycleProgress: number;
}

export function RedistributionCycle() {
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const animationFrameRef = useRef<number>();
  const lastUpdateRef = useRef<number>(Date.now());

  const { data: redistributionData } = useQuery<RedistributionData>({
    queryKey: ["/api/redistribution/next"],
  });

  const { data: history } = useQuery<Redistribution[]>({
    queryKey: ["/api/redistribution/history"],
  });

  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now();
      if (!isPaused && now - lastUpdateRef.current >= 1000) {
        setCurrentTime(now);
        lastUpdateRef.current = now;
      }
      animationFrameRef.current = requestAnimationFrame(updateTimer);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsPaused(true);
      } else {
        setIsPaused(false); // Auto-resume when tab becomes visible
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    animationFrameRef.current = requestAnimationFrame(updateTimer);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isPaused]);

  if (!redistributionData) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-96">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-muted-foreground">Loading cycle data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const nextDate = new Date(redistributionData.date);
  const timeRemaining = nextDate.getTime() - currentTime;
  const totalSeconds = Math.floor(timeRemaining / 1000);
  const days = Math.floor(totalSeconds / (24 * 60 * 60));
  const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  const cycleProgress = redistributionData.cycleProgress || 0;
  const isApproaching = days === 0 && hours < 24;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const circumference = 2 * Math.PI * 120;
  const dashOffset = circumference - (cycleProgress / 100) * circumference;

  const chartData = history?.slice(0, 5).reverse().map((r, i) => ({
    cycle: `Cycle ${r.cycleNumber}`,
    pool: r.totalPool,
    participants: r.totalSoulScore,
  })) || [];

  return (
    <div className="space-y-6" data-testid="component-redistribution-cycle">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-xl font-display flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Redistribution Cycle
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsPaused(!isPaused)}
            data-testid="button-pause-cycle"
            aria-label={isPaused ? "Resume countdown" : "Pause countdown"}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </Button>
        </CardHeader>
        <CardContent className="space-y-8">
          {isApproaching && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 p-3 rounded-md bg-primary/10 border border-primary/20"
            >
              <AlertCircle className="w-5 h-5 text-primary" />
              <p className="text-sm font-medium text-foreground">
                Redistribution approaching! Less than 24 hours remaining.
              </p>
            </motion.div>
          )}

          <div className="flex flex-col lg:flex-row items-center justify-center gap-12">
            <div className="relative flex items-center justify-center">
              <svg width="300" height="300" className="transform -rotate-90">
                <circle
                  cx="150"
                  cy="150"
                  r="120"
                  stroke="hsl(var(--muted))"
                  strokeWidth="12"
                  fill="none"
                />
                <motion.circle
                  cx="150"
                  cy="150"
                  r="120"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ 
                    strokeDashoffset: prefersReducedMotion ? dashOffset : dashOffset 
                  }}
                  transition={{ duration: prefersReducedMotion ? 0 : 1, ease: "easeOut" }}
                  data-testid="svg-cycle-progress"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(262, 83%, 58%)" />
                    <stop offset="100%" stopColor="hsl(282, 75%, 68%)" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-5xl font-bold font-display tabular-nums text-foreground">
                      {cycleProgress.toFixed(0)}%
                    </div>
                  </motion.div>
                  <div className="text-sm text-muted-foreground">Cycle Progress</div>
                </div>
              </div>
            </div>

            <div className="space-y-6 flex-1 max-w-md">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold font-display text-foreground">
                  Time Until Redistribution
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Days", value: days },
                    { label: "Hours", value: hours },
                    { label: "Min", value: minutes },
                    { label: "Sec", value: seconds },
                  ].map(({ label, value }) => (
                    <motion.div
                      key={label}
                      className="text-center p-4 rounded-md bg-card border border-card-border"
                      whileHover={prefersReducedMotion ? {} : { scale: 1.05 }}
                      data-testid={`text-countdown-${label.toLowerCase()}`}
                    >
                      <div className="text-3xl font-bold font-display tabular-nums text-primary">
                        {String(value).padStart(2, "0")}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{label}</div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Next Redistribution:</span>
                  <span className="font-medium text-foreground" data-testid="text-next-date">
                    {nextDate.toLocaleDateString()} {nextDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Moon Phase:</span>
                  <span className="font-medium text-foreground">{redistributionData.moonPhase}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cycle Duration:</span>
                  <span className="font-medium text-foreground">13.3 Days</span>
                </div>
              </div>

              <motion.div
                className="relative h-3 bg-muted rounded-full overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary via-chart-2 to-chart-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${cycleProgress}%` }}
                  transition={{ duration: prefersReducedMotion ? 0 : 1.5, ease: "easeOut" }}
                >
                  {!prefersReducedMotion && cycleProgress > 50 && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                </motion.div>
              </motion.div>
            </div>
          </div>
        </CardContent>
      </Card>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">Historical Cycles</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="poolGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="cycle" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pool"
                  stroke="hsl(262, 83%, 58%)"
                  fillOpacity={1}
                  fill="url(#poolGradient)"
                  name="Pool Size"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
