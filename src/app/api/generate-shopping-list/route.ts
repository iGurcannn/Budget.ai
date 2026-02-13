
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

export async function POST(req: Request) {
    try {
        if (!genAI) {
            throw new Error("Gemini API Key not configured");
        }

        const { ingredients } = await req.json();

        // 1. Basic Validation
        if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
            // Fallback if no ingredients provided
            return NextResponse.json({
                categories: [],
                totalEstimatedPrice: 0
            });
        }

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

        // FALLBACK FOR QUOTA LIMITS
        if (String(error).includes("429") || String(error).includes("Quota")) {
            console.warn("Shopping List Quota Exceeded. Returning Mock Data.");
            return NextResponse.json({
                categories: [
                    {
                        name: "Produce (Mock Data)",
                        items: [
                            { name: "Bananas", amount: "1 bunch", price: 1.50 },
                            { name: "Spinach", amount: "1 bag", price: 2.00 },
                            { name: "Tomatoes", amount: "3 medium", price: 1.20 }
                        ]
                    },
                    {
                        name: "Dairy & Eggs",
                        items: [
                            { name: "Eggs", amount: "1 dozen", price: 3.50 },
                            { name: "Greek Yogurt", amount: "1 tub", price: 4.50 }
                        ]
                    },
                    {
                        name: "Pantry",
                        items: [
                            { name: "Oats", amount: "1 container", price: 2.50 },
                            { name: "Rice", amount: "1 bag", price: 1.80 }
                        ]
                    }
                ],
                totalEstimatedPrice: 17.00
            });
        }

        return NextResponse.json(
            { error: "Failed to generate shopping list" },
            { status: 500 }
        );
    }

} catch (error) {
    console.error("Shopping List Error:", error);
    return NextResponse.json(
        { error: "Failed to generate shopping list" },
        { status: 500 }
    );
}
}
