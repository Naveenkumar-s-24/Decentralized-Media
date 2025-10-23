import { useState } from "react";
import { X, Image, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { motion } from "framer-motion";

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (content: string, imageUrl?: string) => void;
  isSubmitting?: boolean;
}

export function CreatePostModal({ open, onClose, onSubmit, isSubmitting }: CreatePostModalProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit(content, imageUrl || undefined);
      setContent("");
      setImageUrl("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="backdrop-blur-xl bg-card/80 border border-card-border max-w-2xl"
        data-testid="modal-create-post"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            Create Post
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <Textarea
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[150px] resize-none backdrop-blur-xl bg-background/40 border-border text-base"
            data-testid="input-post-content"
          />

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Image URL (optional)</label>
            <div className="relative">
              <Image className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-md backdrop-blur-xl bg-background/40 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                data-testid="input-image-url"
              />
            </div>
          </div>

          {imageUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative rounded-xl overflow-hidden"
            >
              <img
                src={imageUrl}
                alt="Preview"
                className="w-full h-48 object-cover"
                onError={() => setImageUrl("")}
              />
            </motion.div>
          )}

          <div className="flex items-center justify-between p-4 backdrop-blur-xl bg-muted/20 rounded-lg border border-muted/30">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm text-muted-foreground">
                Post will be stored on IPFS
              </span>
            </div>
            <span className="text-sm font-mono text-success">+2 SDT Reward</span>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-post"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!content.trim() || isSubmitting}
              className="flex-1 bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
              data-testid="button-submit-post"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/20 border-t-primary-foreground rounded-full animate-spin mr-2" />
                  Posting...
                </>
              ) : (
                "Post to Blockchain"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
