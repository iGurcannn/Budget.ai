
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

export async function POST(req: Request) {
    try {
        if (!genAI) {
            return NextResponse.json(
                { error: "Gemini API Key not configured" },
                { status: 500 }
            );
        }

        const formData = await req.formData();
        const file = formData.get("image") as File;

        if (!file) {
            return NextResponse.json(
                { error: "No image file provided" },
                { status: 400 }
            );
        }

        const buffer = await file.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString("base64");

        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

        const prompt = `
        Analyze this food image and return a JSON object with the following structure:
        {
            "foodName": "Name of the dish",
            "calories": 0,
            "macros": {
                "protein": 0,
                "carbs": 0,
                "fat": 0
            },
            "ingredients": [
                { "name": "Ingredient 1", "calories": 50, "amount": "approx amount" },
                { "name": "Ingredient 2", "calories": 30, "amount": "approx amount" }
            ],
            "healthScore": 0, 
            "healthReason": "Brief explanation why (1-10, where 10 is very healthy)"
        }
        
        Ensure the health score is based on nutritional value (whole foods, high protein = high score; processed, high sugar = low score).
        Return ONLY valid JSON.
        `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: file.type,
                },
            },
        ]);

        const response = await result.response;
        const text = response.text();

        // Clean markdown code blocks if present
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data = JSON.parse(jsonStr);

        return NextResponse.json(data);
    } catch (error) {
        if (String(error).includes("429") || String(error).includes("Quota")) {
            console.warn("Quota exceeded, returning mock data.");
            return NextResponse.json({
                foodName: "Grilled Chicken Salad (Mock)",
                calories: 450,
                macros: { protein: 40, carbs: 12, fat: 20 },
                ingredients: [
                    { name: "Chicken Breast", calories: 200, amount: "150g" },
                    { name: "Mixed Greens", calories: 20, amount: "2 cups" },
                    { name: "Olive Oil", calories: 120, amount: "1 tbsp" },
                    { name: "Tomatoes", calories: 30, amount: "1 medium" }
                ],
                healthScore: 9,
                healthReason: "High protein, low carb, healthy fats. Excellent choice! (Mock Analysis)"
            });
        }

        return NextResponse.json(
            { error: `Analysis Error: ${error instanceof Error ? error.message : String(error)}` },
            { status: 500 }
        );
    }
}
