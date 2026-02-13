
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyCbVi4YlyYJtZ25BVZIGLUdwxA6WHMwXfc");

async function listModels() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Dummy init to get client, or use explicit manager if SDK supports
        // valid way in SDK is usually via valid model or nothing?
        // Looking at SDK docs, usually it's genAI.getGenerativeModel... 
        // actually, there isn't a direct listModels on the client instance in some versions?
        // Let's try to validly use a known one or just catch the error.

        // Actually, looking at the error message: "Call ListModels to see the list"
        // In node SDK it might not be directly exposed easily without digging. 
        // But let's verify if 'gemini-1.5-flash-001' works.

        console.log("Testing gemini-1.5-flash-001...");
        const model001 = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });
        const result = await model001.generateContent("Hello");
        console.log("gemini-1.5-flash-001 works!");

    } catch (error) {
        console.error("Error:", error.message);
    }
}

listModels();
