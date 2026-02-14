
"use client";

import { useState, useEffect } from "react";
import { X, ShoppingCart, Check, Loader2, DollarSign, Download, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface ShoppingListModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialIngredients: string[];
}

export function ShoppingListModal({ isOpen, onClose, initialIngredients }: ShoppingListModalProps) {
    const [loading, setLoading] = useState(false);
    const [listData, setListData] = useState<any>(null);
    const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (isOpen && initialIngredients.length > 0 && !listData) {
            generateList();
        }
    }, [isOpen]);

    const generateList = async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/generate-shopping-list", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ingredients: initialIngredients }),
            });

            const data = await response.json();
            setListData(data);
        } catch (error) {
            console.error("Failed to generate list", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleCheck = (itemName: string) => {
        const newSet = new Set(checkedItems);
        if (newSet.has(itemName)) {
            newSet.delete(itemName);
        } else {
            newSet.add(itemName);
        }
        setCheckedItems(newSet);
    };

    const selectedTotal = listData?.categories?.reduce((acc: number, cat: any) => {
        return acc + cat.items.reduce((catAcc: number, item: any) => {
            return catAcc + (checkedItems.has(item.name) ? (item.price || 0) : 0);
        }, 0);
    }, 0) || 0;

    const handleShare = () => {
        if (!listData) return;
        const text = listData.categories.map((cat: any) =>
            `*${cat.name}*\n${cat.items.map((i: any) => `- ${i.amount} ${i.name}`).join('\n')}`
        ).join('\n\n');

        if (navigator.share) {
            navigator.share({
                title: 'My Shopping List',
                text: text,
            });
        } else {
            navigator.clipboard.writeText(text);
            alert("List copied to clipboard!");
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 30 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-card border border-border rounded-3xl shadow-2xl z-50 no-scrollbar flex flex-col"
                    >
                        <div className="p-6 sticky top-0 bg-card/95 backdrop-blur z-10 border-b border-border/50">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent flex items-center gap-2">
                                    <ShoppingCart className="w-6 h-6 text-emerald-500" /> Shopping List
                                </h2>
                                <button onClick={onClose} className="p-2 hover:bg-secondary/20 rounded-full transition-colors">
                                    <X className="w-5 h-5 text-muted-foreground" />
                                </button>
                            </div>
                            {listData && listData.categories && (
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">{listData.categories.reduce((acc: number, c: any) => acc + c.items.length, 0)} items</span>
                                    <span className="font-bold text-emerald-500 flex items-center bg-emerald-500/10 px-2 py-1 rounded-lg">
                                        <DollarSign className="w-3.5 h-3.5 mr-0.5" />
                                        Cart Total: ${selectedTotal.toFixed(2)}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="p-6 pt-2 flex-1 overflow-y-auto">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                                    <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
                                    <p className="text-muted-foreground animate-pulse">Scanning recipes & checking prices...</p>
                                </div>
                            ) : listData ? (
                                <div className="space-y-6">
                                    {listData.categories?.map((category: any, idx: number) => (
                                        <div key={idx}>
                                            <h3 className="font-medium text-xs uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                                                {category.name}
                                            </h3>
                                            <div className="space-y-2">
                                                {category.items.map((item: any, i: number) => {
                                                    const isChecked = checkedItems.has(item.name);
                                                    return (
                                                        <div
                                                            key={i}
                                                            onClick={() => toggleCheck(item.name)}
                                                            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isChecked
                                                                ? "bg-secondary/5 border-transparent opacity-50"
                                                                : "bg-secondary/10 border-secondary/20 hover:border-emerald-500/30"
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isChecked ? "bg-emerald-500 border-emerald-500" : "border-muted-foreground/30"
                                                                    }`}>
                                                                    {isChecked && <Check className="w-3 h-3 text-white" />}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className={`font-medium text-sm ${isChecked ? "line-through text-muted-foreground" : ""}`}>
                                                                        {item.name}
                                                                    </span>
                                                                    <span className="text-xs text-muted-foreground">{item.amount}</span>
                                                                </div>
                                                            </div>
                                                            <span className="text-xs font-mono text-muted-foreground">
                                                                ${item.price?.toFixed(2)}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 text-muted-foreground flex flex-col items-center gap-4">
                                    <p>Could not generate list.</p>
                                    <Button onClick={generateList} variant="outline" size="sm">
                                        Try Again
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* Footer with Share Button */}
                        {listData && (
                            <div className="p-6 border-t border-border/50 bg-card/95 backdrop-blur z-10 sticky bottom-0">
                                <Button onClick={handleShare} className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white gap-2 font-medium text-lg shadow-lg shadow-emerald-500/20">
                                    <Share2 className="w-5 h-5" /> Share / Copy List
                                </Button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
