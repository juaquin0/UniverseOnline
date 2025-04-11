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
            <Link href="/">
              <a className="flex items-center">
                <div className="flex-shrink-0">
                  <img 
                    src={UniVerseLogo} 
                    alt="UniVerseAI Online Logo" 
                    className="h-10" 
                  />
                </div>
              </a>
            </Link>

            <div className="flex items-center">
              <div className="hidden md:block">
                <Link href="/">
                  <a className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${location === '/' ? 'text-primary font-semibold' : 'text-neutral-600 hover:text-neutral-800'}`}>
                    Ask AI
                  </a>
                </Link>
                <Link href="/progress">
                  <a className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${location === '/progress' ? 'text-primary font-semibold' : 'text-neutral-600 hover:text-neutral-800'}`}>
                    My Progress
                  </a>
                </Link>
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
            Welcome to UniVerse Online! We are an online learning module that helps students with any chemistry-related question!
          </p>
        </div>
      </div>
    </header>
  );
};

interface UserMenuProps {
  user: {
    username: string;
    fullName?: string | null;
    isProf?: boolean;
  };
  onLogout: () => void;
  isLoggingOut: boolean;
}

function UserMenu({ user, onLogout, isLoggingOut }: UserMenuProps) {
  const initials = user.username.substring(0, 2).toUpperCase();
  const displayName = user.fullName || user.username;
  
  return (
    <div className="flex items-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <div className="rounded-full bg-primary text-white flex items-center justify-center w-full h-full">
              <span className="text-sm font-medium">{initials}</span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{displayName}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {user.username}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/progress">
              <a className="flex w-full cursor-pointer items-center">
                <User className="mr-2 h-4 w-4" />
                <span>My Progress</span>
              </a>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <span>Logging out...</span>
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="ml-2 text-sm font-medium text-neutral-700 hidden md:block">
        {displayName}
      </span>
    </div>
  );
}

export default Header;
