
"use client";

import { useState, useRef } from "react";
import { X, Camera, Upload, Check, Loader2, Sparkles, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

interface FoodAnalysisModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (item: any) => void;
}

export function FoodAnalysisModal({ isOpen, onClose, onAdd }: FoodAnalysisModalProps) {
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        // Analyze
        analyzeImage(file);
    };

    const analyzeImage = async (file: File) => {
        setAnalyzing(true);
        setError(null);
        const formData = new FormData();
        formData.append("image", file);

        try {
            const response = await fetch("/api/analyze-food", {
                method: "POST",
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Failed to connect to server");
            if (data.error) throw new Error(data.error);
            setResult(data);
        } catch (err: any) {
            console.error("Analysis failed", err);
            setError(err.message || "Something went wrong during analysis.");
        } finally {
            setAnalyzing(false);
        }
    };

    const handleAdd = () => {
        if (result) {
            onAdd({
                name: result.foodName,
                calories: result.calories,
                type: "Snack" // Default or could assume from analysis
            });
            resetAndClose();
        }
    };

    const resetAndClose = () => {
        setResult(null);
        setImagePreview(null);
        setAnalyzing(false);
        onClose();
    };

    // Color for Health Score
    const getScoreColor = (score: number) => {
        if (score >= 8) return "#10b981"; // Emerald
        if (score >= 5) return "#f59e0b"; // Amber
        return "#ef4444"; // Red
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={resetAndClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 30 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-card border border-border rounded-3xl shadow-2xl z-50 no-scrollbar"
                    >
                        <div className="p-6 relative">
                            {/* Close Button */}
                            <button onClick={resetAndClose} className="absolute top-4 right-4 p-2 hover:bg-secondary/20 rounded-full transition-colors z-10">
                                <X className="w-5 h-5 text-muted-foreground" />
                            </button>

                            {/* Header */}
                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent flex items-center justify-center gap-2">
                                    <Sparkles className="w-6 h-6 text-purple-500" /> AI Food Analyst
                                </h2>
                                <p className="text-muted-foreground text-sm">Snap a photo to analyze calories & health.</p>
                            </div>

                            {/* Content */}
                            {!imagePreview ? (
                                <div className="space-y-4">
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-primary/20 hover:border-primary/50 bg-secondary/5 hover:bg-secondary/10 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all group h-64"
                                    >
                                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <Camera className="w-10 h-10 text-primary" />
                                        </div>
                                        <h3 className="font-bold text-lg mb-1">Take Photo or Upload</h3>
                                        <p className="text-sm text-muted-foreground text-center max-w-xs">
                                            Click here to open camera or select a file from gallery.
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileSelect}
                                        accept="image/*"
                                        className="hidden"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Image Preview */}
                                    <div className="relative rounded-2xl overflow-hidden h-48 w-full">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        {analyzing && (
                                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                                                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                                                <span className="font-medium animate-pulse">Analyzing food...</span>
                                            </div>
                                        )}
                                        {error && (
                                            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-rose-500 backdrop-blur-sm p-4 text-center">
                                                <AlertCircle className="w-8 h-8 mb-2" />
                                                <span className="font-bold">Error</span>
                                                <span className="text-sm mt-1">{error}</span>
                                                <Button size="sm" variant="outline" onClick={resetAndClose} className="mt-4 border-rose-500 text-rose-500 hover:bg-rose-500/10">Try Again</Button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Results */}
                                    {result && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="space-y-6"
                                        >
                                            {/* Top Section: Health Score & Name */}
                                            <div className="flex items-center gap-6">
                                                <div className="w-24 h-24 shrink-0">
                                                    <CircularProgressbar
                                                        value={result.healthScore * 10}
                                                        text={`${result.healthScore}/10`}
                                                        styles={buildStyles({
                                                            textSize: '22px',
                                                            pathColor: getScoreColor(result.healthScore),
                                                            textColor: getScoreColor(result.healthScore),
                                                            trailColor: '#d6d6d6',
                                                        })}
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-bold mb-1">{result.foodName}</h3>
                                                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                                        {result.calories} kcal
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                                                        {result.healthReason || "Based on nutritional density and processing level."}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Macros Rows */}
                                            <div className="grid grid-cols-3 gap-3">
                                                <MacroCard label="Protein" value={`${result.macros.protein}g`} color="text-blue-500" bg="bg-blue-500/10" />
                                                <MacroCard label="Carbs" value={`${result.macros.carbs}g`} color="text-amber-500" bg="bg-amber-500/10" />
                                                <MacroCard label="Fat" value={`${result.macros.fat}g`} color="text-rose-500" bg="bg-rose-500/10" />
                                            </div>

                                            {/* Ingredients Breakdown */}
                                            <div className="bg-secondary/5 rounded-xl border border-secondary/10 p-4">
                                                <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider text-muted-foreground">
                                                    <Check className="w-4 h-4" /> Ingredients Breakdown
                                                </h4>
                                                <ul className="space-y-3">
                                                    {result.ingredients.map((ing: any, idx: number) => (
                                                        <li key={idx} className="flex justify-between items-center text-sm">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                                                                <span>{ing.name}</span>
                                                            </div>
                                                            <span className="text-muted-foreground font-mono text-xs">{ing.calories} kcal</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Action Button */}
                                            <Button onClick={handleAdd} className="w-full h-12 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg">
                                                Add to Daily Log
                                            </Button>
                                        </motion.div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

function MacroCard({ label, value, color, bg }: any) {
    return (
        <div className={`flex flex-col items-center justify-center p-3 rounded-xl ${bg} border border-transparent`}>
            <span className={`text-xs font-bold uppercase tracking-wider opacity-70 ${color}`}>{label}</span>
            <span className={`text-lg font-black ${color}`}>{value}</span>
        </div>
    )
}
