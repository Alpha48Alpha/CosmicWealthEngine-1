import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Moon, Calendar } from "lucide-react";

interface CosmicCalendarProps {
  nextRedistribution: Date;
  cycleProgress?: number;
}

export function CosmicCalendar({ nextRedistribution, cycleProgress }: CosmicCalendarProps) {
  const getMoonPhase = () => {
    const phases = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
    const dayOfMonth = new Date().getDate();
    const phaseIndex = Math.floor((dayOfMonth / 29.5) * 8) % 8;
    return phases[phaseIndex];
  };

  const daysRemaining = (nextRedistribution.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  const daysUntil = Math.floor(daysRemaining);
  const hoursUntil = Math.floor((daysRemaining - daysUntil) * 24);

  return (
    <Card className="overflow-hidden" data-testid="card-cosmic-calendar">
      <CardHeader className="space-y-0 pb-3">
        <CardTitle className="text-base font-display flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          Cosmic Calendar
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-4 rounded-md bg-muted/50">
          <div className="flex items-center gap-3">
            <Moon className="w-8 h-8 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">{getMoonPhase()}</p>
              <p className="text-xs text-muted-foreground">Current Phase</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-muted-foreground">Next Redistribution</span>
            <div className="text-right">
              <div className="text-2xl font-bold font-display tabular-nums text-primary" data-testid="text-days-until">
                {daysUntil}<span className="text-lg">d</span> {hoursUntil}<span className="text-lg">h</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">remaining in cosmic cycle (13.3 days)</p>
        </div>

        <div className="relative h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-chart-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.max(5, cycleProgress || 0)}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
