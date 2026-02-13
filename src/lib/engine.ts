
export type UserStats = {
    weight: number; // kg
    height: number; // cm
    age: number;
    gender: 'male' | 'female';
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
    budget: number; // Monthly budget in currency
};

export type MacroTargets = {
    dailyCalories: number;
    protein: number; // grams
    carbs: number; // grams
    fats: number; // grams
    dailyBudget: number; // currency
};

const ACTIVITY_MULTIPLIERS = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    athlete: 1.9,
};

/**
 * Calculates the Total Daily Energy Expenditure (TDEE) and Macro targets
 * based on the Mifflin-St Jeor Equation and budget constraints.
 */
export function calculatePlanTargets(stats: UserStats): MacroTargets {
    // 1. Calculate BMR (Basal Metabolic Rate) - Mifflin-St Jeor
    const s = stats.gender === 'male' ? 5 : -161;
    const bmr = 10 * stats.weight + 6.25 * stats.height - 5 * stats.age + s;

    // 2. Calculate TDEE
    const multiplier = ACTIVITY_MULTIPLIERS[stats.activityLevel] || 1.2;
    const tdee = Math.round(bmr * multiplier);

    // 3. Calculate Macros
    // Strategy: High Protein for muscle retention/growth
    // Protein: 2g per kg of bodyweight (standard fitness recommendation)
    const protein = Math.round(stats.weight * 2);

    // Fats: ~0.8g per kg (essential for hormones)
    const fats = Math.round(stats.weight * 0.8);

    // Carbs: Remaining calories
    // Protein = 4 kcal/g, Fat = 9 kcal/g, Carbs = 4 kcal/g
    const proteinCals = protein * 4;
    const fatCals = fats * 9;
    const remainingCals = tdee - (proteinCals + fatCals);
    const carbs = Math.max(0, Math.round(remainingCals / 4));

    // 4. Calculate Daily Budget
    const dailyBudget = parseFloat((stats.budget / 30).toFixed(2));

    return {
        dailyCalories: tdee,
        protein,
        carbs,
        fats,
        dailyBudget,
    };
}

/**
 * Placeholder for the AI Meal Generation Algorithm
 * This will later connect to OpenAI or a local optimizer
 */
export function generateMealPlanStructure(targets: MacroTargets) {
    return {
        meta: {
            generatedAt: new Date().toISOString(),
            targets,
        },
        days: Array.from({ length: 7 }).map((_, i) => ({
            day: i + 1,
            meals: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
            costEstimate: 0,
            macros: {
                protein: 0,
                calories: 0
            }
        }))
    };
}
