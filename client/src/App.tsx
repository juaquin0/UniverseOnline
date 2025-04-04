import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import AskQuestionAI from "@/pages/AskQuestionAI";
import MyProgress from "@/pages/MyProgress";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

function Router() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header />
      <div className="flex-1">
        <Switch>
          <Route path="/" component={AskQuestionAI} />
          <Route path="/ai-help" component={AskQuestionAI} />
          <Route path="/progress" component={MyProgress} />
          <Route component={NotFound} />
        </Switch>
      </div>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
