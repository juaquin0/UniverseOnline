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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, LogOut, User, Settings, UserCircle, Menu, X } from "lucide-react";
import { ProfileEditDialog } from "./profile-edit-dialog";

const Header = () => {
  const [location] = useLocation();
  const { user, isLoading, logoutMutation } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  return (
    <header>
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-2">
            <Link href="/" className="flex items-center">
                <div className="flex-shrink-0">
                  <img 
                    src={UniVerseLogo} 
                    alt="Universe Online Logo" 
                    className="h-8 w-auto" 
                  />
                </div>
            </Link>

            <div className="flex items-center">
              {/* Desktop Navigation */}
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

              {/* Mobile menu button - shown for all users */}
              <div className="md:hidden mr-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-1"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5 text-neutral-600" />
                  ) : (
                    <Menu className="h-5 w-5 text-neutral-600" />
                  )}
                </Button>
              </div>

              <div className="relative flex-shrink-0">
                {isLoading ? (
                  <div className="h-8 w-8 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : user ? (
                  <UserMenu user={user} onLogout={() => logoutMutation.mutate()} isLoggingOut={logoutMutation.isPending} />
                ) : (
                  <div className="flex items-center">
                    <Link href="/auth">
                      <Button variant="default" size="sm" className="text-xs sm:text-sm px-3 sm:px-4">
                        Sign Up
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Mobile menu, show/hide based on menu state */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-gray-50 py-2 px-3 rounded-md mb-2">
              {!user ? (
                // Guest navigation options
                <Link href="/auth" 
                  className={`block py-2 px-3 rounded-md text-base font-medium ${location === '/auth' ? 'bg-primary/10 text-primary' : 'text-neutral-600 hover:bg-gray-100'}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign Up
                </Link>
              ) : user.isProf ? (
                // Professor navigation options
                <Link href="/class-enrollment" 
                  className={`block py-2 px-3 rounded-md text-base font-medium ${location === '/class-enrollment' ? 'bg-primary/10 text-primary' : 'text-neutral-600 hover:bg-gray-100'}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Classes
                </Link>
              ) : (
                // Student navigation options
                <>
                  <Link href="/" 
                    className={`block py-2 px-3 rounded-md text-base font-medium ${location === '/' ? 'bg-primary/10 text-primary' : 'text-neutral-600 hover:bg-gray-100'}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Ask a Question
                  </Link>
                  <Link href="/progress" 
                    className={`block py-2 px-3 rounded-md text-base font-medium ${location === '/progress' ? 'bg-primary/10 text-primary' : 'text-neutral-600 hover:bg-gray-100'}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Progress
                  </Link>
                  <Link href="/class-enrollment" 
                    className={`block py-2 px-3 rounded-md text-base font-medium ${location === '/class-enrollment' ? 'bg-primary/10 text-primary' : 'text-neutral-600 hover:bg-gray-100'}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Classes
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-[#E20000] py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-base md:text-lg font-medium text-white">
            Welcome to Universe Online! We are an online learning module that helps students with any chemistry-related question!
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
  // State for profile edit dialog
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  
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
      {/* Profile Edit Dialog */}
      <ProfileEditDialog 
        open={profileDialogOpen} 
        onOpenChange={setProfileDialogOpen} 
      />
      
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
          
          {/* Edit Profile option */}
          <DropdownMenuItem
            className="cursor-pointer py-2"
            onClick={() => setProfileDialogOpen(true)}
          >
            <span className="bg-blue-100 p-1 rounded mr-2">
              <UserCircle className="h-4 w-4 text-blue-600" />
            </span>
            <span>Edit Profile</span>
          </DropdownMenuItem>
          
          {/* Logout option */}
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
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="ml-2 text-sm font-medium text-neutral-700 hidden md:block">
        {displayName}
      </span>
    </div>
  );
}

export default Header;
