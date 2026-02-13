
"use client";

import Link from "next/link";
import { ArrowRight, Leaf, TrendingUp, Wallet, CheckCircle2, Star, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      {/* Navbar */}
      <header className="fixed w-full top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/40">
        <div className="container mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Leaf size={18} fill="currentColor" />
            </div>
            <span className="tracking-tight">BudgetFit AI</span>
          </div>

          <nav className="hidden md:flex gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#demo" className="hover:text-primary transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
          </nav>

          <div className="flex gap-4">
            <Link href="/auth" className="hidden md:flex items-center px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Log In
            </Link>
            <Link href="/auth">
              <Button className="rounded-full font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none opacity-50" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-secondary/20 blur-[100px] rounded-full pointer-events-none opacity-30" />

        <div className="container mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 text-secondary border border-secondary/20 text-xs font-bold uppercase tracking-wide mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <TrendingUp size={14} />
            v1.0 Public Beta Now Live
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-foreground mb-6 leading-[1.1]">
            Build Muscle. <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-secondary animate-gradient">
              Save Money.
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            The first AI nutritionist that optimizes your meal plan based on <strong>local US supermarket prices</strong> (Walmart, Trader Joe's).
            Stop overspending on "healthy" food.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center items-center mb-16">
            <Link href="/auth" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto px-8 py-6 text-lg rounded-2xl font-bold shadow-xl shadow-primary/25 hover:scale-105 transition-transform">
                Start My Free Plan <ArrowRight className="ml-2" />
              </Button>
            </Link>
            <Link href="#demo" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 py-6 text-lg rounded-2xl font-bold border-2 hover:bg-secondary/5">
                <Wallet className="mr-2 text-muted-foreground" />
                See Example
              </Button>
            </Link>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-center gap-8 text-sm text-muted-foreground font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-primary" /> No Credit Card Required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-primary" /> Works with Walmart & Costco
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-primary" /> AI-Powered Accuracy
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="py-12 border-y border-border/50 bg-secondary/5 backdrop-blur-sm">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <StatItem value="15k+" label="Users Joined" />
            <StatItem value="$2.4M" label="Money Saved" />
            <StatItem value="500k" label="Meals Generated" />
            <StatItem value="4.9/5" label="User Rating" />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-background relative">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Everything you need to <span className="text-primary">succeed</span>.</h2>
            <p className="text-lg text-muted-foreground">We don't just count calories. We count pennies, proteins, and progress.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Wallet size={32} className="text-primary" />}
              title="Budget First"
              desc="Set your monthly limit (e.g. $300), and we'll calculate the exact groceries you need instantly."
            />
            <FeatureCard
              icon={<Leaf size={32} className="text-primary" />}
              title="Macro Perfect"
              desc="Hit your protein goals with precision. Our AI balances macros so you build muscle, not fat."
            />
            <FeatureCard
              icon={<TrendingUp size={32} className="text-primary" />}
              title="Smart Analytics"
              desc="Track your savings and your weight loss in one beautiful dashboard. See where every cent goes."
            />
            <FeatureCard
              icon={<Star size={32} className="text-primary" />}
              title="AI Chef"
              desc="Get creative recipes based on what's on sale. Turn 'chicken and rice' into a gourmet meal."
            />
            <FeatureCard
              icon={<ShieldCheck size={32} className="text-primary" />}
              title="Verified Prices"
              desc="We scan major supermarkets weekly to ensure your budget estimates are actually realistic."
            />
            <FeatureCard
              icon={<CheckCircle2 size={32} className="text-primary" />}
              title="Shopping Lists"
              desc="One-click shopping lists exported to your phone. Never buy unnecessary snacks again."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="demo" className="py-24 bg-secondary/5 border-y border-border/50 relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">How it works</h2>
            <p className="text-lg text-muted-foreground">Get your perfect meal plan in 3 simple steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0" />

            <StepCard number="01" title="Create Profile" desc="Tell us your weight, height, age and fitness goals." />
            <StepCard number="02" title="Set Budget" desc="Enter your daily food budget (e.g. $10)." />
            <StepCard number="03" title="Get Plan" desc="Receive an instant, high-protein meal plan & grocery list." />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Simple Pricing</h2>
            <p className="text-lg text-muted-foreground">Start for free, upgrade when you see results.</p>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8 items-center">

            {/* Free Tier */}
            <div className="p-8 rounded-3xl border border-border bg-card space-y-6">
              <div>
                <h3 className="text-xl font-bold">7-Day Trial</h3>
                <div className="text-3xl font-bold mt-2">$0 <span className="text-sm font-medium text-muted-foreground">/ first week</span></div>
                <p className="text-muted-foreground text-sm mt-2">Perfect to test the AI.</p>
              </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-primary" /> 3 AI Meal Plans</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-primary" /> Basic Macros</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-primary" /> Standard Support</li>
              </ul>
              <Link href="/auth">
                <Button variant="outline" className="w-full h-12 rounded-xl font-bold">Start Free Trial</Button>
              </Link>
            </div>

            {/* Pro Tier */}
            <div className="p-8 rounded-3xl border-2 border-primary bg-secondary/5 relative shadow-xl shadow-primary/10 space-y-6">
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg">MOST POPULAR</div>
              <div>
                <h3 className="text-xl font-bold text-primary">Pro Plan</h3>
                <div className="text-4xl font-black mt-2">$2.99 <span className="text-sm font-medium text-muted-foreground">/ month</span></div>
                <p className="text-muted-foreground text-sm mt-2">For serious transformations.</p>
              </div>
              <ul className="space-y-3 text-sm font-medium">
                <li className="flex items-center gap-2"><CheckCircle2 size={18} className="text-primary" /> Unlimited AI Generations</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={18} className="text-primary" /> Real-time Market Prices</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={18} className="text-primary" /> Workout Plans Included</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={18} className="text-primary" /> Cancel Anytime</li>
              </ul>
              <Link href="/auth">
                <Button className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/25">Get Pro Access</Button>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card py-12 border-t border-border">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <Leaf className="fill-current" />
            <span>BudgetFit AI</span>
          </div>
          <p className="text-sm text-muted-foreground">&copy; 2026 BudgetFit AI. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#" className="hover:text-primary">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatItem({ value, label }: { value: string, label: string }) {
  return (
    <div className="space-y-1">
      <div className="text-3xl md:text-4xl font-black text-foreground tracking-tight">{value}</div>
      <div className="text-sm font-medium text-muted-foreground uppercase">{label}</div>
    </div>
  )
}

function FeatureCard({ icon, title, desc }: any) {
  return (
    <div className="p-8 rounded-3xl bg-secondary/5 border border-border/50 shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 space-y-4 group">
      <div className="w-14 h-14 rounded-2xl bg-background border border-border flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
        {icon}
      </div>
      <h3 className="font-bold text-xl text-foreground">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  )
}

function StepCard({ number, title, desc }: { number: string, title: string, desc: string }) {
  return (
    <div className="relative z-10 flex flex-col items-center text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-background border-2 border-border flex items-center justify-center text-2xl font-black text-muted-foreground shadow-sm">
        {number}
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-muted-foreground text-sm max-w-[250px]">{desc}</p>
    </div>
  )
}
