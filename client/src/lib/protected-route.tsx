import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route, RouteComponentProps } from "wouter";
import { AlertCircle } from "lucide-react";

interface ProtectedRouteProps {
  path: string;
  component: React.ComponentType<any>;
  professorRequired?: boolean;
}

export function ProtectedRoute({ 
  path, 
  component: Component, 
  professorRequired = false 
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  return (
    <Route path={path}>
      {(params) => {
        if (isLoading) {
          return (
            <div className="flex items-center justify-center min-h-screen">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          );
        }

        // Redirect to login if not authenticated
        if (!user) {
          return <Redirect to="/auth" />;
        }

        // If professor access is required but user is not a professor
        if (professorRequired && !user.isProf) {
          return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4">
              <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
              <h1 className="text-2xl font-bold text-neutral-800 mb-2">Access Denied</h1>
              <p className="text-center text-neutral-600 mb-6 max-w-md">
                This area is restricted to professors only. If you need access, please contact your administrator.
              </p>
              <a href="/" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors">
                Return to Home
              </a>
            </div>
          );
        }

        // Otherwise, render the component
        return <Component params={params} />;
      }}
    </Route>
  );
}