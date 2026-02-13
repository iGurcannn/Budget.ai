
"use client";

import { useEffect, useState } from "react";
import { Activity, Apple, Dumbbell, TrendingUp, Plus, AlertCircle, Trash2, Camera } from "lucide-react";
import Link from "next/link";
import { Card as UICard, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExtraItemModal } from "@/components/dashboard/ExtraItemModal";
import { FoodAnalysisModal } from "@/components/dashboard/FoodAnalysisModal";
import { ShoppingListModal } from "@/components/dashboard/ShoppingListModal";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { getProfile, getLatestMealPlan, UserProfile } from "@/lib/services/profile";
import { getDailyLogs, addDailyLog, deleteDailyLog, DailyLog } from "@/lib/services/logs";
import { DraggableMealList } from "@/components/dashboard/DraggableMealList";
import { BudgetChart } from "@/components/dashboard/BudgetChart";

export default function DashboardPage() {
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [mealPlan, setMealPlan] = useState<any>(null);
    const [meals, setMeals] = useState<any[]>([]); // Local state for draggable meals
    const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);

    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        async function loadData() {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    window.location.href = "/auth";
                    return;
                }
                setUser(user);

                const [profileData, planData, logsData] = await Promise.all([
                    getProfile(user.id),
                    getLatestMealPlan(user.id),
                    getDailyLogs(user.id, today)
                ]);

                setProfile(profileData);
                setMealPlan(planData);

                // Initialize meals with IDs for drag and drop
                if (planData?.meals) {
                    setMeals(planData.meals.map((m: any, i: number) => ({
                        ...m,
                        id: m.id || `meal-${i}-${Date.now()}`
                    })));
                }

                setDailyLogs(logsData || []);

                // Check Subscription
                if (profileData?.subscription_status === 'trial' && profileData.trial_ends_at) {
                    if (new Date(profileData.trial_ends_at) < new Date()) {
                        window.location.href = "/pricing";
                    }
                }
            } catch (error) {
                console.error("Error loading dashboard:", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [today]);

    const handleAddExtra = async (item: any) => {
        if (!user) return;
        try {
            const newLog = await addDailyLog(user.id, {
                item_name: item.name,
                calories: item.calories,
                cost: item.price || 0,
                date: today
            });
            if (newLog) {
                setDailyLogs(prev => [...prev, newLog]);
            }
        } catch (error) {
            console.error("Failed to add log", error);
        }
    };

    const handleDeleteLog = async (id: number) => {
        try {
            await deleteDailyLog(id);
            setDailyLogs(prev => prev.filter(l => l.id !== id));
        } catch (error) {
            console.error("Failed to delete log", error);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4 animate-pulse">
            <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <p className="text-muted-foreground font-medium">Loading Dashboard...</p>
        </div>
    );

    const stats = profile ? {
        dailyCalories: profile.target_calories || 2000,
        protein: profile.target_protein || 150,
        dailyBudget: profile.daily_budget || 0
    } : { dailyCalories: 2000, protein: 150, dailyBudget: 0 };

    // const meals = mealPlan?.meals || []; // Removed, using state 'meals' instead

    // ... (existing imports)
    // Calculate Totals
    const plannedCalories = mealPlan?.total_calories || stats.dailyCalories;
    const extraCalories = dailyLogs.reduce((acc, item) => acc + item.calories, 0);
    const totalConsumed = plannedCalories + extraCalories;
    const calorieLimit = stats.dailyCalories;
    const isOverLimit = totalConsumed > calorieLimit;
    const excessAmount = Math.max(0, totalConsumed - calorieLimit);
    const progressPercent = Math.min(100, (totalConsumed / calorieLimit) * 100);

    // Calculate Budget
    const plannedCost = mealPlan?.total_estimated_cost || 0;
    const extraCost = dailyLogs.reduce((acc, item) => acc + (item.cost || 0), 0);
    const totalSpent = plannedCost + extraCost;

    return (
        <div className="min-h-screen bg-background text-foreground p-6 md:p-12">
            {/* Header ... */}

            <main className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {/* Stats Cards ... */}
                <StatCard
                    title="Calories"
                    value={totalConsumed}
                    unit="kcal"
                    icon={<Activity size={24} />}
                    trendColor={isOverLimit ? "text-rose-500" : "text-primary"}
                    description={isOverLimit ? `Over by ${excessAmount} kcal` : `Goal: ${calorieLimit} kcal`}
                    variant={isOverLimit ? "danger" : "default"}
                />
                <StatCard
                    title="Protein"
                    value={mealPlan?.total_protein || 0}
                    unit="g"
                    icon={<Dumbbell size={24} />}
                    description={`Goal: ${stats.protein}g`}
                />
                <StatCard
                    title="Budget"
                    value={`$${totalSpent.toFixed(2)}`}
                    unit=""
                    icon={<TrendingUp size={24} />}
                    description={`Daily: $${stats.dailyBudget.toFixed(2)}`}
                />
                <UICard className="border-border/50 shadow-sm hover:shadow-md transition-shadow flex items-center justify-center p-6">
                    <div className="flex flex-col sm:flex-row gap-4 w-full">
                        <Button onClick={() => setIsModalOpen(true)} className="flex-1 py-6 text-lg">
                            <Plus className="mr-2" /> Add Extra
                        </Button>
                        <Button onClick={() => setIsCameraOpen(true)} className="flex-1 py-6 text-lg">
                            <Camera className="mr-2" /> Scan Food
                        </Button>
                    </div>
                </UICard>

                {/* Main Content Area - Meal Plan */}
                <div className="md:col-span-2 lg:col-span-3 space-y-6">
                    {/* Calorie Progress Bar */}
                    <div className="w-full bg-secondary/10 rounded-full h-4 overflow-hidden relative">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full ${isOverLimit ? "bg-rose-500" : "bg-primary"}`}
                        />
                        {/* Limit Marker */}
                        <div className="absolute top-0 bottom-0 w-0.5 bg-black/20 left-[100%]" style={{ left: `${Math.min(100, (calorieLimit / Math.max(calorieLimit, totalConsumed)) * 100)}%` }} />
                    </div>
                    {isOverLimit && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-rose-500/10 border border-rose-500/20 text-rose-600 p-4 rounded-xl flex items-center gap-3"
                        >
                            <AlertCircle className="w-5 h-5" />
                            <span className="font-medium">You've exceeded your calorie goal! Try to reduce your next meal or do some extra cardio.</span>
                        </motion.div>
                    )}

                    <UICard className="border-0 shadow-lg bg-card/80 backdrop-blur-sm overflow-hidden">
                        <div className="h-2 bg-gradient-to-r from-primary to-secondary" />
                        <CardContent className="p-8">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <Apple className="text-primary" /> Your Optimized Meal Plan
                            </h2>

                            {meals.length > 0 ? (
                                <DraggableMealList meals={meals} onReorder={setMeals} />
                            ) : (
                                <div className="min-h-[200px] flex flex-col items-center justify-center text-center space-y-4">
                                    <p className="text-muted-foreground">No plan generated yet.</p>
                                    <Link href="/onboarding">
                                        <Button>Generate Plan</Button>
                                    </Link>
                                </div>
                            )}

                            {/* Extra Items List */}
                            {dailyLogs.length > 0 && (
                                <div className="mt-8 pt-8 border-t border-dashed border-secondary/30">
                                    <h3 className="text-xl font-bold mb-4 text-rose-500 flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5" /> Extra Treats
                                    </h3>
                                    <div className="space-y-2">
                                        {dailyLogs.map((item, idx) => (
                                            <div key={item.id} className="flex justify-between items-center p-3 rounded-lg bg-rose-50 border border-rose-100 dark:bg-rose-900/10 dark:border-rose-900/30 group">
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-rose-700 dark:text-rose-300">{item.item_name}</span>
                                                    <span className="text-xs text-rose-500/70">{new Date(item.created_at || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="font-bold text-rose-600 dark:text-rose-400">+{item.calories} kcal</span>
                                                    <button
                                                        onClick={() => handleDeleteLog(item.id)}
                                                        className="text-rose-400 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </CardContent>
                    </UICard>
                </div>

                {/* Right Side Panel (Budget & Workout) */}
                <div className="md:col-span-2 lg:col-span-1 space-y-6">
                    {/* Budget Chart */}
                    <div className="h-auto">
                        <BudgetChart spent={totalSpent} budget={stats.dailyBudget} />
                    </div>

                    <UICard className="border-primary/10 bg-gradient-to-br from-primary/5 to-transparent">
                        <CardContent className="p-6 flex flex-col h-full space-y-6">
                            <div className="flex items-center gap-4 border-b border-primary/10 pb-4">
                                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                    <Dumbbell size={24} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold">Today's Workout</h2>
                                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide text-primary">
                                        {mealPlan?.workout?.focus || "Loading..."}
                                    </p>
                                </div>
                            </div>

                            {mealPlan?.workout?.exercises ? (
                                <ul className="space-y-4">
                                    {mealPlan.workout.exercises.map((ex: any, i: number) => (
                                        <li key={i} className="group">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="font-medium group-hover:text-primary transition-colors">{ex.name}</span>
                                                <span className="text-xs bg-secondary/10 px-2 py-1 rounded text-muted-foreground whitespace-nowrap">{ex.reps}</span>
                                            </div>
                                            <div className="h-0.5 w-full bg-secondary/5 group-hover:bg-primary/20 transition-colors" />
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                                    No workout generated.
                                </div>
                            )}
                        </CardContent>
                    </UICard>
                </div>
            </main>

            <ExtraItemModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddExtra}
            />

            <FoodAnalysisModal
                isOpen={isCameraOpen}
                onClose={() => setIsCameraOpen(false)}
                onAdd={handleAddExtra}
            />

            <ShoppingListModal
                isOpen={isShoppingListOpen}
                onClose={() => setIsShoppingListOpen(false)}
                initialIngredients={mealPlan?.shopping_list || meals.map((m: any) => m.food || m.name)}
            />
        </div>
    );
}

function StatCard({ title, value, unit, icon, trendColor = "text-muted-foreground", description, variant = "default" }: any) {
    const isDanger = variant === "danger";
    return (
        <UICard className={`border-border/50 shadow-sm hover:shadow-md transition-shadow ${isDanger ? "bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-900/30" : ""}`}>
            <CardContent className="p-6 flex items-center justify-between">
                <div>
                    <p className={`text-sm font-medium mb-1 ${isDanger ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground"}`}>{title}</p>
                    <div className={`text-2xl font-bold tracking-tight ${isDanger ? "text-rose-700 dark:text-rose-300" : trendColor}`}>
                        {value} <span className="text-sm font-normal text-muted-foreground">{unit}</span>
                    </div>
                    {description && (
                        <p className={`text-xs mt-1 ${isDanger ? "text-rose-500 font-bold" : "text-muted-foreground"}`}>
                            {description}
                        </p>
                    )}
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isDanger ? "bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400" : "bg-secondary/10 text-primary"}`}>
                    {icon}
                </div>
            </CardContent>
        </UICard>
    )
}
