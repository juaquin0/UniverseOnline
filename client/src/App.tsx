import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import AskQuestion from "@/pages/AskQuestion";
import AskQuestionAI from "@/pages/AskQuestionAI";
import BrowseQuestions from "@/pages/BrowseQuestions";
import MyProgress from "@/pages/MyProgress";
import ProfessorDashboard from "@/pages/ProfessorDashboard";
import ClassEnrollment from "@/pages/ClassEnrollment";
import ClassDetails from "@/pages/ClassDetails";
import ChemistryQuiz from "@/pages/ChemistryQuiz";
import ChemistryQuizApp from "@/pages/ChemistryQuizApp";
import AuthPage from "@/pages/auth-page";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/hooks/use-auth";

import React from "react";

import { ProtectedRoute } from "@/lib/protected-route";

function Router() {
  // Using the AI-powered question interface as the main component
  return (
    <Switch>
      <Route path="/" component={AskQuestionAI} />
      <Route path="/ai-help" component={AskQuestionAI} />
      <ProtectedRoute path="/progress" component={MyProgress} />
      <ProtectedRoute 
        path="/professor-dashboard" 
        component={ProfessorDashboard} 
        professorRequired={true}
      />
      <ProtectedRoute path="/class-enrollment" component={ClassEnrollment} />
      <ProtectedRoute 
        path="/class/:id" 
        component={ClassDetails}
        professorRequired={true}
      />
      <Route path="/auth" component={AuthPage} />
      <Route path="/quiz-app" component={ChemistryQuizApp} />
      <Route path="/original-app" component={OriginalAppLayout} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Wrapper for the original app layout with header and footer
function OriginalAppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header />
      <Switch>
        <Route path="/original-app" component={Home} />
        <Route path="/original-app/ask" component={AskQuestion} />
        <Route path="/original-app/browse" component={BrowseQuestions} />
        <Route path="/original-app/progress" component={MyProgress} />
        <Route path="/original-app/professor" component={ProfessorDashboard} />
        <Route path="/original-app/quiz" component={ChemistryQuiz} />
        <Route component={NotFound} />
      </Switch>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
