# MetaTron Wealth Engine - Design Guidelines

## Design Approach

**Hybrid Strategy**: Blend spiritual/cosmic aesthetics with professional Web3 dashboard functionality. Draw inspiration from:
- **Web3 DAOs**: Snapshot, Aragon (governance interfaces)
- **Spiritual Tech**: Insight Timer, Headspace (consciousness-aligned UI)
- **Data Platforms**: Dune Analytics, Nansen (clean data visualization)
- **Cosmic Theme**: Incorporate sacred geometry, celestial imagery, and consciousness-aligned design patterns

## Typography

**Font Families**:
- Primary: Inter (clean, modern, excellent for data/numbers)
- Accent: Space Grotesk (geometric, cosmic feel for headings)

**Hierarchy**:
- Hero Headings: Space Grotesk, 3xl-5xl, font-bold
- Section Titles: Space Grotesk, 2xl-3xl, font-semibold  
- Body Text: Inter, base-lg, font-normal
- Data/Numbers: Inter, xl-3xl, font-semibold (tabular-nums)
- Labels: Inter, sm-base, font-medium

## Layout System

**Spacing Primitives**: Tailwind units of 3, 4, 6, 8, 12, 16, 24
- Component padding: p-6, p-8
- Section spacing: py-12, py-16, py-24
- Element gaps: gap-3, gap-4, gap-6

**Grid Structure**:
- Dashboard: 12-column grid with 2-3 column sidebars
- Cards: 2-3 column layouts on desktop, stack on mobile
- Full-width data tables and visualizations

## Component Library

### Core Navigation
- Fixed top navigation bar with logo, cosmic calendar indicator, wallet connection
- Left sidebar for main navigation (Dashboard, Soul Score, Redistribution, DAO, Profile)
- Breadcrumb navigation for nested views

### Data Display Components
- **Stat Cards**: Elevated cards (shadow-lg) showing key metrics (Total Pool, Soul Score, Next Redistribution)
- **Progress Indicators**: Circular soul score meters with sacred geometry backgrounds
- **Data Tables**: Clean, scannable tables for redistribution history, user rankings
- **Charts**: Line/area charts for pool growth, bar charts for score distribution

### Interactive Elements
- **DAO Proposal Cards**: Large cards with vote counts, time remaining, description preview
- **Soul Score Input**: Multi-step form with symbolic pattern selectors, meditation logs
- **Cosmic Calendar Widget**: Circular calendar showing lunar phases, redistribution cycles

### Overlays & Modals
- **Transaction Modals**: Centered modals for redistribution confirmations
- **Voting Interface**: Full-screen overlay for detailed proposal review
- **Soul Score Detail**: Slide-over panel explaining calculation breakdown

### Forms & Inputs
- Consistent input styling with subtle borders and focus states
- Multi-step forms with progress indicators
- Validation states with helpful error messages

## Sacred Geometry & Cosmic Elements

**Visual Patterns**:
- Subtle sacred geometry backgrounds (Flower of Life, Metatron's Cube) as watermarks
- Constellation-inspired connection lines in data visualizations
- Circular/orbital layouts for cosmic calendar and soul score displays

**Celestial Imagery**:
- Hero section: Cosmic nebula or galaxy background with subtle particle effects
- Dashboard background: Deep space subtle gradient with stars
- Section dividers: Celestial horizon lines with glow effects

## Page-Specific Layouts

### Dashboard (Landing)
- Hero: Compact overview bar showing user's soul score, current pool, next redistribution countdown
- 3-column stat cards: Total Pool, Your Soul Score, Your Balance
- Recent activity feed (left 2/3) + cosmic calendar widget (right 1/3)
- Redistribution history table below

### Soul Alignment Oracle
- Hero: Animated sacred geometry with M(x) = 40x + 29 formula visualization
- Multi-step form for contributing spiritual actions
- Real-time score calculator with visual feedback
- Historical score chart and breakdown

### DAO Governance
- Active proposals grid (2-column desktop)
- Voting power indicator in header
- Proposal detail view with discussion thread
- Vote history and delegate management

### Redistribution Page
- Countdown timer to next cycle (prominent)
- Pool visualization (donut chart showing distribution)
- User ranking table with soul scores
- Projected payout calculator

## Images

**Hero Section**: Large cosmic nebula/galaxy image (1920x800px) with stars and purple/blue hues, subtle particle animation overlay

**Dashboard Background**: Deep space gradient with scattered star field (subtle, not distracting)

**Sacred Geometry Accents**: Metatron's Cube pattern as watermark behind stat cards, Flower of Life in soul score meter backgrounds

**Cosmic Calendar**: Moon phase icons, zodiac constellation illustrations for astrological timing indicators

## Accessibility

- Maintain WCAG AA contrast ratios for all text on cosmic backgrounds
- Keyboard navigation for all interactive elements
- Screen reader labels for data visualizations
- Focus indicators visible against dark backgrounds

## Animations

Use sparingly for impact:
- Gentle pulse on redistribution countdown
- Smooth number counting for soul scores
- Subtle glow effect on active navigation items
- Sacred geometry rotation on hover (very slow, 20s duration)