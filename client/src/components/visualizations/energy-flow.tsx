import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Pause, Play, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { User } from "@shared/schema";

interface UserNode {
  id: string;
  x: number;
  y: number;
  radius: number;
  balance: number;
  soulScore: number;
  username: string;
  vx: number;
  vy: number;
}

interface FlowParticle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  hue: number;
}

export function EnergyFlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const [isPaused, setIsPaused] = useState(false);
  const [selectedNode, setSelectedNode] = useState<UserNode | null>(null);
  const nodesRef = useRef<UserNode[]>([]);
  const particlesRef = useRef<FlowParticle[]>([]);
  const poolNodeRef = useRef<{ x: number; y: number; radius: number } | null>(null);

  const { data: rankings } = useQuery<Array<{ username: string; soulScore: number; projectedPayout: number }>>({
    queryKey: ["/api/redistribution/rankings"],
  });

  const users = rankings?.map((r, idx) => ({
    id: `user-${idx}`,
    username: r.username,
    soulScore: r.soulScore,
    balance: r.projectedPayout,
  })) || [];

  const { data: poolData } = useQuery<{ totalPool: number }>({
    queryKey: ["/api/pool/stats"],
  });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !users || users.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = Math.max(500, container.clientHeight);
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    poolNodeRef.current = {
      x: centerX,
      y: centerY,
      radius: 40,
    };

    const topUsers = users.slice(0, 8);
    const angleStep = (2 * Math.PI) / topUsers.length;
    const orbitRadius = Math.min(canvas.width, canvas.height) * 0.3;

    nodesRef.current = topUsers.map((user, i) => {
      const angle = i * angleStep;
      const x = centerX + Math.cos(angle) * orbitRadius;
      const y = centerY + Math.sin(angle) * orbitRadius;
      const balance = user.balance || 0;
      const radius = Math.max(20, Math.min(60, 20 + balance * 2));

      return {
        id: user.id,
        x,
        y,
        radius,
        balance,
        soulScore: user.soulScore || 29,
        username: user.username,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
      };
    });

    for (let i = 0; i < 50; i++) {
      if (nodesRef.current.length > 0) {
        const targetNode = nodesRef.current[Math.floor(Math.random() * nodesRef.current.length)];
        particlesRef.current.push({
          x: centerX,
          y: centerY,
          targetX: targetNode.x,
          targetY: targetNode.y,
          progress: Math.random(),
          speed: 0.005 + Math.random() * 0.01,
          hue: 262 + Math.random() * 40,
        });
      }
    }

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const clickedNode = nodesRef.current.find((node) => {
        const dx = clickX - node.x;
        const dy = clickY - node.y;
        return Math.sqrt(dx * dx + dy * dy) < node.radius;
      });

      setSelectedNode(clickedNode || null);
    };

    canvas.addEventListener("click", handleCanvasClick);

    const animate = () => {
      if (!isPaused && !document.hidden && !prefersReducedMotion) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        nodesRef.current.forEach((node) => {
          node.x += node.vx;
          node.y += node.vy;

          const distFromCenter = Math.sqrt(
            Math.pow(node.x - centerX, 2) + Math.pow(node.y - centerY, 2)
          );
          if (distFromCenter > orbitRadius) {
            const angle = Math.atan2(node.y - centerY, node.x - centerX);
            node.x = centerX + Math.cos(angle) * orbitRadius;
            node.y = centerY + Math.sin(angle) * orbitRadius;
            node.vx *= -0.8;
            node.vy *= -0.8;
          }

          if (node.x < node.radius || node.x > canvas.width - node.radius) node.vx *= -1;
          if (node.y < node.radius || node.y > canvas.height - node.radius) node.vy *= -1;
        });

        if (poolNodeRef.current) {
          const gradient = ctx.createRadialGradient(
            poolNodeRef.current.x,
            poolNodeRef.current.y,
            0,
            poolNodeRef.current.x,
            poolNodeRef.current.y,
            poolNodeRef.current.radius
          );
          gradient.addColorStop(0, "hsla(262, 83%, 58%, 0.4)");
          gradient.addColorStop(1, "hsla(262, 83%, 58%, 0.1)");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(poolNodeRef.current.x, poolNodeRef.current.y, poolNodeRef.current.radius, 0, 2 * Math.PI);
          ctx.fill();

          ctx.strokeStyle = "hsla(262, 83%, 58%, 0.6)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        particlesRef.current.forEach((particle) => {
          particle.progress += particle.speed;

          if (particle.progress >= 1) {
            particle.progress = 0;
            if (poolNodeRef.current) {
              particle.x = poolNodeRef.current.x;
              particle.y = poolNodeRef.current.y;
            }
            if (nodesRef.current.length > 0) {
              const targetNode = nodesRef.current[Math.floor(Math.random() * nodesRef.current.length)];
              particle.targetX = targetNode.x;
              particle.targetY = targetNode.y;
            }
          }

          const startX = poolNodeRef.current?.x || centerX;
          const startY = poolNodeRef.current?.y || centerY;
          particle.x = startX + (particle.targetX - startX) * particle.progress;
          particle.y = startY + (particle.targetY - startY) * particle.progress;

          const alpha = Math.sin(particle.progress * Math.PI) * 0.6;
          ctx.fillStyle = `hsla(${particle.hue}, 70%, 60%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, 2, 0, 2 * Math.PI);
          ctx.fill();
        });

        nodesRef.current.forEach((node) => {
          const normalizedScore = (node.soulScore - 29) / (69 - 29);
          const hue = 262 + normalizedScore * 40;
          const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.radius);
          gradient.addColorStop(0, `hsla(${hue}, 70%, 60%, 0.8)`);
          gradient.addColorStop(1, `hsla(${hue}, 70%, 40%, 0.4)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius, 0, 2 * Math.PI);
          ctx.fill();

          ctx.strokeStyle = `hsla(${hue}, 70%, 70%, 0.9)`;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "white";
          ctx.font = "12px Inter";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(node.username.slice(0, 8), node.x, node.y);
        });
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      canvas.removeEventListener("click", handleCanvasClick);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [users, isPaused, prefersReducedMotion]);

  return (
    <Card data-testid="component-energy-flow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-xl font-display flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Energy Flow Network
        </CardTitle>
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-info-flow">
                  <Info className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs text-sm">
                  Visualizes token flow from the pool to top participants. Node size represents balance, color represents soul score.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsPaused(!isPaused)}
            data-testid="button-pause-flow"
            aria-label={isPaused ? "Resume animation" : "Pause animation"}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="relative w-full" style={{ minHeight: "500px" }}>
            <canvas
              ref={canvasRef}
              className="w-full h-full rounded-md bg-gradient-to-br from-background to-muted/30"
              data-testid="canvas-energy-flow"
            />
          </div>

          {selectedNode && (
            <div className="p-4 rounded-md bg-card border border-card-border space-y-2" data-testid="div-selected-node">
              <h4 className="font-semibold text-foreground">{selectedNode.username}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Soul Score:</span>
                  <span className="ml-2 font-medium text-foreground">{selectedNode.soulScore.toFixed(1)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Balance:</span>
                  <span className="ml-2 font-medium text-foreground">{selectedNode.balance.toFixed(2)} MTN</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-primary to-chart-2" />
              <span>Center Pool ({poolData?.totalPool?.toFixed(2) || 0} MTN)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-chart-3" />
              <span>User Nodes</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
