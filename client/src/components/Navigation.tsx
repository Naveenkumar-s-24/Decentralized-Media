import { Link, useLocation } from "wouter";
import { WalletConnect } from "./WalletConnect";
import { Home, Vote, User, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavigationProps {
  currentUser: { walletAddress: string; username: string; totalTokens: number } | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function Navigation({ currentUser, onConnect, onDisconnect }: NavigationProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Feed" },
    { path: "/rewards", icon: Coins, label: "Rewards" },
    { path: "/dao", icon: Vote, label: "DAO" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/60 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div
                data-testid="link-home"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-lg blur-md opacity-50" />
                  <div className="relative bg-gradient-to-br from-primary to-accent p-2 rounded-lg">
                    <svg
                      className="w-6 h-6 text-primary-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    SDM
                  </div>
                  <div className="text-[10px] text-muted-foreground tracking-wider">
                    DECENTRALIZED
                  </div>
                </div>
              </div>
            </Link>

            {currentUser && (
              <div className="hidden md:flex items-center gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.path;
                  return (
                    <div key={item.path}>
                      <Link href={item.path}>
                        <Button
                          variant={isActive ? "secondary" : "ghost"}
                          size="sm"
                          data-testid={`link-${item.label.toLowerCase()}`}
                          className={
                            isActive
                              ? "backdrop-blur-xl bg-card/60 border border-primary/30 shadow-[0_0_10px_rgba(139,92,246,0.2)]"
                              : ""
                          }
                        >
                          <Icon className="w-4 h-4 mr-2" />
                          {item.label}
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <WalletConnect
            currentUser={currentUser}
            onConnect={onConnect}
            onDisconnect={onDisconnect}
          />
        </div>
      </div>
    </nav>
  );
}
