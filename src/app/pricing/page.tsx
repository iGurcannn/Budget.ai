
"use client";

import { Check, Star, ShieldCheck, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function PricingPage() {
    const router = useRouter();

    const handleSubscribe = () => {
        // Here we would integrate Stripe Checkout
        alert("Redirecting to Stripe Checkout... (Mock)");

        // Simulate successful payment for demo
        setTimeout(() => {
            alert("Payment Successful! Welcome to Pro.");
            router.push("/dashboard");
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-3xl space-y-8 w-full">

                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold uppercase tracking-wide">
                        <Star size={16} fill="currentColor" />
                        Launch Special Offer
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight text-foreground">
                        Upgrade to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">Pro</span>
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-xl mx-auto">
                        Your 7-day trial has ended. Continue saving hundreds on groceries for less than the price of a coffee.
                    </p>
                </div>

                <Card className="w-full max-w-md mx-auto border-2 border-primary shadow-2xl shadow-primary/20 relative overflow-hidden">
                    <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-primary to-emerald-400" />

                    <CardHeader className="pt-10 pb-8">
                        <CardTitle className="text-5xl font-black flex items-center justify-center gap-1">
                            $2.99
                            <span className="text-lg font-medium text-muted-foreground mb-4">/mo</span>
                        </CardTitle>
                        <CardDescription className="text-lg font-medium text-foreground/80">
                            Cancel anytime. No hidden fees.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4 text-left px-8">
                        <Feature text="Unlimited AI Meal Plans" />
                        <Feature text="Daily Market Price Updates" />
                        <Feature text="Custom Workout Plans" />
                        <Feature text="Shopping List Export (PDF)" />
                        <Feature text="Priority Support" />
                    </CardContent>

                    <CardFooter className="p-8 pt-4">
                        <Button
                            onClick={handleSubscribe}
                            size="lg"
                            className="w-full h-14 text-lg font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
                        >
                            <CreditCard className="mr-2" />
                            Subscribe Now
                        </Button>
                        <p className="text-xs text-muted-foreground mt-4 w-full text-center">
                            Secure payment via Stripe. 30-day money-back guarantee.
                        </p>
                    </CardFooter>
                </Card>

                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck size={16} className="text-primary" />
                    <span>Trusted by 15,000+ budget athletes</span>
                </div>
            </div>
        </div>
    );
}

function Feature({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Check size={14} strokeWidth={3} />
            </div>
            <span className="font-medium text-foreground/90">{text}</span>
        </div>
    )
}
