
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyCbVi4YlyYJtZ25BVZIGLUdwxA6WHMwXfc");

async function testGeneration() {
    const modelName = "gemini-2.0-flash";
    console.log(`Testing generation with ${modelName}...`);

    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Give me a breakfast idea for muscle gain.");
        const response = await result.response;
        console.log("Success! Response:", response.text());
    } catch (error) {
        console.error(`Error with ${modelName}:`, error.message);
    }
}

testGeneration();
