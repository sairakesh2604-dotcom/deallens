# AI Interaction Log — DealLens

## Tools I used

I used ChatGPT (6.3 Astra Light) throughout the development of DealLens for requirement analysis, brainstorming, financial calculations, UI design, code generation, debugging, testing and deployment guidance.

## Three prompts that mattered

1. **How can we make real estate investment terminology easier for users to understand?**

   This led to an interactive Investment Guide with financial definitions, formulas and worked examples. I also wanted users to understand the difference between gross spread and estimated net profit, including which expenses were deducted.

2. **How can we combine property photographs with financial analysis to improve the user experience?**

   I selected a hybrid design combining illustrative property photographs with investment metrics, recommendations and detailed financial breakdowns.

3. **How can we prevent users from entering unrealistic values in the maximum purchase price field?**

   During manual testing, I discovered that the input accepted excessively large numbers. I requested input validation, resulting in a seven-digit limit and restrictions on invalid characters.

## Where the AI was wrong

The initial AI-generated stress-testing interface displayed adjusted profit and ROI but omitted adjusted selling expenses and total investment. I identified this while verifying the calculations and requested a detailed side-by-side breakdown of original and adjusted values.

The initial maximum price field also accepted unrealistic values. Although the filtering logic was mathematically correct, the input validation was insufficient. We corrected this by restricting accepted input.

Another issue involved Vitest dependency compatibility. The AI initially recommended downgrading Vitest before confirming my Node.js runtime. After encountering vulnerability warnings, I checked the installed versions and package requirements. Updating the Node.js type definitions and installing Vitest 5.1.2 resolved the issue.

## How I verified the work

I verified financial calculations through manual arithmetic, automated testing and direct interaction with the application.

For example, I tested a 20% increase in renovation expenses and a 10% decrease in resale value for 1525 Hickory Ln.

The expected results were:

- Adjusted resale value: $228,600
- Adjusted total investment: $192,120
- Adjusted selling expenses: $13,716
- Estimated profit: $22,764
- Project ROI: 11.85%

I compared these results with the application's output.

Additional verification included:

- 40 passing automated tests covering financial calculations, ranking rules, edge cases and dataset integrity.
- TypeScript compilation, ESLint checks and successful production builds.
- Dependency auditing with zero reported vulnerabilities.
- Manual boundary testing of financial inputs.
- Bookmark persistence and separate browser session testing.
- Desktop, physical mobile device and production website testing.

## What I did without AI

After evaluating the three challenge tracks with AI assistance, I selected the Investor Marketplace because it aligned with my technical experience and interest in solving a real-world investment problem.

I independently questioned financial assumptions, identified missing information and tested the application from an investor's perspective.

After deployment, I conducted an additional product review against our original plan. I identified incomplete educational content and insufficient input validation, which led to further improvements.

I personally configured GitHub, Supabase and Vercel, executed the tests and deployed the application with AI guidance.

This experience reinforced the importance of engineering accountability. I would independently verify AI-generated financial calculations, database permissions, security configurations and dependency recommendations before trusting them in production. I would also avoid sharing privileged credentials and database passwords with AI tools.

## Full history

The complete ChatGPT interaction history is provided separately through the conversation link included in my challenge submission email.