import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { Loader2 } from "lucide-react";
const NotFound = lazy(() => import("@/pages/NotFound"));
const appPaths =
  /^\/(?:discover|roadmap|learn|projects|hackathons|internships|jobs|resume|interview|mentor|profile)?$/;
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Toaster position="bottom-right" />
          <Suspense
            fallback={
              <div className="empty-state">
                <Loader2 className="spin" />
              </div>
            }
          >
            <Switch>
              <Route path={appPaths} component={Home} />
              <Route path="/404" component={NotFound} />
              <Route component={NotFound} />
            </Switch>
          </Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
export default App;
