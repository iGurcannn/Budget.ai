
import { supabase } from '@/lib/supabase';

export type UserProfile = {
    id?: string;
    email?: string;
    full_name?: string;
    height: number;
    weight: number;
    target_weight?: number;
    age: number;
    gender: 'male' | 'female';
    activity_level: string;
    daily_budget: number;
    tdee?: number;
    target_calories?: number;
    target_protein?: number;
    onboarding_completed: boolean;
};

export async function saveOnboardingData(userId: string, data: Partial<UserProfile>) {
    const { error } = await supabase
        .from('profiles')
        .upsert({
            id: userId,
            ...data,
            onboarding_completed: true,
            updated_at: new Date().toISOString()
        });

    if (error) {
        console.error('Error saving profile:', error);
        throw error;
    }
}

export async function getProfile(userId: string) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
}

export async function saveMealPlan(userId: string, planData: any) {
    const { error } = await supabase
        .from('meal_plans')
        .insert({
            user_id: userId,
            plan_data: planData,
            created_at: new Date().toISOString()
        });

    if (error) {
        console.error('Error saving meal plan:', error);
        throw error;
    }
}

export async function getLatestMealPlan(userId: string) {
    const { data, error } = await supabase
        .from('meal_plans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        console.error('Error fetching meal plan:', error);
        throw error;
    }
    return data?.plan_data || null;
}
