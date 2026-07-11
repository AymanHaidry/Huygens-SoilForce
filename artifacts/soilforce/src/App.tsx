import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/layout";
import { ProtectedRoute } from "@/components/protected-route";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import Dashboard from "@/pages/dashboard";
import Stations from "@/pages/stations";
import StationDetail from "@/pages/station-detail";
import Network from "@/pages/network";
import Settings from "@/pages/settings";
import InstitutionMembers from "@/pages/institution-members";

import DataExplorer from "@/pages/data-explorer";
import Docs from "@/pages/docs";
import DocsSetup from "@/pages/docs-setup";
import DocsFirmware from "@/pages/docs-firmware";
import DocsApi from "@/pages/docs-api";
import DocsHardware from "@/pages/docs-hardware";
import Store from "@/pages/store";
import Investors from "@/pages/investors";
import Support from "@/pages/support";
import Contact from "@/pages/contact";
import Legal from "@/pages/legal";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        
        <Route path="/data" component={DataExplorer} />
        <Route path="/docs" component={Docs} />
        <Route path="/docs/setup" component={DocsSetup} />
        <Route path="/docs/firmware" component={DocsFirmware} />
        <Route path="/docs/api" component={DocsApi} />
        <Route path="/docs/hardware" component={DocsHardware} />
        <Route path="/store" component={Store} />
        <Route path="/investors" component={Investors} />
        <Route path="/support" component={Support} />
        <Route path="/contact" component={Contact} />
        
        <Route path="/legal/terms" component={Legal} />
        <Route path="/legal/privacy" component={Legal} />
        <Route path="/legal/data-license" component={Legal} />
        
        <Route path="/dashboard">
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        </Route>
        
        <Route path="/stations">
          <ProtectedRoute>
            <Stations />
          </ProtectedRoute>
        </Route>
        
        <Route path="/stations/:id">
          <ProtectedRoute>
            <StationDetail />
          </ProtectedRoute>
        </Route>
        
        <Route path="/network">
          <ProtectedRoute>
            <Network />
          </ProtectedRoute>
        </Route>
        
        <Route path="/institution/members">
          <ProtectedRoute>
            <InstitutionMembers />
          </ProtectedRoute>
        </Route>
        
        <Route path="/settings">
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
