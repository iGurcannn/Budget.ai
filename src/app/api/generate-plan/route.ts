
import { OpenAI } from "openai";
import { NextResponse } from "next/server";
import { fetchCurrentPrices } from "@/lib/services/apify";

// Initialize OpenAI only if key is present
const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

export async function POST(req: Request) {
    try {
        const { userStats, macroTargets } = await req.json();

        if (!openai) {
            return NextResponse.json(
                { error: "OpenAI API Key not configured" },
                { status: 503 }
            );
        }

        // Fetch latest prices (or fallbacks)
        const marketPrices = await fetchCurrentPrices();
        const priceContext = marketPrices.map(i => `- ${i.name}: ${i.price} TL (${i.unit})`).join("\n");

        const prompt = `
    You are BudgetFit AI, a nutritionist that optimizes muscle gain/fat loss strictly within a budget.
    
    USER PROFILE:
    - Weight: ${userStats.weight}kg
    - Goal: ${userStats.targetWeight ? "Weight Loss" : "Maintenance/Muscle Gain"}
    - Budget: ${macroTargets.dailyBudget} TL per day (VERY STRICT)
    - Protein Goal: ${macroTargets.protein}g (ESSENTIAL)
    - Calories: ${macroTargets.dailyCalories} kcal
    
    CURRENT MARKET PRICES (Use these for calculations):
    ${priceContext}
    
    TASK:
    Create a 1-day sample meal plan (Breakfast, Lunch, Dinner, Snack) that hits the protein goal but keeps the cost extremely low using local US supermarket prices (Walmart, Trader Joe's, Costco).
    ALSO create a simple workout plan for today based on their goal.
    
    Foods to prioritize (Cheap Protein): Eggs, Chicken Breast, Lentils, Cottage Cheese, Greek Yogurt, Tuna, Oats.
    
    RETURN JSON FORMAT ONLY:
    {
      "meals": [
        { "name": "Breakfast", "food": "3 Boiled Eggs + 50g Oats", "protein": 24, "calories": 400, "cost": 1.50 },
        ...
      ],
      "workout": {
        "focus": "Full Body / Push / Pull",
        "exercises": [
           { "name": "Push Ups", "reps": "3x12" },
           { "name": "Squats", "reps": "4x15" }
        ]
      },
      "total_protein": 0,
      "total_calories": 0,
      "total_estimated_cost": 0,
      "shopping_list": ["item1", "item2"]
    }
    `;

        const completion = await openai.chat.completions.create({
            messages: [{ role: "system", content: "You represent a JSON API." }, { role: "user", content: prompt }],
            model: "gpt-4o",
            response_format: { type: "json_object" },
        });

        const plan = JSON.parse(completion.choices[0].message.content || "{}");

        return NextResponse.json(plan);

    } catch (error: any) {
        console.error("AI Generation Error:", error);

        // FALLBACK: If OpenAI fails (Quota exceeded, etc.), return a high-quality mock plan so the user is not defined.
        console.warn("Returning Fallback Meal Plan due to API Error.");

        const fallbackPlan = {
            "meals": [
                { "name": "Breakfast", "food": "3 Boiled Eggs + 50g Oats + Black Coffee", "protein": 24, "calories": 380, "cost": 1.50 },
                { "name": "Lunch", "food": "6oz Chicken Breast + 1 Cup Rice + Broccoli", "protein": 50, "calories": 550, "cost": 4.50 },
                { "name": "Snack", "food": "1 Cup Greek Yogurt + 1 Apple", "protein": 18, "calories": 180, "cost": 2.00 },
                { "name": "Dinner", "food": "1 Can Tuna + Salad + Olive Oil", "protein": 30, "calories": 400, "cost": 2.50 }
            ],
            "workout": {
                "focus": "Full Body / Hypertrophy",
                "exercises": [
                    { "name": "Push Ups", "reps": "3 sets of 12-15 reps" },
                    { "name": "Bodyweight Squats", "reps": "4 sets of 15-20 reps" },
                    { "name": "Plank", "reps": "3 sets of 45 seconds" },
                    { "name": "Dumbbell Rows (or Water Bottles)", "reps": "3 sets of 12 reps" }
                ]
            },
            "total_protein": 122,
            "total_calories": 1510,
            "total_estimated_cost": 10.50,
            "shopping_list": ["Eggs (12-pack)", "Chicken Breast (1lb)", "Rice (5lb bag)", "Greek Yogurt (Tub)", "Tuna Cans"]
        };

        return NextResponse.json(fallbackPlan);
    }
}
