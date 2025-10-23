import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Wallet, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatTokens } from "@/lib/tokenUtils";

interface WalletConnectProps {
  currentUser: { walletAddress: string; username: string; totalTokens: number } | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletConnect({ currentUser, onConnect, onDisconnect }: WalletConnectProps) {
  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!currentUser) {
    return (
      <Button
        onClick={onConnect}
        data-testid="button-connect-wallet"
        className="relative bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all duration-300"
      >
        <Wallet className="w-4 h-4 mr-2" />
        Connect Wallet
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          data-testid="button-wallet-menu"
          className="relative backdrop-blur-xl bg-card/40 border-card-border hover:shadow-[0_0_15px_rgba(139,92,246,0.2)] transition-all duration-300"
        >
          <Avatar className="w-6 h-6 mr-2">
            <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs">
              {currentUser.username.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-start mr-2">
            <span className="text-sm font-medium">{currentUser.username}</span>
            <span className="text-xs font-mono text-muted-foreground">
              {truncateAddress(currentUser.walletAddress)}
            </span>
          </div>
          <div className="ml-2 px-2 py-0.5 rounded-md bg-success/20 border border-success/30">
            <span className="text-xs font-mono font-semibold text-success">
              {formatTokens(currentUser.totalTokens)} SDT
            </span>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="backdrop-blur-xl bg-card/80 border-card-border"
        data-testid="menu-wallet-dropdown"
      >
        <DropdownMenuItem
          onClick={onDisconnect}
          data-testid="menu-item-disconnect"
          className="cursor-pointer"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
