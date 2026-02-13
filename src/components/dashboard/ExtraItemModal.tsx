"use client";

import { useState } from "react";
import { X, Plus, Candy, Coffee, Pizza, Beer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ExtraItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (item: { name: string; calories: number; type: string; price?: number }) => void;
}

export function ExtraItemModal({ isOpen, onClose, onAdd }: ExtraItemModalProps) {
    const [name, setName] = useState("");
    const [calories, setCalories] = useState("");
    const [price, setPrice] = useState("");
    const [type, setType] = useState("Sweet");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !calories) return;
        onAdd({
            name,
            calories: parseInt(calories),
            type,
            price: price ? parseFloat(price) : 0
        });
        setName("");
        setCalories("");
        setPrice("");
        onClose();
    };

    const types = [
        { name: "Sweet", icon: <Candy className="w-5 h-5" /> },
        { name: "Snack", icon: <Pizza className="w-5 h-5" /> },
        { name: "Drink", icon: <Beer className="w-5 h-5" /> }, // Beer icon as placeholder for drink
        { name: "Other", icon: <Coffee className="w-5 h-5" /> },
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                                    Add Extra Treat
                                </h2>
                                <button onClick={onClose} className="p-2 hover:bg-secondary/20 rounded-full transition-colors">
                                    <X className="w-5 h-5 text-muted-foreground" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">What did you have?</label>
                                    <Input
                                        placeholder="e.g. Chocolate Cake"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="bg-secondary/10 border-transparent focus:border-primary text-lg"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-muted-foreground">Calories (kcal)</label>
                                        <Input
                                            type="number"
                                            placeholder="e.g. 350"
                                            value={calories}
                                            onChange={(e) => setCalories(e.target.value)}
                                            className="bg-secondary/10 border-transparent focus:border-primary text-lg"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-muted-foreground">Price ($)</label>
                                        <Input
                                            type="number"
                                            placeholder="e.g. 5.99"
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                            className="bg-secondary/10 border-transparent focus:border-emerald-500 text-lg"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Category</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {types.map((t) => (
                                            <button
                                                key={t.name}
                                                type="button"
                                                onClick={() => setType(t.name)}
                                                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${type === t.name
                                                    ? "bg-primary/10 border-primary text-primary shadow-sm"
                                                    : "bg-secondary/5 border-transparent hover:bg-secondary/10 text-muted-foreground"
                                                    }`}
                                            >
                                                {t.icon}
                                                <span className="text-xs font-medium">{t.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <Button type="submit" className="w-full h-12 text-lg font-bold bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90 shadow-lg shadow-primary/20">
                                    <Plus className="w-5 h-5 mr-2" /> Add to Log
                                </Button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
