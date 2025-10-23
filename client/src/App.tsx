import { Switch, Route } from "wouter";
import { useState, useEffect } from "react";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";
import Rewards from "@/pages/Rewards";
import DAO from "@/pages/DAO";
import { useToast } from "@/hooks/use-toast";

function Router({ currentUser }: { currentUser: any }) {
  return (
    <Switch>
      <Route path="/" component={() => <Home currentUser={currentUser} />} />
      <Route path="/profile" component={() => <Profile currentUser={currentUser} />} />
      <Route path="/rewards" component={() => <Rewards currentUser={currentUser} />} />
      <Route path="/dao" component={() => <DAO currentUser={currentUser} />} />
    </Switch>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    walletAddress: string;
    username: string;
    totalTokens: number;
  } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === "post_created" || message.type === "post_liked" || message.type === "comment_created") {
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      } else if (message.type === "proposal_created" || message.type === "proposal_voted") {
        queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("sdm_user");
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
    }
  }, []);

  const refreshCurrentUser = async (userId: string) => {
    try {
      const user = await fetch(`/api/users/${userId}`).then(res => res.json());
      const updatedUser = {
        id: user.id,
        walletAddress: user.walletAddress,
        username: user.username,
        totalTokens: user.totalTokens,
      };
      setCurrentUser(updatedUser);
      localStorage.setItem("sdm_user", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  const handleConnect = async () => {
    try {
      const savedWallet = localStorage.getItem("sdm_wallet");
      let mockWallet: string;
      let mockUsername: string;

      if (savedWallet) {
        const saved = JSON.parse(savedWallet);
        mockWallet = saved.address;
        mockUsername = saved.username;
      } else {
        mockWallet = `0x${Math.random().toString(16).slice(2, 42)}`;
        mockUsername = `User_${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem("sdm_wallet", JSON.stringify({ address: mockWallet, username: mockUsername }));
      }

      const user = await apiRequest<any>("POST", "/api/users", {
        walletAddress: mockWallet,
        username: mockUsername,
        bio: null,
        avatarHash: null,
        totalTokens: 0,
      });

      const userData = {
        id: user.id,
        walletAddress: user.walletAddress,
        username: user.username,
        totalTokens: user.totalTokens,
      };

      setCurrentUser(userData);
      localStorage.setItem("sdm_user", JSON.stringify(userData));

      toast({
        title: "Wallet Connected",
        description: `Welcome, ${user.username}! You've been awarded 100 SDT tokens.`,
      });
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDisconnect = () => {
    setCurrentUser(null);
    localStorage.removeItem("sdm_user");
    toast({
      title: "Wallet Disconnected",
      description: "You've been disconnected from the platform.",
    });
  };

  useEffect(() => {
    const handleRewardUpdate = () => {
      if (currentUser) {
        refreshCurrentUser(currentUser.id);
      }
    };

    window.addEventListener("sdm:reward", handleRewardUpdate);
    return () => window.removeEventListener("sdm:reward", handleRewardUpdate);
  }, [currentUser]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation
            currentUser={currentUser}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
          />
          <Router currentUser={currentUser} />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
