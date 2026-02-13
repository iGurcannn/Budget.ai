
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

export async function POST(req: Request) {
    try {
        if (!genAI) {
            // Mock response if no key (for testing/fallback)
            return NextResponse.json({
                categories: [
                    {
                        name: "Produce",
                        items: [
                            { name: "Bananas", amount: "1 bunch", price: 1.50 },
                            { name: "Spinach", amount: "1 bag", price: 2.00 }
                        ]
                    }
                ],
                totalEstimatedPrice: 3.50
            });
        }

        const { ingredients } = await req.json();

        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

        const prompt = `
        You are a smart shopping assistant. 
        I have a list of ingredients from a meal plan: ${JSON.stringify(ingredients)}.
        
        Please:
        1. Consolidate similar items (e.g. "2 eggs" + "3 eggs" = "5 eggs").
        2. Group them by supermarket category (Produce, Dairy, Meat, Pantry, etc.).
        3. Estimate the price for each item at Walmart (US Market) in USD.
        4. Calculate the total estimated cost.
        
        Return ONLY valid JSON with this structure:
        {
            "categories": [
                {
                    "name": "Category Name",
                    "items": [
                        { "name": "Item Name", "amount": "Total Amount", "price": 0.00 }
                    ]
                }
            ],
            "totalEstimatedPrice": 0.00
        }
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data = JSON.parse(jsonStr);

        return NextResponse.json(data);

    } catch (error) {
        console.error("Shopping List Error:", error);
        return NextResponse.json(
            { error: "Failed to generate shopping list" },
            { status: 500 }
        );
    }
}
