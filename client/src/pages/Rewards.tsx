import { useQuery } from "@tanstack/react-query";
import { TokenStats } from "@/components/TokenStats";
import { motion } from "framer-motion";
import { formatTokens } from "@/lib/tokenUtils";

interface RewardsProps {
  currentUser: { id: string; walletAddress: string; username: string; totalTokens: number } | null;
}

export default function Rewards({ currentUser }: RewardsProps) {
  const { data: rewards = [] } = useQuery({
    queryKey: ["/api/rewards", currentUser?.id],
    enabled: !!currentUser,
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <p className="text-muted-foreground">Please connect your wallet to view rewards</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            Token Rewards
          </h1>
          <p className="text-muted-foreground">
            Track your SDT earnings and engagement rewards
          </p>
        </motion.div>

        <TokenStats totalTokens={currentUser.totalTokens} rewards={rewards} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 backdrop-blur-xl bg-card/40 border border-card-border rounded-2xl p-6"
        >
          <h2 className="text-xl font-bold mb-4">How to Earn SDT</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-success/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-success">+{formatTokens(20)}</span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Create a Post</h3>
                <p className="text-sm text-muted-foreground">
                  Share your thoughts and earn tokens for every post you create
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-success/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-success">+{formatTokens(10)}</span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Receive a Like</h3>
                <p className="text-sm text-muted-foreground">
                  Get rewarded when others appreciate your content
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-success/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-success">+{formatTokens(5)}</span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Leave a Comment</h3>
                <p className="text-sm text-muted-foreground">
                  Engage in meaningful discussions and earn tokens
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-accent">+{formatTokens(2)}</span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Vote on Proposals</h3>
                <p className="text-sm text-muted-foreground">
                  Participate in governance and shape the platform's future
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
