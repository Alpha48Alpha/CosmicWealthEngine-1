import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Quote, Sparkles } from 'lucide-react';

interface CosmicQuoteProps {
  quote: string;
  showAnimation?: boolean;
  className?: string;
  variant?: 'default' | 'hero' | 'card';
}

export function CosmicQuote({ quote, showAnimation = true, className = '', variant = 'default' }: CosmicQuoteProps) {
  const [isVisible, setIsVisible] = useState(!showAnimation);

  useEffect(() => {
    if (showAnimation) {
      const timer = setTimeout(() => setIsVisible(true), 100);
      return () => clearTimeout(timer);
    }
  }, [showAnimation]);

  if (variant === 'hero') {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-chart-2/5 to-primary/5 animate-pulse" />
        <div className={`relative z-10 text-center py-12 px-8 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-center justify-center gap-3 mb-6">
            <Quote className="h-8 w-8 text-primary rotate-180" />
            <Sparkles className="h-6 w-6 text-chart-2 animate-pulse" />
            <Quote className="h-8 w-8 text-primary" />
          </div>
          <p className="text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-primary via-chart-2 to-primary bg-clip-text text-transparent">
            {quote}
          </p>
          <div className="flex justify-center mt-6">
            <div className="h-px w-32 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <Card className={`bg-gradient-to-br from-primary/5 to-chart-2/5 border-primary/20 ${className}`}>
        <CardContent className="p-6">
          <div className={`transition-all duration-700 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <div className="flex items-start gap-3">
              <Quote className="h-5 w-5 text-primary/60 rotate-180 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-lg font-medium text-foreground italic">
                  {quote}
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                  <Sparkles className="h-4 w-4 text-primary/40" />
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                </div>
              </div>
              <Quote className="h-5 w-5 text-primary/60 flex-shrink-0 mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default variant
  return (
    <div className={`relative ${className}`}>
      <div className={`transition-all duration-500 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>
        <div className="flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-primary/10 via-transparent to-chart-2/10 border border-primary/20">
          <Quote className="h-5 w-5 text-primary/70 rotate-180" />
          <p className="text-base font-medium italic text-foreground/90">
            {quote}
          </p>
          <Quote className="h-5 w-5 text-primary/70" />
        </div>
      </div>
    </div>
  );
}