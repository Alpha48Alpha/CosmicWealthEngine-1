// Cosmic timing and calendar logic

export function getNextRedistributionDate(lastRedistribution: Date): Date {
  const REDISTRIBUTION_INTERVAL_DAYS = 13.3;
  const REDISTRIBUTION_INTERVAL_MS = REDISTRIBUTION_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const nextDate = new Date(lastRedistribution.getTime() + REDISTRIBUTION_INTERVAL_MS);
  return nextDate;
}

export function getDaysUntilRedistribution(nextRedistribution: Date): number {
  const now = new Date();
  const diff = nextRedistribution.getTime() - now.getTime();
  const daysRemaining = diff / (1000 * 60 * 60 * 24);
  return Math.max(0, daysRemaining);
}

export function shouldRedistribute(lastRedistribution: Date): boolean {
  const nextDate = getNextRedistributionDate(lastRedistribution);
  return new Date() >= nextDate;
}

export function calculateSoulScore(spiritualContribution: number): number {
  // M(x) = 40x + 29
  // x is clamped to [0, 1]
  const x = Math.max(0, Math.min(1, spiritualContribution));
  return 40 * x + 29;
}

export function getMoonPhase(date: Date = new Date()): string {
  const phases = [
    "New Moon",
    "Waxing Crescent",
    "First Quarter",
    "Waxing Gibbous",
    "Full Moon",
    "Waning Gibbous",
    "Last Quarter",
    "Waning Crescent"
  ];
  
  // Simple approximation based on date
  const dayOfMonth = date.getDate();
  const phaseIndex = Math.floor((dayOfMonth / 29.5) * 8) % 8;
  return phases[phaseIndex];
}

export interface CosmicCalendarInfo {
  moonPhase: string;
  daysUntilRedistribution: number;
  nextRedistribution: Date;
  cycleProgress: number; // 0-100
}

export function getCosmicCalendarInfo(lastRedistribution: Date): CosmicCalendarInfo {
  const REDISTRIBUTION_INTERVAL_DAYS = 13.3;
  const nextRedistribution = getNextRedistributionDate(lastRedistribution);
  const daysUntil = getDaysUntilRedistribution(nextRedistribution);
  
  const now = new Date();
  const elapsedMs = now.getTime() - lastRedistribution.getTime();
  const totalCycleMs = REDISTRIBUTION_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const cycleProgress = Math.max(0, Math.min(100, (elapsedMs / totalCycleMs) * 100));
  
  return {
    moonPhase: getMoonPhase(),
    daysUntilRedistribution: daysUntil,
    nextRedistribution,
    cycleProgress,
  };
}
