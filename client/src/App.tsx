import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import AskQuestion from "@/pages/AskQuestion";
import BrowseQuestions from "@/pages/BrowseQuestions";
import MyProgress from "@/pages/MyProgress";
import ProfessorDashboard from "@/pages/ProfessorDashboard";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

function Router() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/ask" component={AskQuestion} />
        <Route path="/browse" component={BrowseQuestions} />
        <Route path="/progress" component={MyProgress} />
        <Route path="/professor" component={ProfessorDashboard} />
        <Route component={NotFound} />
      </Switch>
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
