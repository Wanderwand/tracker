"use client";

import { useEffect, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { useRecurringTasks } from "@/hooks/useRecurringTasks";
import { Card } from "@/components/ui/card";
import { TaskCard } from "./TaskCard";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TaskForm } from "./TaskForm";
import { Project } from "@/hooks/useProjects";

interface DailyTasksViewProps {
  projects: Project[];
}

export function DailyTasksView({ projects }: DailyTasksViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = selectedDate.toISOString().split("T")[0];
  const { tasks, createTask, updateTask, deleteTask } = useTasks(undefined, dateStr);
  const { generateRecurringTasks } = useRecurringTasks();

  useEffect(() => {
    generateRecurringTasks();
  }, []);

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const handleToggleTask = async (id: string, completed: boolean) => {
    await updateTask(id, { completed });
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={goToPreviousDay}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="text-center flex-1">
            <h2 className="text-xl font-semibold">
              {format(selectedDate, "EEEE, MMMM d, yyyy")}
            </h2>
            {format(selectedDate, "yyyy-MM-dd") !== format(new Date(), "yyyy-MM-dd") && (
              <Button
                variant="link"
                size="sm"
                onClick={goToToday}
                className="mt-1"
              >
                Back to Today
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={goToNextDay}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="mt-4 pt-4 border-t">
          <p className="text-sm text-gray-600">
            Progress: {completedCount} of {totalCount} tasks completed
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>
      </Card>

      <div className="flex gap-2">
        <TaskForm projects={projects} onSubmit={createTask} />
      </div>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No tasks for this day</p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
