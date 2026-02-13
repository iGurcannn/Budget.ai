import { supabase } from "@/lib/supabase";

export type DailyLog = {
    id: number;
    user_id: string;
    date: string;
    item_name: string;
    calories: number;
    protein: number;
    cost: number;
    created_at: string;
};

export async function getDailyLogs(userId: string, date: string) {
    const { data, error } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error fetching daily logs:', error);
        throw error;
    }
    return data as DailyLog[];
}

export async function addDailyLog(userId: string, item: { item_name: string, calories: number, protein?: number, cost?: number, date?: string }) {
    const { data, error } = await supabase
        .from('daily_logs')
        .insert({
            user_id: userId,
            item_name: item.item_name,
            calories: item.calories,
            protein: item.protein || 0,
            cost: item.cost || 0,
            date: item.date || new Date().toISOString().split('T')[0]
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding daily log:', error);
        throw error;
    }
    return data;
}

export async function deleteDailyLog(id: number) {
    const { error } = await supabase
        .from('daily_logs')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting daily log:', error);
        throw error;
    }
}
