import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DAOProposal } from "@/components/DAOProposal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Plus, Vote, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DAOProps {
  currentUser: { id: string; walletAddress: string; username: string; totalTokens: number } | null;
}

export default function DAO({ currentUser }: DAOProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  const { data: proposals = [], isLoading } = useQuery({
    queryKey: ["/api/proposals"],
    enabled: !!currentUser,
  });

  const createProposalMutation = useMutation({
    mutationFn: async () => {
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 7);
      
      return apiRequest("POST", "/api/proposals", {
        proposerId: currentUser!.id,
        title,
        description,
        deadline: deadline.toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      setTitle("");
      setDescription("");
      setIsCreateModalOpen(false);
      toast({
        title: "Proposal Created",
        description: "Your proposal has been submitted to the DAO!",
      });
    },
  });

  const voteMutation = useMutation({
    mutationFn: async ({ proposalId, vote }: { proposalId: string; vote: boolean }) => {
      return apiRequest("POST", `/api/proposals/${proposalId}/vote`, {
        userId: currentUser!.id,
        vote,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rewards", currentUser!.id] });
      window.dispatchEvent(new Event("sdm:reward"));
      toast({
        title: "Vote Recorded",
        description: "Your vote has been recorded! +0.2 SDT earned.",
      });
    },
    onError: () => {
      toast({
        title: "Already Voted",
        description: "You've already voted on this proposal.",
        variant: "destructive",
      });
    },
  });

  const handleVote = (proposalId: string, vote: boolean) => {
    voteMutation.mutate({ proposalId, vote });
  };

  const handleCreateProposal = () => {
    if (!title.trim() || !description.trim()) return;
    createProposalMutation.mutate();
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <p className="text-muted-foreground">Please connect your wallet to view DAO</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
              DAO Governance
            </h1>
            <p className="text-muted-foreground">
              Vote on proposals and shape the future of the platform
            </p>
          </motion.div>

          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
            data-testid="button-create-proposal"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Proposal
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 backdrop-blur-xl bg-card/40 border border-card-border rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Vote className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Your Voting Power</h3>
              <p className="text-2xl font-mono font-bold text-primary">
                {(currentUser.totalTokens / 10).toFixed(1)} SDT
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Voting power is proportional to your token balance
              </p>
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : proposals.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 backdrop-blur-xl bg-card/40 border border-card-border rounded-2xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mx-auto mb-4 flex items-center justify-center">
              <Vote className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No active proposals</h3>
            <p className="text-muted-foreground mb-6">
              Be the first to create a proposal and start shaping the platform
            </p>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gradient-to-r from-primary to-accent"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create First Proposal
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-6" data-testid="list-proposals">
            {proposals.map((proposal: any) => (
              <DAOProposal
                key={proposal.id}
                proposal={proposal}
                onVote={handleVote}
                currentUserId={currentUser.id}
              />
            ))}
          </div>
        )}

        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogContent
            className="backdrop-blur-xl bg-card/80 border border-card-border max-w-2xl"
            data-testid="modal-create-proposal"
          >
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Vote className="w-5 h-5 text-primary-foreground" />
                </div>
                Create Proposal
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  placeholder="Enter proposal title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="backdrop-blur-xl bg-background/40 border-border"
                  data-testid="input-proposal-title"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  placeholder="Describe your proposal in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[150px] resize-none backdrop-blur-xl bg-background/40 border-border"
                  data-testid="input-proposal-description"
                />
              </div>

              <div className="flex items-center justify-between p-4 backdrop-blur-xl bg-muted/20 rounded-lg border border-muted/30">
                <span className="text-sm text-muted-foreground">
                  Voting period: 7 days
                </span>
                <span className="text-sm font-mono text-muted-foreground">
                  Quorum: 100 votes
                </span>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1"
                  data-testid="button-cancel-proposal"
                  disabled={createProposalMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateProposal}
                  disabled={!title.trim() || !description.trim() || createProposalMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                  data-testid="button-submit-proposal"
                >
                  {createProposalMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Submit Proposal"
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
