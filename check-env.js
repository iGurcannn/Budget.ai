
const fs = require('fs');
const path = require('path');

// Manually parse .env.local
try {
    const envPath = path.join(process.cwd(), '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');

    console.log("--- .env.local Content Preview ---");
    envContent.split('\n').forEach(line => {
        if (line.startsWith('OPENAI_API_KEY')) {
            console.log(`OPENAI_API_KEY found: ${line.substring(0, 20)}... (Length: ${line.length})`);
        } else {
            console.log(line);
        }
    });

} catch (err) {
    console.error("Error reading .env.local:", err.message);
}
