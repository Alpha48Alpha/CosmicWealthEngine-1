import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { config } from "@/lib/wagmi-config";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import Dashboard from "@/pages/dashboard";
import SoulOracle from "@/pages/soul-oracle";
import Redistribution from "@/pages/redistribution";
import DAO from "@/pages/dao";
import Profile from "@/pages/profile";
import ZKSimulation from "@/pages/zk-simulation";
import BlockchainExport from "@/pages/blockchain-export";
import IPFSMetadata from "@/pages/ipfs-metadata";
import WithdrawalHistory from "@/pages/withdrawal-history";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/soul-oracle" component={SoulOracle} />
      <Route path="/redistribution" component={Redistribution} />
      <Route path="/dao" component={DAO} />
      <Route path="/zk-simulation" component={ZKSimulation} />
      <Route path="/blockchain-export" component={BlockchainExport} />
      <Route path="/ipfs-metadata" component={IPFSMetadata} />
      <Route path="/withdrawal-history" component={WithdrawalHistory} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={config}>
        <TooltipProvider>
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
          <Toaster />
        </TooltipProvider>
      </WagmiProvider>
    </QueryClientProvider>
  );
}

export default App;
