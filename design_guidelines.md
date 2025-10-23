# Design Guidelines: Decentralized Social Media Platform (SDM)

## Design Approach

**Reference-Based with Web3 Aesthetic**: Drawing inspiration from modern Web3 platforms (Rainbow Wallet, Uniswap, OpenSea) combined with social media excellence (Instagram feed patterns, Twitter engagement mechanics). The defining characteristic is **glassmorphism** - a futuristic interface with transparent panels, backdrop blur, and luminous accents that evoke blockchain technology.

## Core Design Principles

1. **Crypto-Native Clarity**: Every element reinforces decentralized ownership
2. **Glowing Interactivity**: Subtle neon highlights guide user actions
3. **Depth Through Transparency**: Layered glass panels create visual hierarchy
4. **Token-First Economy**: Visual prominence for SDT rewards and wallet balance

---

## Color Palette

### Dark Mode (Primary)
- **Background Base**: 220 25% 8% (deep midnight blue-black)
- **Background Layer**: 220 20% 12% (elevated surfaces)
- **Primary Brand**: 270 95% 65% (electric violet - Web3 signature)
- **Accent Glow**: 180 90% 55% (cyan - for rewards, active states)
- **Success/Rewards**: 150 85% 55% (vibrant emerald - token earnings)
- **Warning**: 30 95% 60% (amber - for governance alerts)
- **Text Primary**: 0 0% 98% (near-white)
- **Text Secondary**: 220 15% 65% (muted blue-gray)

### Glass Effects
- **Glass Panel**: Background with 20-40% opacity + backdrop-blur-xl
- **Border Glow**: 1px solid with gradient from primary (40% opacity) to transparent
- **Hover Glow**: Outer glow shadow in primary/accent colors

---

## Typography

**Primary Font**: Inter (Google Fonts)
- Navigation & UI: 500-600 weight, tight tracking
- Body Text: 400 weight, 1.6 line height
- Headings: 700 weight, gradient text treatment for key CTAs

**Accent Font**: JetBrains Mono (for wallet addresses, token values)
- Wallet addresses: 400 weight, 0.9em size
- Token amounts: 600 weight, tabular numbers

**Scale**:
- Hero: text-5xl to text-6xl (48-60px)
- Section Headers: text-3xl (30px)
- Card Titles: text-xl (20px)
- Body: text-base (16px)
- Captions: text-sm (14px)
- Metadata: text-xs (12px)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 24**
- Component padding: p-6 or p-8
- Card spacing: gap-4 or gap-6
- Section margins: my-12 or my-16
- Container max-width: max-w-7xl

**Grid Patterns**:
- Feed: Single column on mobile, 2-3 column masonry on desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Dashboard widgets: 2x2 grid for stats (grid-cols-2)
- Profile tabs: Full-width content with side navigation

---

## Component Library

### Navigation
**Top Bar (Sticky)**:
- Frosted glass background (backdrop-blur-xl, bg-opacity-60)
- Animated SDM logo with subtle pulse glow (left)
- Wallet address display with token balance (right)
- "Connect Wallet" button with gradient background + glow
- Notification bell with unread indicator dot
- Search bar with glass input field

### Post Card (Feed Item)
**Layout**:
- Glass card with rounded-2xl, border with gradient glow
- User avatar (circular, 48px) + username + wallet address (truncated)
- Content area: Image/video fills width, text below with max-width-prose
- Engagement bar: Like (heart icon + count), Comment, Tip (coin icon), Mint NFT
- Token reward badge: Floating badge showing "+2 SDT" with green glow
- Timestamp in muted text

**Visual Treatment**:
- Hover state: Subtle scale-105 transform, enhanced border glow
- Like animation: Heart fills with gradient, particle burst effect
- Image previews: Rounded corners, subtle shadow

### Profile Header
- Large banner area with abstract gradient background
- Avatar (128px) overlapping banner edge
- Wallet address prominently displayed in mono font
- Stats bar: Posts | Tokens Earned | DAO Votes (in glass pills)
- Edit Profile button (outline with glass background)
- Tab navigation: Posts, NFTs, Rewards, Activity

### Token Stats Widget
- Glass card dashboard showing:
  - Total SDT balance (large number with glow)
  - Weekly earnings graph (gradient area chart)
  - Breakdown: Posts (+X), Likes (+X), Comments (+X)
  - Claim Rewards button (primary gradient)

### Create Post Modal
- Full-screen overlay with centered glass panel
- Media upload zone: Dashed border, drag-and-drop area
- Text editor with character count
- IPFS indicator: "Uploading to IPFS..." with animated loading
- Preview pane showing how post will appear
- Submit button: "Post to Blockchain" with metamask icon

### DAO Governance Card
- Proposal title + description in glass container
- Voting progress bars (For/Against with gradient fills)
- Countdown timer to deadline
- Vote buttons: Yes (green glow), No (red glow)
- Voter list with wallet addresses
- Quorum indicator

---

## Animations

**Micro-interactions** (use sparingly):
- Token reward: Number count-up animation when earned
- Like button: Scale bounce + glow pulse
- Wallet connect: Shimmer effect across button
- Page transitions: Fade-in with slight upward motion (20px)
- Loading states: Skeleton screens with gradient shimmer

**Scroll Effects**:
- Fade-in posts as they enter viewport
- Parallax on profile banner (subtle, 0.3x speed)

---

## Images

### Hero Section (Landing/Welcome)
**Large hero image**: Yes
- Abstract Web3 visual: Network nodes, glowing connections, blockchain visualization
- Gradient overlay from dark to transparent
- Position: Full viewport height on landing, text overlaid center-left
- Alt hero: Futuristic cityscape with neon holographic displays

### Profile Backgrounds
- User-uploaded banners with gradient overlay for readability
- Default: Abstract gradient patterns (purple-cyan-pink)

### Post Content
- User-generated images displayed at full card width
- Video thumbnails with play button overlay
- NFT mints shown with shimmer border effect

### Empty States
- Illustrated icons for "No posts yet" (neon outline style)
- "Connect wallet to get started" with wallet icon graphic

---

## Accessibility & Polish

- **Focus states**: Thick cyan outline (ring-4 ring-cyan-500) on all interactive elements
- **Loading skeletons**: Animated gradient background for content placeholders
- **Error states**: Red glow borders with descriptive text
- **Success feedback**: Green glow toast notifications
- **Button hierarchy**:
  - Primary: Gradient background (purple-to-cyan) + glow
  - Secondary: Glass with border, no glow
  - Outline on images: Blurred background, no hover changes (Button handles its own states)
  
- **Contrast**: All text maintains WCAG AA standards against glass backgrounds
- **Touch targets**: Minimum 44px for mobile interactions
- **Responsive breakpoints**: Mobile-first, breakpoints at md (768px) and lg (1024px)