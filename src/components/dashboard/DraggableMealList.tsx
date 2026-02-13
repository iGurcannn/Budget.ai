
"use client";

import React from "react";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface Meal {
    id: string; // We need an ID for dnd-kit
    name: string;
    food: string;
    protein: number;
    calories: number;
    cost: number;
}

interface DraggableMealListProps {
    meals: Meal[];
    onReorder: (newMeals: Meal[]) => void;
}

export function DraggableMealList({ meals, onReorder }: DraggableMealListProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // 5px movement required to start drag
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = meals.findIndex((m) => m.id === active.id);
            const newIndex = meals.findIndex((m) => m.id === over.id);

            onReorder(arrayMove(meals, oldIndex, newIndex));
        }
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <SortableContext
                items={meals.map((m) => m.id)}
                strategy={verticalListSortingStrategy}
            >
                <div className="space-y-4">
                    {meals.map((meal, index) => (
                        <SortableMealItem key={meal.id} meal={meal} index={index} />
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    );
}

function SortableMealItem({ meal, index }: { meal: Meal; index: number }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: meal.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : "auto",
        opacity: isDragging ? 0.8 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`relative flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border transition-all touch-none ${isDragging
                    ? "bg-background shadow-2xl ring-2 ring-primary scale-[1.02] border-primary/50"
                    : "bg-secondary/5 border-secondary/10 hover:bg-secondary/10 hover:border-secondary/20"
                }`}
        >
            <div className="flex items-center gap-4">
                {/* Drag Handle with clearer visual indication */}
                <div
                    {...attributes}
                    {...listeners}
                    className="cursor-grab active:cursor-grabbing p-2.5 rounded-lg bg-secondary/10 hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors touch-none"
                    title="Drag to reorder"
                >
                    <GripVertical size={20} />
                </div>

                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                    {index + 1}
                </div>
                <div>
                    <h3 className="font-bold text-lg">{meal.name}</h3>
                    <p className="text-muted-foreground">{meal.food}</p>
                </div>
            </div>
            <div className="mt-4 md:mt-0 flex gap-4 text-sm font-medium pl-14 md:pl-0">
                <span className="text-primary">{meal.protein}g Protein</span>
                <span className="text-muted-foreground">{meal.calories} kcal</span>
                <span className="text-emerald-600 font-bold">${meal.cost}</span>
            </div>
        </div>
    );
}
