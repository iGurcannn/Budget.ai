# BudgetFit AI

**Budget-aware meal planning for fitness goals.** BudgetFit AI builds a high-protein daily meal plan and grocery list that fits your food budget, using your body stats and an AI meal planner.

## Features

- **Onboarding flow:** collects weight, height, age, gender, activity level and food budget
- **Macro engine:** calculates daily calories with the Mifflin-St Jeor equation, then sets protein, fat and carb targets
- **AI meal plan generator:** creates a daily meal plan within the user's budget and macro targets (Google Gemini)
- **Food photo analysis:** upload a photo of a meal to get estimated calories and macros (Gemini Vision)
- **Smart shopping list:** generates a grocery list from the plan and shows a live total of the selected items
- **Dashboard:** drag-and-drop meal list, budget chart, macro progress and extra-item logging
- **Grocery price data:** fetches staple item prices with Apify scrapers
- **Auth and storage:** user accounts and data with Supabase (PostgreSQL)
- **Dark mode** and **PWA** support (installable on mobile)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion |
| Backend | Next.js API Routes |
| Database & Auth | Supabase (PostgreSQL) |
| AI | Google Gemini API |
| Data | Apify |

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze-food/           # Food photo → calories & macros
│   │   ├── generate-plan/          # AI meal plan generation
│   │   └── generate-shopping-list/ # Grocery list from the plan
│   ├── auth/                       # Sign in / sign up
│   ├── onboarding/                 # User profile setup
│   ├── dashboard/                  # Main app screen
│   └── pricing/
├── components/dashboard/           # Chart, meal list, modals
└── lib/
    ├── engine.ts                   # TDEE & macro calculation
    └── services/                   # Supabase, Apify, logs
db_schema.sql                       # Database tables
```

## Getting Started

```bash
git clone https://github.com/iGurcannn/Budget.ai.git
cd Budget.ai
npm install
```

Create a `.env.local` file in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
APIFY_API_TOKEN=your_apify_token
```

Run `db_schema.sql` in the Supabase SQL editor, then start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Author

**İbrahim Gürcan** · Software Engineering student · [GitHub](https://github.com/iGurcannn)
