import { useEffect, useState } from "react";

export interface RecurringTask {
  id: string;
  title: string;
  description?: string;
  priority: string;
  frequency: string;
  weekDays?: string;
  dayOfMonth?: number;
  projectId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  nextDueDate?: string;
  lastGeneratedDate?: string;
}

export function useRecurringTasks(projectId?: string) {
  const [recurringTasks, setRecurringTasks] = useState<RecurringTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchRecurringTasks();
  }, [projectId]);

  const fetchRecurringTasks = async () => {
    try {
      setLoading(true);
      let url = "/api/recurring-tasks";
      if (projectId) url += "?projectId=" + projectId;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch recurring tasks");
      const data = await response.json();
      setRecurringTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const createRecurringTask = async (data: Omit<RecurringTask, "id" | "createdAt" | "updatedAt" | "nextDueDate" | "lastGeneratedDate">) => {
    try {
      const response = await fetch("/api/recurring-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create recurring task");
      const newTask = await response.json();
      setRecurringTasks([...recurringTasks, newTask]);
      return newTask;
    } catch (err) {
      throw err instanceof Error ? err : new Error("Unknown error");
    }
  };

  const updateRecurringTask = async (id: string, data: Partial<RecurringTask>) => {
    try {
      const response = await fetch(`/api/recurring-tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update recurring task");
      const updatedTask = await response.json();
      setRecurringTasks(recurringTasks.map(t => t.id === id ? updatedTask : t));
      return updatedTask;
    } catch (err) {
      throw err instanceof Error ? err : new Error("Unknown error");
    }
  };

  const deleteRecurringTask = async (id: string) => {
    try {
      const response = await fetch(`/api/recurring-tasks/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete recurring task");
      setRecurringTasks(recurringTasks.filter(t => t.id !== id));
    } catch (err) {
      throw err instanceof Error ? err : new Error("Unknown error");
    }
  };

  const generateRecurringTasks = async () => {
    try {
      const response = await fetch("/api/recurring-tasks", {
        method: "PUT",
      });
      if (!response.ok) throw new Error("Failed to generate recurring tasks");
      await fetchRecurringTasks();
    } catch (err) {
      throw err instanceof Error ? err : new Error("Unknown error");
    }
  };

  return { 
    recurringTasks, 
    loading, 
    error, 
    createRecurringTask, 
    updateRecurringTask, 
    deleteRecurringTask, 
    fetchRecurringTasks,
    generateRecurringTasks 
  };
}
