"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Calculator, Wallet, Activity } from "lucide-react";
import { calculatePlanTargets, UserStats } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { saveOnboardingData, saveMealPlan } from "@/lib/services/profile";

// Data types
type OnboardingData = {
    currentWeight: string;
    targetWeight: string;
    height: string;
    age: string;
    gender: "male" | "female";
    activityLevel: "sedentary" | "light" | "moderate" | "active" | "athlete";
    budget: string;
};

const initialData: OnboardingData = {
    currentWeight: "",
    targetWeight: "",
    height: "",
    age: "",
    gender: "male",
    activityLevel: "sedentary",
    budget: "",
};

export default function OnboardingPage() {
    const [step, setStep] = useState(1);
    const [data, setData] = useState<OnboardingData>(initialData);

    const updateData = (key: keyof OnboardingData, value: any) => {
        setData((prev) => ({ ...prev, [key]: value }));
    };

    const nextStep = () => setStep((prev) => prev + 1);
    const prevStep = () => setStep((prev) => Math.max(1, prev - 1));

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-[-20%] left-[-20%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-20%] w-[50%] h-[50%] bg-secondary/20 blur-[120px] rounded-full pointer-events-none" />

            <div className="w-full max-w-lg space-y-8 z-10">
                {/* Progress Bar */}
                <div className="w-full h-1 bg-secondary/10 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${(step / 4) * 100}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <Step1_Basics
                            key="step1"
                            data={data}
                            updateData={updateData}
                            onNext={nextStep}
                        />
                    )}
                    {step === 2 && (
                        <Step2_Activity
                            key="step2"
                            data={data}
                            updateData={updateData}
                            onNext={nextStep}
                            onBack={prevStep}
                        />
                    )}
                    {step === 3 && (
                        <Step3_Budget
                            key="step3"
                            data={data}
                            updateData={updateData}
                            onNext={nextStep}
                            onBack={prevStep}
                        />
                    )}
                    {step === 4 && (
                        <Step4_Review
                            key="step4"
                            data={data}
                            onBack={prevStep}
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Steps Components ---

interface StepProps {
    data: OnboardingData;
    updateData: (key: keyof OnboardingData, value: any) => void;
    onNext: () => void;
    onBack?: () => void;
}

function Step1_Basics({ data, updateData, onNext }: StepProps) {
    const isValid = data.currentWeight && data.height && data.age;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
        >
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold tracking-tight text-foreground">Let's get to know you</h1>
                <p className="text-muted-foreground text-lg">To build the perfect plan, we need your base stats.</p>
            </div>

            <Card className="border-0 shadow-xl bg-card/50 backdrop-blur-sm">
                <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Height (cm)"
                            type="number"
                            placeholder="175"
                            value={data.height}
                            onChange={(e) => updateData("height", e.target.value)}
                            className="bg-background/50"
                        />
                        <Input
                            label="Weight (kg)"
                            type="number"
                            placeholder="75"
                            value={data.currentWeight}
                            onChange={(e) => updateData("currentWeight", e.target.value)}
                            className="bg-background/50"
                        />
                    </div>

                    <Input
                        label="Age"
                        type="number"
                        placeholder="25"
                        value={data.age}
                        onChange={(e) => updateData("age", e.target.value)}
                        className="bg-background/50"
                    />

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Gender</label>
                        <div className="flex gap-4">
                            {["male", "female"].map((g) => (
                                <button
                                    key={g}
                                    onClick={() => updateData("gender", g)}
                                    className={cn(
                                        "flex-1 p-4 rounded-xl border transition-all text-sm font-medium",
                                        data.gender === g
                                            ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-[1.02]"
                                            : "bg-background/50 border-input hover:bg-accent text-muted-foreground"
                                    )}
                                >
                                    {g.charAt(0).toUpperCase() + g.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Button
                onClick={onNext}
                disabled={!isValid}
                size="lg"
                className="w-full text-lg h-14 rounded-xl shadow-lg shadow-primary/20"
            >
                Next <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
        </motion.div>
    );
}

function Step2_Activity({ data, updateData, onNext, onBack }: StepProps) {
    const levels = [
        { value: "sedentary", title: "Sedentary", desc: "Desk job, little exercise" },
        { value: "light", title: "Lightly Active", desc: "1-3 days/week exercise" },
        { value: "moderate", title: "Moderately Active", desc: "3-5 days/week exercise" },
        { value: "active", title: "Very Active", desc: "6-7 days/week hard exercise" },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
        >
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold tracking-tight text-foreground">How active are you?</h1>
                <p className="text-muted-foreground text-lg">This helps us calculate your TDEE properly.</p>
            </div>

            <div className="grid gap-4">
                {levels.map((level) => (
                    <button
                        key={level.value}
                        onClick={() => updateData("activityLevel", level.value)}
                        className={cn(
                            "p-5 rounded-2xl border text-left transition-all relative overflow-hidden group hover:scale-[1.01] hover:shadow-md bg-card/50 backdrop-blur-sm",
                            data.activityLevel === level.value
                                ? "border-primary bg-primary/10 ring-1 ring-primary shadow-lg shadow-primary/10"
                                : "border-border hover:border-primary/50"
                        )}
                    >
                        <div className="font-semibold text-lg">{level.title}</div>
                        <div className="text-sm text-muted-foreground">{level.desc}</div>
                        {data.activityLevel === level.value && (
                            <div className="absolute top-5 right-5 text-primary">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                >
                                    <Check size={20} />
                                </motion.div>
                            </div>
                        )}
                    </button>
                ))}
            </div>

            <div className="flex gap-4">
                <Button variant="outline" size="lg" onClick={onBack} className="flex-1">
                    Back
                </Button>
                <Button onClick={onNext} size="lg" className="flex-[2] shadow-lg shadow-primary/20 h-14 rounded-xl">
                    Next <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
            </div>
        </motion.div>
    );
}

function Step3_Budget({ data, updateData, onNext, onBack }: StepProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
        >
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold tracking-tight text-foreground">Your Monthly Budget?</h1>
                <p className="text-muted-foreground text-lg">We'll optimize every meal to fit this limit.</p>
            </div>

            <Card className="border-0 shadow-xl bg-card/50 backdrop-blur-sm overflow-visible">
                <CardContent className="p-8 flex flex-col items-center justify-center space-y-6">
                    <div className="relative w-full max-w-xs group">
                        <Wallet className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={24} />
                        <input
                            type="number"
                            value={data.budget}
                            onChange={(e) => updateData("budget", e.target.value)}
                            placeholder="5000"
                            className="w-full pl-16 pr-12 py-8 text-4xl font-black text-center rounded-3xl border-2 border-border bg-background/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none shadow-inner transition-all"
                        />
                        <span className="absolute right-6 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">TL</span>
                    </div>
                </CardContent>
            </Card>

            <p className="text-center text-sm text-muted-foreground">Recommended minimum: 3000 TL</p>

            <div className="flex gap-4">
                <Button variant="outline" size="lg" onClick={onBack} className="flex-1">
                    Back
                </Button>
                <Button
                    onClick={onNext}
                    disabled={!data.budget}
                    size="lg"
                    className="flex-[2] shadow-lg shadow-primary/20 h-14 rounded-xl"
                >
                    Complete Analysis <Check className="ml-2 w-5 h-5" />
                </Button>
            </div>
        </motion.div>
    )
}

function Step4_Review({ data, onBack }: { data: OnboardingData, onBack: () => void }) {
    // TDEE Calculation logic
    const weight = parseFloat(data.currentWeight);
    const height = parseFloat(data.height);
    const age = parseFloat(data.age);
    const isMale = data.gender === "male";

    let bmr = (10 * weight) + (6.25 * height) - (5 * age) + (isMale ? 5 : -161);
    const multipliers: any = {
        sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9,
    };
    const tdee = Math.round(bmr * (multipliers[data.activityLevel] || 1.2));

    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true);
        try {
            // TDEE Calculation logic via Core Engine
            const stats: UserStats = {
                weight: parseFloat(data.currentWeight),
                height: parseFloat(data.height),
                age: parseFloat(data.age),
                gender: data.gender,
                activityLevel: data.activityLevel,
                budget: parseFloat(data.budget)
            };

            const targets = calculatePlanTargets(stats);

            // Call AI API
            const response = await fetch("/api/generate-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userStats: stats, macroTargets: targets }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error("API Error Details:", errorData);
                throw new Error(errorData.error || `Server Error: ${response.status}`);
            }

            const mealPlan = await response.json();

            // Save to Supabase
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await saveOnboardingData(user.id, {
                    email: user.email,
                    weight: stats.weight,
                    height: stats.height,
                    age: stats.age,
                    gender: stats.gender,
                    activity_level: stats.activityLevel,
                    daily_budget: stats.budget,
                    target_calories: targets.dailyCalories,
                    target_protein: targets.protein,
                });

                await saveMealPlan(user.id, mealPlan);
            } else {
                // Fallback for non-authenticated users (though likely auth is required) or if in development
                console.warn("No user found, cannot save to DB");
            }

            router.push("/dashboard");
        } catch (error: any) {
            console.error("Plan Generation Error:", error);
            alert(`Failed to generate plan: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="space-y-6 text-center"
        >
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary mb-6 ring-4 ring-primary/5">
                <Activity size={48} />
            </div>

            <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tight text-foreground">All Set!</h1>
                <p className="text-muted-foreground text-lg">Here is your daily target based on your profile.</p>
            </div>

            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent border shadow-2xl">
                <CardContent className="p-8 space-y-2">
                    <div className="text-sm font-bold text-primary uppercase tracking-widest">Daily Calories</div>
                    <div className="text-6xl font-black text-foreground tracking-tighter">
                        {tdee} <span className="text-2xl font-medium text-muted-foreground">kcal</span>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
                <Card className="bg-card/50 backdrop-blur-sm">
                    <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground mb-1">Protein Goal</div>
                        <div className="text-2xl font-bold text-foreground">{(weight * 2).toFixed(0)}g</div>
                    </CardContent>
                </Card>
                <Card className="bg-card/50 backdrop-blur-sm">
                    <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground mb-1">Budget/Day</div>
                        <div className="text-2xl font-bold text-foreground">{(parseFloat(data.budget) / 30).toFixed(0)} TL</div>
                    </CardContent>
                </Card>
            </div>

            <Button
                onClick={handleGenerate}
                disabled={isLoading}
                size="lg"
                className="w-full text-lg h-16 rounded-2xl shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all font-bold"
            >
                {isLoading ? "Generating Your Plan..." : "Generate My Plan"}
            </Button>

            <button onClick={onBack} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Edit Profile
            </button>

        </motion.div>
    )
}
