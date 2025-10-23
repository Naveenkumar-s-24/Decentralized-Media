import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertPostSchema, insertCommentSchema, insertProposalSchema } from "@shared/schema";
import { WebSocketServer, WebSocket } from "ws";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const broadcastUpdate = (type: string, data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type, data }));
      }
    });
  };

  wss.on('connection', (ws) => {
    ws.on('message', (message) => {
      console.log('received: %s', message);
    });

    ws.send(JSON.stringify({ type: 'connected', data: { message: 'Connected to SDM WebSocket' } }));
  });

  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existing = await storage.getUserByWallet(data.walletAddress);
      if (existing) {
        return res.json(existing);
      }

      const user = await storage.createUser(data);
      await storage.createReward(user.id, 1000, "Welcome bonus");
      
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  // Post routes
  app.get("/api/posts", async (req, res) => {
    const posts = await storage.getAllPosts();
    
    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        const author = await storage.getUser(post.authorId);
        const comments = await storage.getCommentsByPost(post.id);
        
        return {
          ...post,
          author: author ? {
            username: author.username,
            walletAddress: author.walletAddress,
          } : null,
          commentsCount: comments.length,
        };
      })
    );

    res.json(enrichedPosts);
  });

  app.get("/api/posts/:userId/user", async (req, res) => {
    const posts = await storage.getPostsByUser(req.params.userId);
    
    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        const author = await storage.getUser(post.authorId);
        const comments = await storage.getCommentsByPost(post.id);
        
        return {
          ...post,
          author: author ? {
            username: author.username,
            walletAddress: author.walletAddress,
          } : null,
          commentsCount: comments.length,
        };
      })
    );

    res.json(enrichedPosts);
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const data = insertPostSchema.parse(req.body);
      const post = await storage.createPost(data);
      
      await storage.createReward(data.authorId, 20, "Created a post");

      const author = await storage.getUser(post.authorId);
      const enrichedPost = {
        ...post,
        author: author ? {
          username: author.username,
          walletAddress: author.walletAddress,
        } : null,
        commentsCount: 0,
      };

      broadcastUpdate('post_created', enrichedPost);
      
      res.json(enrichedPost);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Like routes
  app.post("/api/posts/:postId/like", async (req, res) => {
    try {
      const { postId } = req.params;
      const { userId } = req.body;

      const hasLiked = await storage.hasUserLikedPost(postId, userId);
      if (hasLiked) {
        return res.status(400).json({ error: "Already liked" });
      }

      await storage.createLike(postId, userId);
      
      const post = await storage.getPost(postId);
      if (post && post.authorId !== userId) {
        await storage.createReward(post.authorId, 10, "Received a like");
      }

      broadcastUpdate('post_liked', { postId });

      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/posts/:postId/liked/:userId", async (req, res) => {
    const { postId, userId } = req.params;
    const hasLiked = await storage.hasUserLikedPost(postId, userId);
    res.json({ hasLiked });
  });

  // Comment routes
  app.get("/api/posts/:postId/comments", async (req, res) => {
    const comments = await storage.getCommentsByPost(req.params.postId);
    
    const enrichedComments = await Promise.all(
      comments.map(async (comment) => {
        const author = await storage.getUser(comment.authorId);
        return {
          ...comment,
          author: author ? {
            username: author.username,
            walletAddress: author.walletAddress,
          } : null,
        };
      })
    );

    res.json(enrichedComments);
  });

  app.post("/api/comments", async (req, res) => {
    try {
      const data = insertCommentSchema.parse(req.body);
      const comment = await storage.createComment(data);
      
      await storage.createReward(data.authorId, 5, "Posted a comment");

      const author = await storage.getUser(comment.authorId);
      const enrichedComment = {
        ...comment,
        author: author ? {
          username: author.username,
          walletAddress: author.walletAddress,
        } : null,
      };

      broadcastUpdate('comment_created', enrichedComment);

      res.json(enrichedComment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Reward routes
  app.get("/api/rewards/:userId", async (req, res) => {
    const rewards = await storage.getRewardsByUser(req.params.userId);
    res.json(rewards);
  });

  // Proposal routes
  app.get("/api/proposals", async (req, res) => {
    const proposals = await storage.getAllProposals();
    
    const enrichedProposals = await Promise.all(
      proposals.map(async (proposal) => {
        const proposer = await storage.getUser(proposal.proposerId);
        return {
          ...proposal,
          proposer: proposer ? {
            username: proposer.username,
            walletAddress: proposer.walletAddress,
          } : null,
        };
      })
    );

    res.json(enrichedProposals);
  });

  app.post("/api/proposals", async (req, res) => {
    try {
      const data = insertProposalSchema.parse(req.body);
      const proposal = await storage.createProposal(data);

      const proposer = await storage.getUser(proposal.proposerId);
      const enrichedProposal = {
        ...proposal,
        proposer: proposer ? {
          username: proposer.username,
          walletAddress: proposer.walletAddress,
        } : null,
      };

      broadcastUpdate('proposal_created', enrichedProposal);

      res.json(enrichedProposal);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/proposals/:proposalId/vote", async (req, res) => {
    try {
      const { proposalId } = req.params;
      const { userId, vote } = req.body;

      const hasVoted = await storage.hasUserVoted(proposalId, userId);
      if (hasVoted) {
        return res.status(400).json({ error: "Already voted" });
      }

      await storage.voteOnProposal(proposalId, userId, vote);
      
      await storage.createReward(userId, 2, "Voted on a proposal");

      broadcastUpdate('proposal_voted', { proposalId });

      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/proposals/:proposalId/voted/:userId", async (req, res) => {
    const { proposalId, userId } = req.params;
    const hasVoted = await storage.hasUserVoted(proposalId, userId);
    res.json({ hasVoted });
  });

  return httpServer;
}
