import { Link, useLocation } from "wouter";
import ChemLogo from "./ChemLogo";
import UniVerseLogo from "@/assets/UniVerseAIOnlinev2.png";

const Header = () => {
  const [location] = useLocation();
  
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
                <Link href="/resource">
                  <a className="ml-4 px-3 py-2 rounded-md text-sm font-medium text-neutral-600 hover:text-neutral-800">
                    Resources
                  </a>
                </Link>
                <Link href="/help">
                  <a className="ml-4 px-3 py-2 rounded-md text-sm font-medium text-neutral-600 hover:text-neutral-800">
                    Help
                  </a>
                </Link>
              </div>

              <div className="ml-4 relative flex-shrink-0">
                <div className="flex items-center">
                  <button
                    type="button"
                    className="bg-white rounded-full flex text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                    id="user-menu-button"
                  >
                    <span className="sr-only">Open user menu</span>
                    <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center">
                      <span className="text-sm font-medium">JS</span>
                    </div>
                  </button>
                  <span className="ml-2 text-sm font-medium text-neutral-700 hidden md:block">
                    John Student
                  </span>
                </div>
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

export default Header;
