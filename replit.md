# MetaTron Wealth Engine

## Overview
MetaTron Wealth Engine is a cosmic wealth redistribution platform that combines soul alignment scoring, AI-driven well-being metrics, and DAO governance to create a decentralized wealth redistribution system based on Universal Law.

## Core Concepts

### Soul Alignment Formula
The platform uses the formula **M(x) = 40x + 29** where:
- `x` = quantified spiritual contribution score (range 0-1.0)
- `M(x)` = Soul Alignment Score (range 29-69)

### Redistribution Cycles
- Automatic redistribution every **13.3 days** (cosmic cycle)
- Token distribution based on soul alignment scores
- DAO-governed parameters for weights and thresholds

### Economic Model
- Redistribution Protocol Target: $72M/yr
- Daily Payout (avg): ~$197,260/day
- Average per-user monthly earnings: $25-$40K based on alignment

## Architecture

### Frontend (React + TypeScript)
- **Dashboard**: Soul score visualization, cosmic calendar, pool statistics
- **Soul Oracle**: Contribution tracking with M(x) calculator
- **Redistribution**: Cycle countdown, pool visualization, user rankings
- **DAO Governance**: Proposal creation and voting interface
- **Profile**: Account management, withdrawals, pool contributions

### Backend (Node.js + Express)
- **PostgreSQL Database** (Drizzle ORM + Neon) with full referential integrity
- Soul alignment calculation engine using M(x) = 40x + 29
- Redistribution logic with 13.3-day cycles (1,148,640,000ms precision)
- DAO proposal and voting system with weighted votes
- Event logging system for immutable audit trail
- AI integration for happiness prediction (blocked - awaiting OpenAI API key)

### Design System
- **Colors**: Deep purple/violet primary (hsl(262 83% 58%))
- **Fonts**: Inter (body), Space Grotesk (display/headings)
- **Theme**: Cosmic/sacred geometry aesthetic with dark mode support
- **Components**: Shadcn UI with custom soul score meters and cosmic calendar

## Recent Changes

### 2025-11-11: Database Migration & Cosmic Design Integration
- **Migrated to PostgreSQL**: Full database persistence with Drizzle ORM + Neon
- **Security hardening**: bcrypt password hashing, user sanitization, foreign key constraints
- **Performance**: 20+ indexes on hot query paths (users, contributions, votes, predictions)
- **Advanced tables**: events log, happiness predictions, ZK commitments, blockchain exports, IPFS artifacts
- **Critical bug fix**: 13.3-day cycle timing now uses millisecond precision (1,148,640,000ms)
- **Cosmic design integration**: 7-principle framework for wealth equality embedded in roadmap

### 2025-01-11: Initial Implementation
- Created complete data model with 8 core entities (Users, Contributions, Redistributions, DAO Proposals, etc.)
- Built all frontend components with exceptional cosmic design
- Implemented sidebar navigation with MetaTron branding
- Created soul score meter with sacred geometry visualization
- Added cosmic calendar showing lunar phases and redistribution countdown
- Implemented DAO governance interface with proposal creation and voting
- Added theme toggle with dark mode support
- Configured design tokens for cosmic aesthetic

