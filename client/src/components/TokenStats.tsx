import { Coins, TrendingUp, Award, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { formatTokens } from "@/lib/tokenUtils";

interface TokenStatsProps {
  totalTokens: number;
  rewards: Array<{
    id: string;
    amount: number;
    reason: string;
    createdAt: Date;
  }>;
}

export function TokenStats({ totalTokens, rewards }: TokenStatsProps) {
  const recentRewards = rewards.slice(0, 5);
  const todayRewards = rewards.filter(
    (r) =>
      new Date(r.createdAt).toDateString() === new Date().toDateString()
  );
  const todayTotal = todayRewards.reduce((sum, r) => sum + r.amount, 0);

  const stats = [
    {
      title: "Total Balance",
      value: `${formatTokens(totalTokens)} SDT`,
      icon: Coins,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Today's Earnings",
      value: `+${formatTokens(todayTotal)} SDT`,
      icon: TrendingUp,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Total Rewards",
      value: rewards.length,
      icon: Award,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className="backdrop-blur-xl bg-card/40 border-card-border hover:shadow-[0_0_20px_rgba(139,92,246,0.1)] transition-all duration-300"
                data-testid={`card-stat-${stat.title.toLowerCase().replace(/['\s]/g, '-')}`}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold font-mono"
                    data-testid={`text-stat-${stat.title.toLowerCase().replace(/['\s]/g, '-')}`}
                  >
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card className="backdrop-blur-xl bg-card/40 border-card-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3" data-testid="list-recent-rewards">
            {recentRewards.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Start earning tokens by creating posts and engaging with the community!
              </p>
            ) : (
              recentRewards.map((reward, index) => (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-lg backdrop-blur-xl bg-background/40 border border-border"
                  data-testid={`item-reward-${reward.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center">
                      <Coins className="w-4 h-4 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-medium" data-testid={`text-reason-${reward.id}`}>
                        {reward.reason}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(reward.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-sm font-mono font-semibold text-success"
                    data-testid={`text-amount-${reward.id}`}
                  >
                    +{formatTokens(reward.amount)} SDT
                  </span>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
