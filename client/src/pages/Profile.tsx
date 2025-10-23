import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PostCard } from "@/components/PostCard";
import { Coins, FileText, Award, TrendingUp, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { formatTokens } from "@/lib/tokenUtils";

interface ProfileProps {
  currentUser: { id: string; walletAddress: string; username: string; totalTokens: number } | null;
}

export default function Profile({ currentUser }: ProfileProps) {
  const { toast } = useToast();

  const { data: userPosts = [], isLoading: isLoadingPosts } = useQuery({
    queryKey: ["/api/posts", currentUser?.id],
    queryFn: () => fetch(`/api/posts/${currentUser!.id}/user`).then(res => res.json()),
    enabled: !!currentUser,
  });

  const { data: rewards = [] } = useQuery({
    queryKey: ["/api/rewards", currentUser?.id],
    enabled: !!currentUser,
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <p className="text-muted-foreground">Please connect your wallet to view profile</p>
      </div>
    );
  }

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const stats = [
    { label: "Posts", value: userPosts.length, icon: FileText },
    { label: "Total Tokens", value: `${formatTokens(currentUser.totalTokens)} SDT`, icon: Coins },
    { label: "Rewards Earned", value: rewards.length, icon: Award },
    { label: "Engagement Rate", value: "87%", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="backdrop-blur-xl bg-card/40 border-card-border overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20" />
            <CardContent className="relative pt-0 pb-6">
              <div className="flex flex-col md:flex-row md:items-end gap-6 -mt-16">
                <Avatar className="w-32 h-32 ring-4 ring-background">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-4xl">
                    {currentUser.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 md:mb-4">
                  <h1
                    className="text-3xl font-bold mb-2"
                    data-testid="text-profile-username"
                  >
                    {currentUser.username}
                  </h1>
                  <p
                    className="text-sm font-mono text-muted-foreground mb-4"
                    data-testid="text-profile-wallet"
                  >
                    {truncateAddress(currentUser.walletAddress)}
                  </p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {stats.map((stat, index) => {
                      const Icon = stat.icon;
                      return (
                        <div
                          key={stat.label}
                          className="backdrop-blur-xl bg-background/40 border border-border rounded-lg p-3"
                          data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {stat.label}
                            </span>
                          </div>
                          <p className="text-lg font-bold font-mono">{stat.value}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList className="backdrop-blur-xl bg-card/40 border border-card-border">
            <TabsTrigger value="posts" data-testid="tab-posts">
              Posts
            </TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity">
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-6">
            {isLoadingPosts ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : userPosts.length === 0 ? (
              <Card className="backdrop-blur-xl bg-card/40 border-card-border p-12 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No posts yet</h3>
                <p className="text-muted-foreground">
                  Start creating content to build your profile
                </p>
              </Card>
            ) : (
              <div className="space-y-6" data-testid="list-profile-posts">
                {userPosts.map((post: any) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={() => toast({ title: "Like", description: "Post liked!" })}
                    onComment={() => toast({ title: "Comment", description: "Coming soon!" })}
                    onTip={() => toast({ title: "Tip", description: "Coming soon!" })}
                    currentUserId={currentUser.id}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            {rewards.length === 0 ? (
              <Card className="backdrop-blur-xl bg-card/40 border-card-border p-12 text-center">
                <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No activity yet</h3>
                <p className="text-muted-foreground">
                  Start engaging with the community to earn rewards
                </p>
              </Card>
            ) : (
              <div className="space-y-3" data-testid="list-profile-activity">
                {rewards.map((reward: any) => (
                  <Card
                    key={reward.id}
                    className="backdrop-blur-xl bg-card/40 border-card-border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-success/20 flex items-center justify-center">
                          <Coins className="w-5 h-5 text-success" />
                        </div>
                        <div>
                          <p className="font-medium">{reward.reason}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(reward.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="text-lg font-mono font-semibold text-success">
                        +{formatTokens(reward.amount)} SDT
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