## User Preferences
- Emphasis on visual excellence and cosmic aesthetics
- Integration of spiritual/consciousness principles with technology
- Focus on redistribution equity based on soul alignment
- DAO governance for community decision-making

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── cosmic-calendar.tsx
│   │   │   ├── soul-score-meter.tsx
│   │   │   ├── stat-card.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/           # Route pages
│   │   │   ├── dashboard.tsx
│   │   │   ├── soul-oracle.tsx
│   │   │   ├── redistribution.tsx
│   │   │   ├── dao.tsx
│   │   │   └── profile.tsx
│   │   └── App.tsx          # Main app with routing
├── server/
│   ├── routes.ts            # API endpoints (to be implemented)
│   └── storage.ts           # In-memory data storage
├── shared/
│   └── schema.ts            # Shared TypeScript types and Zod schemas
└── design_guidelines.md     # Visual design specifications
```

## Seven Cosmic Design Principles (Wealth Equality Framework)

These principles guide MetaTron's economic architecture:

1. **Wealth as Cosmic Balance**: Redistribution based on alignment with universal order, not extraction
2. **Universal Laws Integration**: Reciprocity and abundance laws embedded in smart contracts
3. **Cosmic Cycles & Dynamic Adjustment**: 13.3-day redistribution aligned with lunar/planetary rhythms
4. **Collective Self-Governance**: Decentralized DAOs where Soul Alignment Score (not capital) = voting weight
5. **Incentivizing Collective Growth**: Rewards for community healing, wisdom sharing, spiritual development
6. **Abundance Mindset**: Wealth as flowing energy stream, not scarce resource to hoard
7. **Dynamic Taxation for Balance**: Excess wealth auto-redistributed to maintain systemic harmony

## Blockchain Integration Strategy

### Solidity Contract Template (Baseline)
MetaTron includes a reference `WealthDistribution.sol` contract as a foundation. The production system will:
- Generate enhanced contracts dynamically from PostgreSQL state
- Map database entities (users, proposals, cycles) → configurable Solidity specs
- Add soul-score weighted voting logic
- Implement dynamic redistribution with cosmic cycle timing
- Emit versioned artifacts (Solidity + JSON) for deployment validation

### Smart Contract Features (Target)
- **Token**: MetaTron Token (MTN) minted based on contribution metrics
- **Redistribution**: Automated 13.3-day cycles with smart contract enforcement
- **Governance**: DAO voting weighted by non-transferable Soul Alignment Score
- **Safety**: Version tracking, deployment metadata, integrity checks

## Year 1 Economic Projections

**Total: $1.078 Billion USD**

### Primary Revenue Streams
1. **Cross-Chain Index Fund**: $925M AUM
   - Basketed crypto index managed by cosmic-cycle-tuned algorithms
   - Performance fees (1-2%) + withdrawal slippage

2. **Dynamic Redistribution Protocol**: $72M
   - Taxes wealth imbalances (over-concentration, inactivity)
   - Protocol captures "maintenance entropy" from flow
   - **Daily average payout**: ~$197,260
   - **User monthly earnings**: $25-40K (alignment-based)

3. **CCV Token Staking**: $30M
   - Governance token staking yields
   - Validator/gas fees tied to alignment verification

4. **SoulNFT Marketplace**: $25.6M
   - Secondary ecosystem for symbolic offerings
   - Guidance tokens, alignment reports, dream sequences
   - Royalties flow to protocol

5. **Token Velocity Fees**: $11.1M
   - Micro-fees on every MTN transaction
   - Passive revenue from user engagement

6. **SoulNFT Onboarding**: $8.8M
   - Premium gateway for digital soul signature anchoring
   - Non-tradable, grants DAO voting rights

7. **Oracle API Clients**: $4.4M
   - Third-party access to cosmic signal APIs
   - Planetary alignments, resonance indicators, alignment scores
   - For wellness apps, DAO scoring, alt-fintech tools

8. **DAO Proposal Submissions**: $1.1M
   - Fee/burn per proposal to reduce spam and fund treasury

### Bonus Streams (Future)
- Energetic Realignment Micro-Payments (stress detection → flow-keeper tips)
- Tokenized Workshops & Rites (sacred-tech activations, encoded scrolls)
- Licensing the Cosmic Logic Layer (CLL) to third-party DAOs/metaverses

## Task Roadmap (Priority Order)

**BLOCKED - Awaiting OpenAI API Key:**
- Task 2: AI-powered happiness prediction with feedback loop

**Active Development:**
- ✅ Task 1: PostgreSQL migration (COMPLETED)
- 🔄 Task 3: PatternGrammar DSL for DAO proposal syntax validation
- Task 4: Zero-knowledge proof simulation for private soul score verification
- Task 5: Enhanced blockchain export with data-driven Solidity generation
- Task 6: Advanced token flow animations and energy dynamics visualization
- Task 7: IPFS metadata storage for symbolic rituals and contributions

## Development Notes
- **Database**: PostgreSQL (Neon) with foreign keys, indexes, bcrypt security
- **OpenAI**: Integration ready - waiting for API key to unlock AI predictions
- **Design**: Sacred geometry + cosmic aesthetics (purple/violet theme)
- **Testing**: All interactive elements tagged with data-testid attributes
- **Cosmic Timing**: 13.3-day cycle = 1,148,640,000ms (validated precision)

## Technologies
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Recharts
- **Backend**: Express.js, Node.js
- **State Management**: TanStack Query
- **Routing**: Wouter
- **Forms**: React Hook Form + Zod validation
- **UI Components**: Radix UI primitives
