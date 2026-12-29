DealLens — Decision Log
The user and the problem, in my own words
Maya has ten minutes to narrow approximately 40 weekly property listings down to three worthwhile investment opportunities. DealLens helps investors make informed decisions while making financial terminology and calculations understandable to users with limited real estate experience.

I selected the Investor Marketplace track because it aligns with my full-stack development experience and interest in solving practical business problems.
Five decisions I made
1. Strategy-based investment ranking
   I considered ranking properties solely by estimated profit. However, larger investments can generate higher absolute profits while delivering lower percentage returns. I chose project ROI for Fix & Flip and yield on cost for Buy & Hold to reflect their different investment objectives.
2. Financial transparency and educational guidance
   I introduced an Investment Guide, worked examples and detailed financial breakdowns so users can independently understand how returns are calculated. I wanted investors to understand the difference between gross spread and estimated profit before trusting recommendations.
3. Advanced filtering and input validation
   I expanded search functionality through property type, purchase price, minimum return and sorting options. I also restricted unrealistic price inputs after identifying insufficient validation during manual testing. These decisions help investors narrow their options efficiently.
4. Next.js and reusable components
   I selected Next.js because of my familiarity with React and its component-based architecture. I separated financial calculations from presentation logic using TypeScript functions, allowing calculations to be reused across property cards, comparisons and stress testing while remaining independently testable.
5. Vercel hosting and Supabase persistence
   I chose Vercel for its GitHub integration and straightforward deployment process. Supabase provided persistent PostgreSQL storage, anonymous authentication and Row Level Security. Database constraints enforce the three-property shortlist limit while maintaining separate visitor sessions.
6. Separating selling expenses from total investment

   Initially, I considered including selling expenses in the total investment when calculating ROI. However, after reviewing how these expenses are incurred, I decided to treat them separately.

   Selling expenses can vary depending on brokerage agreements, transaction costs and market conditions. Unlike purchase, renovation, closing and holding costs, selling expenses are typically deducted from the proceeds at resale.

   Therefore, I included selling expenses in the estimated profit calculation while excluding them from the invested capital used as the ROI denominator. I also made these expenses visible to users so they could understand exactly how the estimated profit was calculated.

   In a future iteration, I would allow users to customize the selling expense percentage instead of relying on the fixed 6% assumption.
Assumptions
I assumed investors primarily want to identify promising opportunities quickly and that the supplied property estimates are suitable for initial screening.

The financial model assumes cash purchases, a six-month holding period for flips, 6% selling expenses, 2% closing costs, 5% rental vacancy and 35% operating expenses.

If these assumptions are inaccurate, investment rankings could change significantly. Future versions would support configurable financial assumptions, financing expenses and verified market data.
What I cut
I intentionally excluded seller contact information, map navigation and permanent account registration to prioritize the core investment evaluation workflow.

Since the supplied dataset is synthetic, presenting seller or location information as verified could mislead users.

I also deferred personalized listing preferences, including hiding previously dismissed properties and excluding shortlisted properties from repeated recommendations.

What broke
During development, I encountered dependency compatibility issues involving Vitest and Node.js type definitions. I resolved these by aligning compatible versions and verifying the dependency audit.

I also encountered GitHub authentication conflicts, insufficient purchase-price validation and incomplete financial breakdowns. I identified these through manual testing and corrected them before finalizing the application.
Hosting and cost
- Frontend hosting — Vercel Hobby
- Database — Supabase PostgreSQL
- Authentication — Supabase Anonymous Authentication
- Estimated monthly cost — $0 within free-tier allowances
If 1,000 users accessed the application tomorrow, my first concerns would be anonymous authentication rate limits, unnecessary session creation and increased database requests. I would introduce session creation on the first bookmark, request optimization and usage monitoring.
If I had one more week
1. Monthly NOI for Buy & Hold
   Currently, DealLens displays annual Net Operating Income (NOI). I would also display monthly NOI to help investors understand the estimated monthly income generated by a property after operating expenses. This would make it easier to evaluate recurring income and compare rental opportunities.
2. Flexible inputs for What-If analysis
   Currently, users adjust renovation costs and resale values using percentage-based sliders. I would introduce an option to switch between percentages and direct dollar amounts.

   For example, if a contractor provides a renovation estimate of $32,000, the investor should be able to enter that amount directly instead of calculating the percentage increase manually.
3. Customizable investment assumptions
   I would allow users to customize the following assumptions based on their individual investment circumstances.
   - Selling expenses
   - Closing costs
   - Monthly holding expenses
   - Holding duration
   - Vacancy rate
   - Operating expenses
   This would make the financial analysis more personalized and realistic.
 4. Property verification and listing freshness
   Introduce verified property sources, listing dates, availability tracking and automatic archival of sold properties to improve data reliability.
 5. Personalized user experience
   Allow investors to dismiss unwanted properties, hide previously shortlisted listings and save search preferences to reduce repetitive browsing.
 6. Comprehensive property information
   Introduce verified property photographs, inspection reports, ownership documentation where authorized, renovation history and supporting estimates to help investors conduct deeper research.
 7. Rental income growth simulation
   I would introduce a feature that allows   investors  to estimate how changes in monthly rent could affect their long-term returns. Users could enter either a revised monthly rent or an expected annual rent growth percentage.

   The application would automatically recalculate:
      - Monthly and annual rental income
      - Vacancy allowance
      - Operating expenses
      - Monthly and annual NOI
      - Yield on cost
      - Projected returns over 1, 3 and 5 years
   I would also allow users to simulate rent decreases to evaluate potential downside risks.
 8. Neighborhood Insights and Nearby Amenities
   I would introduce a location-based feature that helps investors understand what makes a property's neighborhood attractive beyond its financial metrics.

   Users could explore nearby amenities, including:
   - Grocery stores and supermarkets
   - Hospitals and healthcare facilities
   - Schools and universities
   - Public transportation
   - Movie theaters and entertainment centers
   - Restaurants and shopping malls
   - Parks and recreational facilities
   - Tourist attractions and landmarks
   - Major employment centers
   I would also display the distance and estimated travel time to these locations using an interactive map.

   For example, two properties may offer similar financial returns, but one may have better access to transportation, healthcare and shopping facilities. This additional information could help investors make a more informed decision based on potential tenant demand, rental attractiveness and resale potential.
 9. Personal User Accounts and Authentication
   Currently, DealLens uses anonymous authentication to allow users to shortlist properties without requiring registration.
   In the future, I would introduce personal user accounts that allow investors to:
      - Access shortlisted properties across multiple devices.
      - Save customized investment assumptions.
      - Save and revisit What-If scenarios.
      - Track previously viewed and dismissed properties.
      - Set personalized investment preferences.
      - Receive notifications about new matching opportunities and price changes.
   I would also allow users to transfer their existing anonymous shortlist to their personal account when they register, ensuring they do not lose previously saved properties.
   This would make DealLens more personalized while maintaining a simple onboarding experience for first-time users.