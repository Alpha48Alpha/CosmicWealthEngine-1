import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { config } from "@/lib/wagmi-config";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProtectedRoute } from "@/components/protected-route";
import Login from "@/pages/login";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Story from "@/pages/story";
import SoulOracle from "@/pages/soul-oracle";
import Redistribution from "@/pages/redistribution";
import DAO from "@/pages/dao";
import Profile from "@/pages/profile";
import ZKSimulation from "@/pages/zk-simulation";
import BlockchainExport from "@/pages/blockchain-export";
import Minting from "@/pages/minting";
import Payment from "@/pages/payment";
import IPFSMetadata from "@/pages/ipfs-metadata";
import WithdrawalHistory from "@/pages/withdrawal-history";
import TokenValue from "@/pages/token-value";
import Deposits from "@/pages/deposits";
import Treasury from "@/pages/treasury";
import SoulKey from "@/pages/soulkey";
import NotFound from "@/pages/not-found";

function Router() {
  const { data: user } = useQuery({
    queryKey: ["/api/user/me"],
    retry: false,
  });

  return (
    <Switch>
      <Route path="/login" component={Login} />
      {/* Home route - show dashboard if authenticated, landing if not */}
      <Route path="/">
        {user ? <Dashboard /> : <Landing />}
      </Route>
      {/* Story route - accessible to all */}
      <Route path="/story" component={Story} />
      {/* SoulKey route - accessible to all */}
      <Route path="/soulkey" component={SoulKey} />
      {/* Protected routes */}
      <Route path="/soul-oracle">
        <ProtectedRoute><SoulOracle /></ProtectedRoute>
      </Route>
      <Route path="/redistribution">
        <ProtectedRoute><Redistribution /></ProtectedRoute>
      </Route>
      <Route path="/dao">
        <ProtectedRoute><DAO /></ProtectedRoute>
      </Route>
      <Route path="/zk-simulation">
        <ProtectedRoute><ZKSimulation /></ProtectedRoute>
      </Route>
      <Route path="/blockchain-export">
        <ProtectedRoute><BlockchainExport /></ProtectedRoute>
      </Route>
      <Route path="/minting">
        <ProtectedRoute><Minting /></ProtectedRoute>
      </Route>
      <Route path="/payment">
        <ProtectedRoute><Payment /></ProtectedRoute>
      </Route>
      <Route path="/ipfs-metadata">
        <ProtectedRoute><IPFSMetadata /></ProtectedRoute>
      </Route>
      <Route path="/withdrawal-history">
        <ProtectedRoute><WithdrawalHistory /></ProtectedRoute>
      </Route>
      <Route path="/token-value">
        <ProtectedRoute><TokenValue /></ProtectedRoute>
      </Route>
      <Route path="/deposits">
        <ProtectedRoute><Deposits /></ProtectedRoute>
      </Route>
      <Route path="/treasury">
        <ProtectedRoute><Treasury /></ProtectedRoute>
      </Route>
      <Route path="/profile">
        <ProtectedRoute><Profile /></ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { data: user } = useQuery({
    queryKey: ["/api/user/me"],
    retry: false,
  });

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  // Public routes that don't require authentication
  const publicRoutes = ["/", "/login", "/story", "/soulkey"];
  const currentPath = window.location.pathname;
  const isPublicRoute = publicRoutes.some(route => currentPath === route);
  
  // Show login page if not authenticated and not on a public route
  if (!user && !isPublicRoute) {
    return (
      <>
        <Login />
        <Toaster />
      </>
    );
  }

  if (currentPath === "/login" && user) {
    // Redirect to dashboard if already logged in
    window.location.href = "/";
    return null;
  }

  // Show full app with sidebar only when authenticated
  return (
    <TooltipProvider>
      {user ? (
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
              <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <ThemeToggle />
              </header>
              <main className="flex-1 overflow-y-auto bg-background">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
      ) : (
        // For public routes without authentication, show simple layout
        <div className="min-h-screen bg-background">
          <header className="flex items-center justify-end px-6 py-3 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <ThemeToggle />
          </header>
          <main className="bg-background">
            <Router />
          </main>
        </div>
      )}
      <Toaster />
    </TooltipProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={config}>
        <AppContent />
      </WagmiProvider>
    </QueryClientProvider>
  );
}

export default App;
