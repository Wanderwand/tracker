"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createRecurringTaskSchema } from "@/lib/validations";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Project } from "@/hooks/useProjects";
import { Plus } from "lucide-react";

interface RecurringTaskFormProps {
  projects: Project[];
  onSubmit: (data: any) => Promise<void>;
  defaultProjectId?: string;
}

const WEEKDAYS = [
  { value: "0", label: "Sunday" },
  { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" },
  { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" },
  { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
];

export function RecurringTaskForm({
  projects,
  onSubmit,
  defaultProjectId,
}: RecurringTaskFormProps) {
  const [open, setOpen] = useState(false);
  const [selectedWeekdays, setSelectedWeekdays] = useState<string[]>([
    "1",
    "2",
    "3",
    "4",
    "5",
  ]);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createRecurringTaskSchema),
    defaultValues: {
      projectId: defaultProjectId,
      priority: "medium",
      frequency: "daily",
    },
  });

  const projectId = watch("projectId");
  const frequency = watch("frequency");

  const handleWeekdayToggle = (day: string) => {
    setSelectedWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const onSubmitHandler = async (data: any) => {
    const submitData = {
      ...data,
      weekDays: frequency === "weekly" ? JSON.stringify(selectedWeekdays) : undefined,
    };
    await onSubmit(submitData);
    reset();
    setSelectedWeekdays(["1", "2", "3", "4", "5"]);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2" variant="outline">
          <Plus className="w-4 h-4" />
          Recurring Task
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Recurring Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-4">
          <div>
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              placeholder="e.g., Water the plants"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message as string}</p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Optional description"
              {...register("description")}
            />
          </div>

          <div>
            <Label htmlFor="projectId">Project</Label>
            <Select value={projectId} onValueChange={(value) => setValue("projectId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.projectId && (
              <p className="text-red-500 text-sm mt-1">{errors.projectId.message as string}</p>
            )}
          </div>

          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select {...register("priority")}>
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="frequency">Frequency</Label>
            <Select value={frequency || ""} onValueChange={(value) => setValue("frequency", value as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="biweekly">Bi-weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {frequency === "weekly" && (
            <div>
              <Label>Days of Week</Label>
              <div className="space-y-2">
                {WEEKDAYS.map((day) => (
                  <div key={day.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`day-${day.value}`}
                      checked={selectedWeekdays.includes(day.value)}
                      onCheckedChange={() => handleWeekdayToggle(day.value)}
                    />
                    <Label htmlFor={`day-${day.value}`}>{day.label}</Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {frequency === "monthly" && (
            <div>
              <Label htmlFor="dayOfMonth">Day of Month</Label>
              <Input
                id="dayOfMonth"
                type="number"
                min="1"
                max="31"
                placeholder="1-31"
                {...register("dayOfMonth", { valueAsNumber: true })}
              />
            </div>
          )}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Creating..." : "Create Recurring Task"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
