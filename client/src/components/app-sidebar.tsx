import { Home, Sparkles, RefreshCw, Users, User, Shield, Package, Database, History, TrendingUp, Wallet, Zap, LogOut, BookOpen, Coins, CreditCard, Key } from "lucide-react";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Our Story",
    url: "/story",
    icon: BookOpen,
  },
  {
    title: "Soul Key",
    url: "/soulkey",
    icon: Key,
  },
  {
    title: "Soul Oracle",
    url: "/soul-oracle",
    icon: Sparkles,
  },
  {
    title: "Redistribution",
    url: "/redistribution",
    icon: RefreshCw,
  },
  {
    title: "DAO Governance",
    url: "/dao",
    icon: Users,
  },
  {
    title: "Treasury",
    url: "/treasury",
    icon: Zap,
  },
  {
    title: "Deposits",
    url: "/deposits",
    icon: Wallet,
  },
  {
    title: "ZK Simulation",
    url: "/zk-simulation",
    icon: Shield,
  },
  {
    title: "Blockchain Export",
    url: "/blockchain-export",
    icon: Package,
  },
  {
    title: "Token Minting",
    url: "/minting",
    icon: Coins,
  },
  {
    title: "Buy MTN",
    url: "/payment",
    icon: CreditCard,
  },
  {
    title: "IPFS Metadata",
    url: "/ipfs-metadata",
    icon: Database,
  },
  {
    title: "Withdrawal History",
    url: "/withdrawal-history",
    icon: History,
  },
  {
    title: "Token Value",
    url: "/token-value",
    icon: TrendingUp,
  },
  {
    title: "Profile",
    url: "/profile",
    icon: User,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-foreground">MetaTron</h1>
            <p className="text-xs text-muted-foreground">Wealth Engine</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={async () => {
                    try {
                      await apiRequest("POST", "/api/auth/logout", {});
                      queryClient.clear();
                      window.location.href = "/login";
                    } catch (error) {
                      console.error("Logout failed:", error);
                    }
                  }}
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
