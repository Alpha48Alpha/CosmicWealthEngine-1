import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

interface SoulScoreMeterProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showFormula?: boolean;
}

export function SoulScoreMeter({ score, size = "md", showFormula = false }: SoulScoreMeterProps) {
  const circumference = 2 * Math.PI * 45;
  const normalizedScore = Math.max(29, Math.min(69, score));
  const percentage = ((normalizedScore - 29) / 40) * 100;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const sizeClasses = {
    sm: "w-24 h-24",
    md: "w-32 h-32",
    lg: "w-48 h-48"
  };

  const textSizes = {
    sm: "text-xl",
    md: "text-3xl",
    lg: "text-5xl"
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className={`relative ${sizeClasses[size]}`}>
        <svg className="transform -rotate-90 w-full h-full" data-testid="svg-soul-score-meter">
          <defs>
            <linearGradient id="soul-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--chart-2))" />
            </linearGradient>
          </defs>
          <circle
            cx="50%"
            cy="50%"
            r="45"
            stroke="hsl(var(--muted))"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="50%"
            cy="50%"
            r="45"
            stroke="url(#soul-gradient)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Sparkles className="w-6 h-6 text-primary mb-1" />
          <span className={`${textSizes[size]} font-bold font-display tabular-nums text-foreground`} data-testid="text-soul-score">
            {normalizedScore.toFixed(0)}
          </span>
        </div>
      </div>
      
      {showFormula && (
        <Card className="bg-muted/30 border-muted">
          <CardContent className="p-3">
            <p className="text-sm text-center font-mono text-muted-foreground">
              M(x) = 40x + 29
            </p>
            <p className="text-xs text-center text-muted-foreground mt-1">
              x = {((normalizedScore - 29) / 40).toFixed(3)}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
