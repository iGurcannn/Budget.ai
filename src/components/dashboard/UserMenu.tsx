"use client";

import { useState, useRef, useEffect } from "react";
import { LogOut, User, CreditCard, ChevronDown, Settings, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { UserProfile } from "@/lib/services/profile";
import { useTheme } from "next-themes";

interface UserMenuProps {
    user: any;
    profile: UserProfile | null;
}

export function UserMenu({ user, profile }: UserMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const { theme, setTheme } = useTheme();

    const toggleMenu = () => setIsOpen(!isOpen);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/auth");
    };

    // Get initials or use 'U'
    const initials = profile?.full_name
        ? profile.full_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
        : "U";

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={toggleMenu}
                className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-primary-foreground font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all outline-none ring-offset-2 focus:ring-2 ring-primary/50"
            >
                {initials}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
                    >
                        <div className="p-4 border-b border-border bg-secondary/5">
                            <p className="font-semibold text-foreground truncate">
                                {profile?.full_name || "User"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                                {user?.email}
                            </p>
                        </div>

                        <div className="p-2 space-y-1">
                            <Link href="/onboarding" className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
                                <User size={16} />
                                <span>Edit Profile</span>
                            </Link>

                            <Link href="/pricing" className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
                                <CreditCard size={16} />
                                <span>Subscription</span>
                            </Link>

                            <button
                                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground/80 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors text-left"
                            >
                                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                                <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                            </button>

                            <div className="h-px bg-border my-1" />

                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors text-left"
                            >
                                <LogOut size={16} />
                                <span>Log Out</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
