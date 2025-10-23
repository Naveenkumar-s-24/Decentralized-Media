import { useState, useMemo, useCallback } from "react";
import { ThumbsUp, ThumbsDown, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

interface Proposer {
  username: string;
  walletAddress: string;
}

interface Proposal {
  id: string;
  title: string;
  description: string;
  proposer: Proposer;
  votesFor: number;
  votesAgainst: number;
  deadline: string | Date;
  status: "active" | "passed" | "rejected" | "expired";
  userVote?: boolean | null;
}

interface DAOProposalProps {
  proposal: Proposal;
  onVote: (proposalId: string, vote: boolean) => void;
  currentUserId?: string;
}

const STATUS_COLORS: Record<Proposal["status"], string> = {
  active: "bg-success/20 text-success border-success/30",
  passed: "bg-success/20 text-success border-success/30",
  rejected: "bg-destructive/20 text-destructive border-destructive/30",
  expired: "bg-muted/20 text-muted-foreground border-muted/30",
};

export function DAOProposal({ proposal, onVote, currentUserId }: DAOProposalProps) {
  const [hasVoted, setHasVoted] = useState(() => 
    proposal.userVote !== undefined && proposal.userVote !== null
  );

  const { totalVotes, forPercentage, againstPercentage, isExpired, formattedDeadline } = useMemo(() => {
    const total = Math.max(0, proposal.votesFor + proposal.votesAgainst);
    const deadlineDate = new Date(proposal.deadline);
    
    if (isNaN(deadlineDate.getTime())) {
      console.warn(`Invalid deadline for proposal ${proposal.id}:`, proposal.deadline);
      return {
        totalVotes: total,
        forPercentage: 0,
        againstPercentage: 0,
        isExpired: false,
        formattedDeadline: 'Invalid date',
      };
    }
    
    return {
      totalVotes: total,
      forPercentage: total > 0 ? Math.round((proposal.votesFor / total) * 1000) / 10 : 0,
      againstPercentage: total > 0 ? Math.round((proposal.votesAgainst / total) * 1000) / 10 : 0,
      isExpired: deadlineDate.getTime() < Date.now(),
      formattedDeadline: formatDistanceToNow(deadlineDate, { addSuffix: true }),
    };
  }, [proposal.votesFor, proposal.votesAgainst, proposal.deadline, proposal.id]);

  const handleVote = useCallback(
    (vote: boolean) => {
      if (!currentUserId || hasVoted) return;
      setHasVoted(true);
      onVote(proposal.id, vote);
    },
    [currentUserId, hasVoted, onVote, proposal.id]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid={`card-proposal-${proposal.id}`}
    >
      <Card className="backdrop-blur-xl bg-card/40 border-card-border hover:shadow-[0_0_30px_rgba(139,92,246,0.15)] transition-all duration-300">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle
                className="text-xl mb-2"
                data-testid={`text-title-${proposal.id}`}
              >
                {proposal.title}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span data-testid={`text-proposer-${proposal.id}`}>
                  by {proposal.proposer.username}
                </span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span data-testid={`text-deadline-${proposal.id}`}>
                    {formattedDeadline}
                  </span>
                </div>
              </div>
            </div>
            <Badge
              className={STATUS_COLORS[proposal.status]}
              data-testid={`badge-status-${proposal.id}`}
            >
              {proposal.status.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <p
            className="text-foreground whitespace-pre-wrap"
            data-testid={`text-description-${proposal.id}`}
          >
            {proposal.description}
          </p>

          <div className="space-y-4">
            {/* Votes For */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <ThumbsUp className="w-4 h-4 text-success" />
                  For
                </span>
                <span
                  className="font-mono font-semibold text-success"
                  data-testid={`text-votes-for-${proposal.id}`}
                >
                  {proposal.votesFor} ({forPercentage}%)
                </span>
              </div>
              <Progress
                value={forPercentage}
                className="h-2 bg-muted/20"
                indicatorClassName="bg-gradient-to-r from-success to-success/80"
              />
            </div>

            {/* Votes Against */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <ThumbsDown className="w-4 h-4 text-destructive" />
                  Against
                </span>
                <span
                  className="font-mono font-semibold text-destructive"
                  data-testid={`text-votes-against-${proposal.id}`}
                >
                  {proposal.votesAgainst} ({againstPercentage}%)
                </span>
              </div>
              <Progress
                value={againstPercentage}
                className="h-2 bg-muted/20"
                indicatorClassName="bg-gradient-to-r from-destructive to-destructive/80"
              />
            </div>
          </div>

          {/* Total Votes and Reward Info */}
          <div className="flex items-center justify-between p-3 backdrop-blur-xl bg-muted/20 rounded-lg border border-muted/30">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span data-testid={`text-total-votes-${proposal.id}`}>
                {totalVotes} total votes
              </span>
            </div>
            {!isExpired && !hasVoted && currentUserId && (
              <span className="text-xs text-accent">+0.2 SDT for voting</span>
            )}
          </div>

          {/* Vote Buttons */}
          {currentUserId && !isExpired && !hasVoted ? (
            <div className="flex gap-3">
              <Button
                onClick={() => handleVote(true)}
                className="flex-1 bg-success/20 border border-success/30 text-success hover:bg-success/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                data-testid={`button-vote-for-${proposal.id}`}
              >
                <ThumbsUp className="w-4 h-4 mr-2" />
                Vote For
              </Button>
              <Button
                onClick={() => handleVote(false)}
                className="flex-1 bg-destructive/20 border border-destructive/30 text-destructive hover:bg-destructive/30 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                data-testid={`button-vote-against-${proposal.id}`}
              >
                <ThumbsDown className="w-4 h-4 mr-2" />
                Vote Against
              </Button>
            </div>
          ) : hasVoted ? (
            <p className="text-sm text-center text-muted-foreground">
              You have already voted on this proposal
            </p>
          ) : null}


        </CardContent>
      </Card>
    </motion.div>
  );
}
