
"use client";

import { motion } from "framer-motion";
import { DollarSign, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BudgetChartProps {
    spent: number;
    budget: number;
    currency?: string;
}

export function BudgetChart({ spent, budget, currency = "$" }: BudgetChartProps) {
    const percentage = Math.min(100, (spent / budget) * 100);
    const isOverBudget = spent > budget;
    const remaining = Math.max(0, budget - spent);
    const overAmount = Math.max(0, spent - budget);

    return (
        <Card className="border-0 shadow-lg bg-card/80 backdrop-blur-sm overflow-hidden h-full">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-500" />
                    Weekly Budget Analytics
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {/* Main Stats */}
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground font-medium mb-1">Total Spent</p>
                            <div className={`text-3xl font-black tracking-tight ${isOverBudget ? "text-rose-500" : "text-emerald-500"}`}>
                                {currency}{spent.toFixed(2)}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-muted-foreground font-medium mb-1">Budget Limit</p>
                            <div className="text-xl font-bold text-foreground">
                                {currency}{budget.toFixed(2)}
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative h-6 bg-secondary/20 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className={`h-full rounded-full ${isOverBudget
                                ? "bg-gradient-to-r from-rose-500 to-red-600"
                                : "bg-gradient-to-r from-emerald-400 to-emerald-600"
                                }`}
                        />
                        {/* Limit Line (if over budget, user might want to see where the limit was) */}
                        {isOverBudget && (
                            <div
                                className="absolute top-0 bottom-0 w-0.5 bg-white/50 z-10"
                                style={{ left: `${(budget / spent) * 100}%` }}
                            />
                        )}
                    </div>

                    {/* Feedback Message */}
                    <div className={`p-4 rounded-xl flex items-start gap-3 ${isOverBudget
                        ? "bg-rose-500/10 border border-rose-500/20 text-rose-600"
                        : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600"
                        }`}>
                        {isOverBudget ? (
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        ) : (
                            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                        )}
                        <div className="flex flex-col">
                            <span className="font-bold text-sm">
                                {isOverBudget ? "Budget Limit Exceeded" : "Within Budget"}
                            </span>
                            <span className="text-xs opacity-90 mt-1">
                                {isOverBudget
                                    ? `You are ${currency}${overAmount.toFixed(2)} over your weekly goal. Consider swapping a meal for a cheaper option.`
                                    : `Great job! You have ${currency}${remaining.toFixed(2)} remaining for the week.`}
                            </span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
