import { Link, useLocation } from "wouter";

interface NavigationTabProps {
  activeTab: string;
}

const NavigationTab: React.FC<NavigationTabProps> = ({ activeTab }) => {
  const [location] = useLocation();

  const tabs = [
    { name: "Ask a Question", href: "/ask" },
    { name: "Browse Questions", href: "/browse" },
    { name: "My Progress", href: "/progress" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="border-b border-neutral-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = tab.name === activeTab;
            return (
              <div key={tab.name}>
                <Link 
                  href={tab.href}
                  className={`${
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300"
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm inline-block`}
                >
                  {tab.name}
                </Link>
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default NavigationTab;
