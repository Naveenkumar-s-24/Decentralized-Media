import {
  type User,
  type InsertUser,
  type Post,
  type InsertPost,
  type Comment,
  type InsertComment,
  type Proposal,
  type InsertProposal,
  type TokenReward,
  type Like,
  type Vote,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { createHash } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserTokens(id: string, amount: number): Promise<User | undefined>;

  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getAllPosts(): Promise<Post[]>;
  getPostsByUser(userId: string): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  incrementPostLikes(postId: string): Promise<void>;

  // Comments
  getCommentsByPost(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Likes
  createLike(postId: string, userId: string): Promise<void>;
  hasUserLikedPost(postId: string, userId: string): Promise<boolean>;

  // Token Rewards
  getRewardsByUser(userId: string): Promise<TokenReward[]>;
  createReward(userId: string, amount: number, reason: string): Promise<TokenReward>;

  // Proposals
  getAllProposals(): Promise<Proposal[]>;
  getProposal(id: string): Promise<Proposal | undefined>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  voteOnProposal(proposalId: string, userId: string, vote: boolean): Promise<void>;
  hasUserVoted(proposalId: string, userId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private comments: Map<string, Comment>;
  private likes: Map<string, Like>;
  private tokenRewards: Map<string, TokenReward>;
  private proposals: Map<string, Proposal>;
  private votes: Map<string, Vote>;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.comments = new Map();
    this.likes = new Map();
    this.tokenRewards = new Map();
    this.proposals = new Map();
    this.votes = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.walletAddress === walletAddress
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserTokens(id: string, amount: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updated = { ...user, totalTokens: user.totalTokens + amount };
    this.users.set(id, updated);
    return updated;
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getAllPosts(): Promise<Post[]> {
    return Array.from(this.posts.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    return Array.from(this.posts.values())
      .filter((post) => post.authorId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const id = randomUUID();
    const contentHash = createHash("sha256").update(insertPost.content).digest("hex");
    
    const post: Post = {
      ...insertPost,
      id,
      contentHash,
      likes: 0,
      createdAt: new Date(),
    };
    this.posts.set(id, post);
    return post;
  }

  async incrementPostLikes(postId: string): Promise<void> {
    const post = this.posts.get(postId);
    if (post) {
      this.posts.set(postId, { ...post, likes: post.likes + 1 });
    }
  }

  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter((comment) => comment.postId === postId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...insertComment,
      id,
      createdAt: new Date(),
    };
    this.comments.set(id, comment);
    return comment;
  }

  async createLike(postId: string, userId: string): Promise<void> {
    const id = randomUUID();
    const like: Like = {
      id,
      postId,
      userId,
      createdAt: new Date(),
    };
    this.likes.set(id, like);
    await this.incrementPostLikes(postId);
  }

  async hasUserLikedPost(postId: string, userId: string): Promise<boolean> {
    return Array.from(this.likes.values()).some(
      (like) => like.postId === postId && like.userId === userId
    );
  }

  async getRewardsByUser(userId: string): Promise<TokenReward[]> {
    return Array.from(this.tokenRewards.values())
      .filter((reward) => reward.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createReward(userId: string, amount: number, reason: string): Promise<TokenReward> {
    const id = randomUUID();
    const reward: TokenReward = {
      id,
      userId,
      amount,
      reason,
      createdAt: new Date(),
    };
    this.tokenRewards.set(id, reward);
    await this.updateUserTokens(userId, amount);
    return reward;
  }

  async getAllProposals(): Promise<Proposal[]> {
    return Array.from(this.proposals.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getProposal(id: string): Promise<Proposal | undefined> {
    return this.proposals.get(id);
  }

  async createProposal(insertProposal: InsertProposal): Promise<Proposal> {
    const id = randomUUID();
    const proposal: Proposal = {
      ...insertProposal,
      id,
      votesFor: 0,
      votesAgainst: 0,
      status: "active",
      createdAt: new Date(),
    };
    this.proposals.set(id, proposal);
    return proposal;
  }

  async voteOnProposal(proposalId: string, userId: string, vote: boolean): Promise<void> {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) return;

    const voteId = randomUUID();
    const voteRecord: Vote = {
      id: voteId,
      proposalId,
      userId,
      vote,
      createdAt: new Date(),
    };
    this.votes.set(voteId, voteRecord);

    const updatedProposal = {
      ...proposal,
      votesFor: vote ? proposal.votesFor + 1 : proposal.votesFor,
      votesAgainst: !vote ? proposal.votesAgainst + 1 : proposal.votesAgainst,
    };
    this.proposals.set(proposalId, updatedProposal);
  }

  async hasUserVoted(proposalId: string, userId: string): Promise<boolean> {
    return Array.from(this.votes.values()).some(
      (vote) => vote.proposalId === proposalId && vote.userId === userId
    );
  }
}

export const storage = new MemStorage();
