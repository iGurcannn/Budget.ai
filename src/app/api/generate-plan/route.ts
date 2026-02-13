
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { fetchCurrentPrices } from "@/lib/services/apify";

// Initialize Gemini
const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

export async function POST(req: Request) {
    try {
        const { userStats, macroTargets } = await req.json();

        if (!genAI) {
            throw new Error("Gemini API Key not configured");
        }

        // Fetch latest prices (or fallbacks)
        const marketPrices = await fetchCurrentPrices();
        const priceContext = marketPrices.map(i => `- ${i.name}: ${i.price} TL (${i.unit})`).join("\n");

        const prompt = `
    You are BudgetFit AI, a nutritionist that optimizes muscle gain/fat loss strictly within a budget.
    
    USER PROFILE:
    - Weight: ${userStats.weight}kg
    - Goal: ${userStats.targetWeight ? "Weight Loss" : "Maintenance/Muscle Gain"}
    - Budget: ${macroTargets.dailyBudget} TL per day
    - Protein Goal: ${macroTargets.protein}g
    - Calories: ${macroTargets.dailyCalories} kcal
    
    CURRENT MARKET PRICES (Use these for calculations):
    ${priceContext}
    
    TASK:
    Create a 1-day sample meal plan (Breakfast, Lunch, Dinner, Snack) that hits the protein goal but keeps the cost extremely low.
    ALSO create a simple workout plan for today based on their goal.
    
    RETURN JSON FORMAT ONLY (Do not use Markdown code blocks):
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

        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        // Clean up markdown code blocks if present
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();

        const plan = JSON.parse(text);

        return NextResponse.json(plan);

    } catch (error: any) {
        // DETAILED ERROR LOGGING
        console.error("AI Generation Error Detailed:", error);
        if (error.response) {
            try {
                const errorBody = await error.response.text();
                console.error("Gemini Response Error Body:", errorBody);
            } catch (e) {
                console.error("Could not read error body");
            }
        }

        // FALLBACK SYSTEM
        console.warn("Returning RANDOM Fallback Meal Plan due to API Error.");

        const fallbackPlans = [
            {
                "id": "fallback-1",
                "meals": [
                    { "name": "Breakfast", "food": "FALLBACK 1 - 3 Boiled Eggs + Oatmeal + Coffee", "protein": 24, "calories": 400, "cost": 15 },
                    { "name": "Lunch", "food": "Chicken Breast (200g) + White Rice", "protein": 50, "calories": 600, "cost": 50 },
                    { "name": "Snack", "food": "Greek Yogurt + Banana", "protein": 15, "calories": 200, "cost": 25 },
                    { "name": "Dinner", "food": "Tuna Salad (1 can) + Olive Oil", "protein": 30, "calories": 400, "cost": 30 }
                ],
                "workout": {
                    "focus": "Full Body Strength",
                    "exercises": [
                        { "name": "Push Ups", "reps": "3 sets of 15" },
                        { "name": "Squats", "reps": "4 sets of 20" },
                        { "name": "Lunges", "reps": "3 sets of 12 per leg" }
                    ]
                },
                "total_protein": 119,
                "total_calories": 1600,
                "total_estimated_cost": 120,
                "shopping_list": ["Eggs", "Chicken Breast", "Rice", "Greek Yogurt", "Banana", "Tuna"]
            },
            {
                "id": "fallback-2",
                "meals": [
                    { "name": "Breakfast", "food": "FALLBACK 2 - Curd Cheese (Lor) Omelette + Toast", "protein": 28, "calories": 450, "cost": 20 },
                    { "name": "Lunch", "food": "Lentil Soup + Grilled Chicken Legs", "protein": 45, "calories": 650, "cost": 45 },
                    { "name": "Snack", "food": "Handful of Peanuts + Kefir", "protein": 12, "calories": 250, "cost": 15 },
                    { "name": "Dinner", "food": "Scrambled Eggs (Menemen) + Bread", "protein": 20, "calories": 500, "cost": 25 }
                ],
                "workout": {
                    "focus": "Upper Body Push",
                    "exercises": [
                        { "name": "Pike Push Ups", "reps": "3 sets of 10" },
                        { "name": "Dips (Chair)", "reps": "3 sets of 12" },
                        { "name": "Plank", "reps": "3 sets of 1 min" }
                    ]
                },
                "total_protein": 105,
                "total_calories": 1850,
                "total_estimated_cost": 105,
                "shopping_list": ["Curd Cheese", "Eggs", "Chicken Legs", "Lentils", "Peanuts", "Kefir"]
            },
            {
                "id": "fallback-3",
                "meals": [
                    { "name": "Breakfast", "food": "FALLBACK 3 - 4 Scrambled Eggs + Tomato", "protein": 24, "calories": 350, "cost": 18 },
                    { "name": "Lunch", "food": "Turkey Breast Sandwich + Ayran", "protein": 40, "calories": 550, "cost": 60 },
                    { "name": "Snack", "food": "Protein Bar (or Homemade Oat Bar)", "protein": 20, "calories": 250, "cost": 30 },
                    { "name": "Dinner", "food": "Chicken Salad + Lemon Dressing", "protein": 35, "calories": 400, "cost": 40 }
                ],
                "workout": {
                    "focus": "Lower Body & Core",
                    "exercises": [
                        { "name": "Squat Jumps", "reps": "3 sets of 15" },
                        { "name": "Glute Bridges", "reps": "4 sets of 20" },
                        { "name": "Leg Raises", "reps": "3 sets of 15" }
                    ]
                },
                "total_protein": 119,
                "total_calories": 1550,
                "total_estimated_cost": 148,
                "shopping_list": ["Eggs", "Turkey Breast", "Ayran", "Oats", "Chicken Breast", "Lettuce"]
            }
        ];

        // Pick a random plan
        const randomIndex = Math.floor(Math.random() * fallbackPlans.length);
        const selectedPlan = fallbackPlans[randomIndex];

        return NextResponse.json(selectedPlan);
    }
}
