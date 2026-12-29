# DealLens — Real Estate Investment Analysis

DealLens helps real estate investors discover, evaluate and compare investment properties using transparent financial calculations, strategy-specific recommendations and interactive risk analysis.

**Developer:** Raghava Jaya Sai Rakesh Kota

**Challenge:** New Western Software Development Intern Build Challenge

**Track:** Track 1 — Investor Marketplace

**Live Application:** https://deallens-theta.vercel.app

**GitHub Repository:** https://github.com/sairakesh2604-dotcom/deallens

**Video Walkthrough:**  [Watch the DealLens Demo on Loom](https://www.loom.com/share/a4aa1ad258b5452493e2f4bd63563297)

## The Problem

Maya is a real estate investor who receives approximately 40 property listings every week. She has only ten minutes to identify three properties worth investigating further.

Manually comparing purchase prices, renovation expenses, rental income and potential returns through spreadsheets is time-consuming and can lead to missed opportunities.

I developed DealLens to simplify this decision-making process while helping investors understand the financial reasoning behind each recommendation.

## What I Built

DealLens is a responsive investment analysis application built using the 30 synthetic property listings provided in the official challenge repository.

### Core User Flow

1. Open the application without creating an account.
2. Select Fix & Flip or Buy & Hold.
3. Review the three highest-ranked eligible properties.
4. Narrow the inventory using search and investment filters.
5. Select View Analysis to examine financial calculations.
6. Adjust renovation costs, resale value or rental income using interactive stress testing.
7. Bookmark up to three properties.
8. Open Shortlist to compare investment opportunities side by side.
9. Refresh the application to retrieve previously saved properties.

### Key Features

| Feature | Description |
|---|---|
| Investment Dashboard | Displays matching listings, eligible opportunities and saved properties |
| Strategy Switching | Dynamically evaluates Fix & Flip and Buy & Hold investments |
| Explainable Recommendations | Explains ranking and the impact of a 20% repair overrun |
| Advanced Filtering | Search by address, city, ZIP code, property type, budget and minimum return |
| Custom Sorting | Sort by returns, earnings, purchase price or renovation costs |
| Financial Analysis | Itemized investment expenses and estimated returns |
| Interactive Stress Testing | Simulate unfavorable renovation and market conditions |
| Persistent Shortlist | Save up to three properties using Supabase |
| Property Comparison | Compare financial metrics across shortlisted properties |
| Investment Guide | Eleven educational sections containing formulas and worked examples |
| Responsive Design | Supports desktop and mobile browsing |

## Try This Example

Search for **1525 Hickory Ln, Fort Worth, TX** and select View Analysis.

Under Fix & Flip, increase renovation costs by 20% and decrease the estimated resale value by 10%.

| Financial Metric | Original | Adjusted |
|---|---:|---:|
| Purchase price | $156,000 | $156,000 |
| Estimated repairs | $25,000 | $30,000 |
| Estimated resale value | $254,000 | $228,600 |
| Closing costs | $3,120 | $3,120 |
| Holding expenses | $3,000 | $3,000 |
| Selling expenses | $15,240 | $13,716 |
| Total investment | $187,120 | $192,120 |
| Estimated profit | $51,640 | $22,764 |
| Project ROI | 27.60% | 11.85% |

This demonstrates how relatively small changes in renovation expenses and resale expectations can significantly affect investment returns.

## Financial Calculations

### Fix & Flip

| Metric | Formula |
|---|---|
| Gross Spread | ARV − Purchase Price − Repairs |
| Closing Costs | Purchase Price × Closing Cost Rate |
| Selling Expenses | ARV × Selling Expense Rate |
| Holding Expenses | Monthly Holding Cost × Holding Period |
| Total Investment | Purchase Price + Repairs + Closing Costs + Holding Expenses |
| Estimated Profit | ARV − Total Investment − Selling Expenses |
| Project ROI | (Estimated Profit ÷ Total Investment) × 100 |
| Break-even Resale Price | Total Investment ÷ (1 − Selling Expense Rate) |

ARV represents the estimated after-repair value of a property.

Project ROI is calculated for the modeled investment period and is not annualized.

### Buy & Hold

| Metric | Formula |
|---|---|
| Annual Rent | Monthly Rent × 12 |
| Vacancy Loss | Annual Rent × Vacancy Rate |
| Effective Income | Annual Rent − Vacancy Loss |
| Operating Expenses | Effective Income × Operating Expense Rate |
| Net Operating Income | Effective Income − Operating Expenses |
| Acquisition Cost | Purchase Price + Repairs + Closing Costs |
| Gross Rental Yield | (Annual Rent ÷ Purchase Price) × 100 |
| Yield on Cost | (Annual NOI ÷ Acquisition Cost) × 100 |

### Default Assumptions

| Parameter | Default Value |
|---|---:|
| Selling expenses | 6% |
| Purchase closing costs | 2% |
| Holding period | 6 months |
| Monthly holding expenses | $500 |
| Rental vacancy | 5% |
| Operating expenses | 35% of effective rental income |

These assumptions are illustrative and intended for evaluating the synthetic challenge dataset.

The financial model assumes cash purchases and excludes financing expenses, income taxes and renovation-period carrying expenses for rental properties.

Property-level stress testing allows users to adjust repair expenses, resale values and rental estimates without modifying the original dataset.

## Ranking Methodology

DealLens uses deterministic financial calculations to generate its recommendations.

### Fix & Flip

1. Highest estimated project ROI.
2. Highest estimated profit when ROI is equal.
3. Property ID for remaining ties.

### Buy & Hold

1. Highest yield on cost.
2. Highest annual net operating income when yields are equal.
3. Property ID for remaining ties.

### Eligibility Rules

- Only New and Active properties qualify for recommendations.
- Purchase prices must be positive.
- Required financial estimates must be available and valid.
- Modeled investment returns must be positive.
- Pending and ineligible listings remain available for exploration.
- The application recommends fewer than three properties when insufficient eligible opportunities exist.

Inventory sorting remains independent of the recommendation algorithm.

## Key Decisions

### 1. Transparent financial analysis

I wanted investors to understand how each financial result was calculated. DealLens provides itemized expenses, gross spread, estimated profit, financial formulas and interactive scenario analysis.

### 2. Strategy-specific recommendations

Investors purchasing properties for renovation and resale have different objectives from investors purchasing rental properties. Separate ranking methodologies reflect these differences.

### 3. Persistent shortlists without mandatory registration

Supabase anonymous authentication allows visitors to save properties immediately. Row Level Security restricts database operations to each visitor's own shortlist.

Additional technical decisions, trade-offs and future improvements are documented in the [Decision Log](./DECISION_LOG.md).

## Architecture

| Technology | Purpose |
|---|---|
| Next.js App Router | Application framework |
| React | Component-based user interface |
| TypeScript | Type safety and financial business logic |
| Tailwind CSS | Responsive styling |
| Lucide React | Interface icons |
| Recharts | Interactive financial visualizations |
| Supabase PostgreSQL | Persistent data storage |
| Supabase Auth | Anonymous visitor authentication |
| Vitest | Automated unit testing |
| GitHub | Version control |
| Vercel | Production deployment |

### Application Structure

```text
deallens/
├── data/
│   └── properties.json
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   ├── property/
│   │   └── comparison/
│   ├── lib/
│   │   ├── calculations.ts
│   │   ├── ranking.ts
│   │   ├── formatters.ts
│   │   └── supabase/
│   └── types/
│       └── property.ts
├── supabase/
│   └── migrations/
│       └── 001_create_shortlists.sql
├── tests/
│   ├── calculations.test.ts
│   └── ranking.test.ts
├── AI_LOG.md
├── DECISION_LOG.md
└── README.md
```

Financial calculations and ranking functions are separated from the presentation layer, allowing the same business logic to be reused across the dashboard, comparison table and stress-testing interface.

### Database and Security

The application uses a PostgreSQL table named `shortlists`.

| Column | Purpose |
|---|---|
| id | Unique shortlist record identifier |
| user_id | Authenticated visitor identifier |
| property_id | Reference to the synthetic property |
| slot | Available shortlist position from 1 to 3 |
| created_at | Record creation timestamp |

Database protections include:

- Row Level Security policies for reading, inserting and deleting records.
- Visitor-specific data access.
- Unique property constraints to prevent duplicate bookmarks.
- Database-enforced maximum of three properties per visitor.
- Environment-based configuration.

The original property inventory remains read-only and is loaded from the official JSON dataset. User-generated shortlist data is persisted in Supabase.

### Hosting and Cost

The application is deployed through Vercel using GitHub integration.

Estimated monthly hosting cost at demonstration scale is $0, assuming usage remains within Vercel Hobby and Supabase Free plan allowances.

## Running Locally

### Prerequisites

- Node.js 24.x
- npm
- Git
- Supabase project

The application was developed using Node.js 24.15.0.

### 1. Clone the repository

```bash
git clone https://github.com/sairakesh2604-dotcom/deallens.git
cd deallens
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure Supabase

Create a Supabase project and enable anonymous sign-ins under Authentication settings.

Open the Supabase SQL Editor and execute the migration file:

```text
supabase/migrations/001_create_shortlists.sql
```

This creates the shortlist table, database constraints and Row Level Security policies.

### 4. Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Populate these variables using the Supabase project URL and publishable key.

Never expose privileged service-role keys or database passwords in client-side code or commit private credentials to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Testing and Verification

The application includes 40 automated tests across two test suites.

| Test Suite | Tests |
|---|---:|
| Financial calculations, stress scenarios and dataset integrity | 27 |
| Property ranking and eligibility | 13 |
| Total | 40 |

### Run automated tests

```bash
npm test
```

### Run tests with detailed output

```bash
npx vitest run --reporter=verbose
```

### TypeScript verification

```bash
npx tsc --noEmit
```

### Code quality checks

```bash
npm run lint
```

### Production build

```bash
npm run build
```

### Automated Test Coverage

- Estimated profit and ROI calculations.
- Rental income and yield calculations.
- Break-even resale prices.
- Renovation cost increases.
- Combined adverse financial scenarios.
- Missing or invalid financial inputs.
- Negative investment returns.
- Strategy-specific property rankings.
- Recommendation eligibility and tie-breaking.
- Dataset integrity and unique property identifiers.

### Manual Testing

- Property search and filtering.
- Investment strategy switching.
- Shortlist creation and removal.
- Three-property shortlist limit.
- Bookmark persistence after refreshing.
- Separate browser sessions.
- Property comparison.
- Interactive stress testing.
- Input boundary validation.
- Desktop and mobile usability.

## Deployment

1. Import the GitHub repository into Vercel.
2. Select the Next.js application preset.
3. Configure the required Supabase environment variables.
4. Deploy the application.
5. Verify production functionality and shortlist persistence.

## AI Usage

I used ChatGPT throughout the development process for requirements analysis, brainstorming, financial calculations, implementation, debugging, testing and deployment guidance.

I independently reviewed the application, questioned financial assumptions, identified missing information, tested input boundaries and verified the deployed user experience.

The recommendation engine uses deterministic financial calculations and does not depend on an external AI API.

- [AI Interaction Log](./AI_LOG.md)
- [Technical Decision Log](./DECISION_LOG.md)
- Full AI interaction history is provided separately in the challenge submission email.

## Data and Image Sources

- [Official New Western Build Challenge](https://github.com/manpow/intern-build-challenge)
- [Original Property Dataset](https://github.com/manpow/intern-build-challenge/blob/main/data/properties.json)
- [Unsplash](https://unsplash.com/) — Illustrative residential photographs.

All 30 supplied property records are synthetic. The photographs are representative illustrations and do not depict the actual listed addresses.

## Known Limitations

- Property information is based on synthetic data.
- Financial assumptions are simplified and may differ from actual market conditions.
- Financing, income taxes and property appreciation are excluded.
- Anonymous shortlists are tied to the visitor's browser session.
- Clearing browser data may result in losing access to saved properties.
- Property photographs are illustrative and may be reused across listings.
- The application does not independently verify property ownership or listing authenticity.
- Stress-testing scenarios are temporary and do not modify the original dataset.

## Future Improvements

- Verified property sources and listing freshness indicators.
- Personalized property preferences and dismissed listings.
- Detailed inspection reports and supporting documentation.
- Configurable financial assumptions and financing calculations.
- Optional permanent accounts and cross-device synchronization.

## Disclaimer

DealLens was developed as part of the New Western Software Development Intern Build Challenge using synthetic property data.

All financial calculations are illustrative estimates intended for educational and preliminary property-screening purposes.