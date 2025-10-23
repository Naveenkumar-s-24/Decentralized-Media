import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { CreatePostModal } from "@/components/CreatePostModal";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface HomeProps {
  currentUser: { id: string; walletAddress: string; username: string; totalTokens: number } | null;
}

export default function Home({ currentUser }: HomeProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { toast } = useToast();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/posts"],
    enabled: !!currentUser,
  });

  const createPostMutation = useMutation({
    mutationFn: async ({ content, imageUrl }: { content: string; imageUrl?: string }) => {
      return apiRequest("POST", "/api/posts", {
        authorId: currentUser!.id,
        content,
        imageUrl: imageUrl || null,
        contentHash: "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rewards", currentUser!.id] });
      window.dispatchEvent(new Event("sdm:reward"));
      toast({
        title: "Post Created",
        description: "Your post has been published! +2 SDT earned.",
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      return apiRequest("POST", `/api/posts/${postId}/like`, {
        userId: currentUser!.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      window.dispatchEvent(new Event("sdm:reward"));
      toast({
        title: "Post Liked",
        description: "The author earned +1 SDT!",
      });
    },
    onError: () => {
      toast({
        title: "Already Liked",
        description: "You've already liked this post.",
        variant: "destructive",
      });
    },
  });

  const handleLike = (postId: string) => {
    if (!currentUser) return;
    likeMutation.mutate(postId);
  };

  const handleComment = (postId: string) => {
    toast({
      title: "Coming Soon",
      description: "Comment feature will be available soon!",
    });
  };

  const handleTip = (postId: string) => {
    toast({
      title: "Coming Soon",
      description: "Tipping feature will be available soon!",
    });
  };

  const handleCreatePost = (content: string, imageUrl?: string) => {
    createPostMutation.mutate({ content, imageUrl });
    setIsCreateModalOpen(false);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 max-w-md mx-auto px-4"
        >
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-2xl blur-2xl opacity-50" />
            <div className="relative bg-gradient-to-br from-primary to-accent p-8 rounded-2xl">
              <svg
                className="w-20 h-20 text-primary-foreground mx-auto"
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

          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Welcome to SDM
          </h1>
          <p className="text-muted-foreground text-lg">
            The decentralized social network of the future. Connect your wallet to get started.
          </p>

          <div className="grid gap-4 text-left backdrop-blur-xl bg-card/40 border border-card-border rounded-xl p-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-success" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Earn SDT Tokens</h3>
                <p className="text-sm text-muted-foreground">
                  Get rewarded for creating posts, likes, and engagement
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Community Governance</h3>
                <p className="text-sm text-muted-foreground">
                  Vote on proposals and shape the platform's future
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Decentralized Storage</h3>
                <p className="text-sm text-muted-foreground">
                  Your content is stored on IPFS, not controlled by corporations
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"
          >
            Feed
          </motion.h1>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
            data-testid="button-create-post"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Post
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 backdrop-blur-xl bg-card/40 border border-card-border rounded-2xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mx-auto mb-4 flex items-center justify-center">
              <Plus className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No posts yet</h3>
            <p className="text-muted-foreground mb-6">
              Be the first to share something with the community!
            </p>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gradient-to-r from-primary to-accent"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Post
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-6" data-testid="list-posts">
            {posts.map((post: any) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onComment={handleComment}
                onTip={handleTip}
                currentUserId={currentUser.id}
              />
            ))}
          </div>
        )}

        <CreatePostModal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreatePost}
          isSubmitting={createPostMutation.isPending}
        />
      </div>
    </div>
  );
}
