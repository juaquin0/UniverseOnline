import { Link, useLocation } from "wouter";
import { useState } from "react";
import ChemLogo from "./ChemLogo";
import UniVerseLogo from "@/assets/UniVerseAIOnlinev2.png";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Loader2, LogOut, User } from "lucide-react";

const Header = () => {
  const [location] = useLocation();
  const { user, isLoading, logoutMutation } = useAuth();
  
  return (
    <header>
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="flex items-center">
                <div className="flex-shrink-0">
                  <img 
                    src={UniVerseLogo} 
                    alt="UniVerseAI Online Logo" 
                    className="h-10" 
                  />
                </div>
            </Link>

            <div className="flex items-center">
              <div className="hidden md:block">
                {user && user.isProf ? (
                  /* Professor view - only show Classes tab */
                  <Link href="/class-enrollment" className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${location === '/class-enrollment' ? 'text-primary font-semibold' : 'text-neutral-600 hover:text-neutral-800'}`}>
                    Classes
                  </Link>
                ) : (
                  /* Student view - show all tabs */
                  <>
                    <Link href="/" className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${location === '/' ? 'text-primary font-semibold' : 'text-neutral-600 hover:text-neutral-800'}`}>
                      Ask a Question
                    </Link>
                    <Link href="/progress" className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${location === '/progress' ? 'text-primary font-semibold' : 'text-neutral-600 hover:text-neutral-800'}`}>
                      My Progress
                    </Link>
                    <Link href="/class-enrollment" className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${location === '/class-enrollment' ? 'text-primary font-semibold' : 'text-neutral-600 hover:text-neutral-800'}`}>
                      Classes
                    </Link>
                  </>
                )}
              </div>

              <div className="ml-4 relative flex-shrink-0">
                {isLoading ? (
                  <div className="h-8 w-8 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : user ? (
                  <UserMenu user={user} onLogout={() => logoutMutation.mutate()} isLoggingOut={logoutMutation.isPending} />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link href="/auth">
                      <Button variant="ghost" size="sm">
                        Log In
                      </Button>
                    </Link>
                    <Link href="/auth">
                      <Button variant="default" size="sm">
                        Sign Up
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-primary/10 to-primary/20 py-4 border-y border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-lg font-medium text-neutral-800">
            Welcome to UniVerseAI Online! We are an online learning module that helps students with any chemistry-related question!
          </p>
        </div>
      </div>
    </header>
  );
};

interface UserMenuProps {
  user: {
    username: string;
    firstName?: string | null;
    lastName?: string | null;
    fullName?: string | null; // Keep for backwards compatibility
    email?: string;
    isProf?: boolean;
  };
  onLogout: () => void;
  isLoggingOut: boolean;
}

function UserMenu({ user, onLogout, isLoggingOut }: UserMenuProps) {
  // Get initials from first and last name if available, otherwise use username
  const getInitials = () => {
    // First priority: Use firstName and lastName
    if (user.firstName && user.lastName) {
      return (user.firstName[0] + user.lastName[0]).toUpperCase();
    }
    
    // Second priority: Use fullName (for backward compatibility)
    if (user.fullName) {
      const nameParts = user.fullName.split(' ');
      if (nameParts.length >= 2) {
        return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
      }
      return user.fullName.substring(0, 2).toUpperCase();
    }
    
    // Fallback to username
    return user.username.substring(0, 2).toUpperCase();
  };
  
  // Generate display name from first and last name if available, otherwise use fullName or username
  const getDisplayName = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.fullName || user.username;
  };
  
  const initials = getInitials();
  const displayName = getDisplayName();
  
  return (
    <div className="flex items-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full border-2 border-primary hover:border-primary/80">
            <div className="rounded-full bg-primary text-white flex items-center justify-center w-full h-full shadow">
              <span className="text-sm font-bold">{initials}</span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64" align="end" forceMount>
          <DropdownMenuLabel className="font-normal py-3">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center">
                <span className="text-sm font-bold">{initials}</span>
              </div>
              <div className="flex flex-col">
                <p className="text-sm font-medium leading-none">{displayName}</p>
                <p className="text-xs leading-normal text-muted-foreground mt-1">
                  {user.email || user.username}
                </p>
                {user.isProf && (
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 mt-1">
                    Professor
                  </span>
                )}
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {user.isProf ? (
            /* Professor view - only show Classes option */
            <DropdownMenuItem asChild>
              <Link href="/class-enrollment" className="flex w-full cursor-pointer items-center py-2">
                  <span className="bg-primary/10 p-1 rounded mr-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  </span>
                  <span>Classes</span>
              </Link>
            </DropdownMenuItem>
          ) : (
            /* Student view - show all options */
            <>
              <DropdownMenuItem asChild>
                <Link href="/" className="flex w-full cursor-pointer items-center py-2">
                    <span className="bg-primary/10 p-1 rounded mr-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M9.31 9.31 5.438 13.18a1.5 1.5 0 0 0 0 2.122l5.263 5.262a1.5 1.5 0 0 0 2.121 0l5.263-5.262a1.5 1.5 0 0 0 0-2.121l-3.878-3.875"/><path d="m9.31 15.19 5.38-5.38M15 9h.01V9H15ZM9 15h.01V15H9Z"/></svg>
                    </span>
                    <span>Ask a Question</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/progress" className="flex w-full cursor-pointer items-center py-2">
                    <span className="bg-primary/10 p-1 rounded mr-2">
                      <User className="h-4 w-4 text-primary" />
                    </span>
                    <span>My Progress</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/class-enrollment" className="flex w-full cursor-pointer items-center py-2">
                    <span className="bg-primary/10 p-1 rounded mr-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                    </span>
                    <span>Classes</span>
                </Link>
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer py-2"
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <>
                <span className="bg-primary/10 p-1 rounded mr-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </span>
                <span>Logging out...</span>
              </>
            ) : (
              <>
                <span className="bg-red-100 p-1 rounded mr-2">
                  <LogOut className="h-4 w-4 text-red-600" />
                </span>
                <span>Log out</span>
              </>
            )}
          </DropdownMenuItem>
          
          {/* Professor dashboard removed */}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="ml-2 text-sm font-medium text-neutral-700 hidden md:block">
        {displayName}
      </span>
    </div>
  );
}

export default Header;
