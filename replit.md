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
- In-memory storage for rapid prototyping
- Soul alignment calculation engine
- Redistribution logic with 13.3-day cycles
- DAO proposal and voting system
- AI integration for happiness prediction (planned)

### Design System
- **Colors**: Deep purple/violet primary (hsl(262 83% 58%))
- **Fonts**: Inter (body), Space Grotesk (display/headings)
- **Theme**: Cosmic/sacred geometry aesthetic with dark mode support
- **Components**: Shadcn UI with custom soul score meters and cosmic calendar

## Recent Changes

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

## Next Steps (Backend Implementation)
1. Implement API routes for all CRUD operations
2. Add soul score calculation engine
3. Implement automatic redistribution cron job (13.3-day cycles)
4. Integrate AI service for happiness prediction
5. Add cosmic calendar timing logic with lunar phases
6. Implement DAO voting weight calculations

## Development Notes
- Using in-memory storage for prototyping (can migrate to PostgreSQL later)
- OpenAI integration available for AI-powered soul alignment analysis
- Design follows sacred geometry principles with cosmic aesthetics
- All components use data-testid attributes for testing

## Technologies
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Recharts
- **Backend**: Express.js, Node.js
- **State Management**: TanStack Query
- **Routing**: Wouter
- **Forms**: React Hook Form + Zod validation
- **UI Components**: Radix UI primitives
