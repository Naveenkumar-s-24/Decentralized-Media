import { useState } from "react";
import { Heart, MessageCircle, Send, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface PostCardProps {
  post: {
    id: string;
    author: {
      username: string;
      walletAddress: string;
    };
    content: string;
    imageUrl?: string;
    likes: number;
    commentsCount: number;
    contentHash: string;
    createdAt: Date;
    isLiked?: boolean;
  };
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onTip: (postId: string) => void;
  currentUserId?: string;
}

export function PostCard({ post, onLike, onComment, onTip, currentUserId }: PostCardProps) {
  const [showReward, setShowReward] = useState(false);
  const [localLikes, setLocalLikes] = useState(post.likes);
  const [isLiked, setIsLiked] = useState(post.isLiked || false);

  const handleLike = () => {
    if (!currentUserId) return;
    
    setIsLiked(!isLiked);
    setLocalLikes(isLiked ? localLikes - 1 : localLikes + 1);
    
    if (!isLiked) {
      setShowReward(true);
      setTimeout(() => setShowReward(false), 2000);
    }
    
    onLike(post.id);
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid={`card-post-${post.id}`}
      className="relative backdrop-blur-xl bg-card/40 border border-card-border rounded-2xl p-6 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)] transition-all duration-300"
    >
      <AnimatePresence>
        {showReward && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 0 }}
            animate={{ opacity: 1, scale: 1, y: -10 }}
            exit={{ opacity: 0, scale: 0.5, y: -20 }}
            className="absolute top-4 right-4 z-10"
          >
            <Badge className="bg-success/20 border border-success/40 text-success shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <Coins className="w-3 h-3 mr-1" />
              +1 SDT
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-start gap-4">
        <Avatar className="w-12 h-12 ring-2 ring-primary/20">
          <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground">
            {post.author.username.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3
              className="font-semibold text-foreground"
              data-testid={`text-username-${post.id}`}
            >
              {post.author.username}
            </h3>
            <span
              className="text-xs font-mono text-muted-foreground"
              data-testid={`text-wallet-${post.id}`}
            >
              {truncateAddress(post.author.walletAddress)}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>
          </div>

          <p className="text-foreground mb-4 whitespace-pre-wrap" data-testid={`text-content-${post.id}`}>
            {post.content}
          </p>

          {post.imageUrl && (
            <div className="mb-4 rounded-xl overflow-hidden">
              <img
                src={post.imageUrl}
                alt="Post content"
                className="w-full h-auto object-cover"
                data-testid={`img-post-${post.id}`}
              />
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Badge
              variant="outline"
              className="font-mono bg-muted/20 border-muted/30"
              data-testid={`text-hash-${post.id}`}
            >
              {post.contentHash.slice(0, 16)}...
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              data-testid={`button-like-${post.id}`}
              className={`hover-elevate active-elevate-2 ${
                isLiked ? "text-destructive" : ""
              }`}
              disabled={!currentUserId}
            >
              <Heart className={`w-4 h-4 mr-1 ${isLiked ? "fill-current" : ""}`} />
              <span data-testid={`text-likes-${post.id}`}>{localLikes}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onComment(post.id)}
              data-testid={`button-comment-${post.id}`}
              className="hover-elevate active-elevate-2"
              disabled={!currentUserId}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              <span>{post.commentsCount}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTip(post.id)}
              data-testid={`button-tip-${post.id}`}
              className="hover-elevate active-elevate-2 text-accent"
              disabled={!currentUserId}
            >
              <Coins className="w-4 h-4 mr-1" />
              Tip
            </Button>

            <div className="flex-1" />

            <Button
              variant="ghost"
              size="sm"
              data-testid={`button-share-${post.id}`}
              className="hover-elevate active-elevate-2"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
