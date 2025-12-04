"use client";

import { Task } from "@/hooks/useTasks";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { format } from "date-fns";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_COLORS = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

export function TaskCard({ task, onToggle, onDelete }: TaskCardProps) {
  return (
    <div className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
      <Checkbox
        checked={task.completed}
        onCheckedChange={(checked) => onToggle(task.id, checked as boolean)}
        className="mt-1"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3
              className={`font-medium ${task.completed ? "line-through text-gray-500" : ""}`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <span
              className={`text-xs px-2 py-1 rounded font-medium ${
                PRIORITY_COLORS[task.priority as keyof typeof PRIORITY_COLORS] ||
                "bg-gray-100 text-gray-800"
              }`}
            >
              {task.priority}
            </span>
          </div>
        </div>
        {task.dueDate && (
          <p className="text-xs text-gray-500 mt-2">
            Due: {format(new Date(task.dueDate), "MMM d, yyyy h:mm a")}
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete(task.id)}
        className="text-red-500 hover:text-red-700"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
