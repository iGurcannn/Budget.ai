
import { ApifyClient } from 'apify-client';


// Initialize the ApifyClient with API token
const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN,
});

export type FoodItem = {
    name: string;
    price: number;
    unit: string; // 'kg', 'pack', 'L', 'lb'
    source: string;
    lastUpdated: Date;
    currency: string;
};

// Key items to track for the meal plan
const STAPLE_ITEMS = [
    "Great Value Large White Eggs",
    "Great Value Boneless Skinless Chicken Breast",
    "Great Value Plain Nonfat Greek Yogurt",
    "Great Value Long Grain Enriched Rice",
    "Starkist Chunk Light Tuna in Water"
];

// Using a reliable Walmart Scraper (e.g., 'nomad/walmart-scraper' or similar generic one)
// We will use 'apify/walmart-scraper' if available, or a known working one. 
// For this implementation, we'll try to find the lowest price item for each search term.
const ACTOR_ID = "jwk8/walmart-scraper"; // A popular Walmart scraper

export async function fetchCurrentPrices(): Promise<FoodItem[]> {
    if (!process.env.APIFY_API_TOKEN) {
        console.warn("Apify Token missing. Using fallback prices.");
        return getFallbackPrices();
    }

    try {
        console.log("Fetching live prices from Walmart US via Apify...");

        // We will run searches in parallel but limited to avoiding hitting rate limits too hard
        // Since free tier is limited, we might want to just do one search or a few.
        // Optimization: Search for "Groceries"? No, too vague.
        // We will do individual searches for precision.

        const promises = STAPLE_ITEMS.map(async (query) => {
            try {
                // Input schema varies by actor. Common is 'search' or 'startUrls' with search URLs.
                // For "jwk8/walmart-scraper", it accepts 'search' parameter.
                const run = await client.actor(ACTOR_ID).call({
                    search: query,
                    maxItems: 1, // We only need the top result (usually the "Great Value" one we asked for)
                    proxy: { useApifyProxy: true }
                });

                const { items } = await client.dataset(run.defaultDatasetId).listItems();

                if (items && items.length > 0) {
                    const item: any = items[0];
                    // Normalize data (schema depends on actor, usually has name, price, offerPrice etc.)
                    const priceObj = item.offer?.price || item.price || item.currentPrice;
                    const price = typeof priceObj === 'number' ? priceObj : parseFloat(priceObj?.amount || '0');

                    return {
                        name: item.name || query,
                        price: price || 0,
                        unit: "unit", // Simplification, scraping unit is hard
                        source: "Walmart US",
                        lastUpdated: new Date(),
                        currency: "USD"
                    };
                }
                return null;
            } catch (e) {
                console.warn(`Failed to scrape ${query}:`, e);
                return null;
            }
        });

        const results = await Promise.all(promises);
        const validResults = results.filter(r => r !== null) as FoodItem[];

        if (validResults.length === 0) {
            throw new Error("No items scraped successfully.");
        }

        // Merge with fallbacks for any missing items
        const fallbacks = getFallbackPrices();
        // Return valid results, filling gaps with fallbacks if needed (naive merge)
        return [...validResults, ...fallbacks.slice(validResults.length)];

    } catch (error) {
        console.error("Apify Fetch Error:", error);
        return getFallbackPrices();
    }
}

function getFallbackPrices(): FoodItem[] {
    return [
        { name: "Eggs (12-pack)", price: 2.50, unit: "pack", source: "Walmart Fallback", lastUpdated: new Date(), currency: "USD" },
        { name: "Chicken Breast", price: 3.14, unit: "lb", source: "Walmart Fallback", lastUpdated: new Date(), currency: "USD" },
        { name: "Greek Yogurt", price: 3.98, unit: "tub", source: "Walmart Fallback", lastUpdated: new Date(), currency: "USD" },
        { name: "Oats", price: 3.98, unit: "canister", source: "Walmart Fallback", lastUpdated: new Date(), currency: "USD" },
        { name: "Rice (White)", price: 1.88, unit: "bag", source: "Walmart Fallback", lastUpdated: new Date(), currency: "USD" },
        { name: "Tuna", price: 0.98, unit: "can", source: "Walmart Fallback", lastUpdated: new Date(), currency: "USD" },
    ];
}
