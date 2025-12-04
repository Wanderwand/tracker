import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
  color: z.string().default("blue"),
});

export const updateProjectSchema = createProjectSchema.extend({
  id: z.string(),
});

export const createTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
  projectId: z.string(),
  dueDate: z.coerce.date().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export const updateTaskSchema = createTaskSchema.extend({
  id: z.string(),
  completed: z.boolean().optional(),
});

export const createRecurringTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
  projectId: z.string(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  frequency: z.enum(["daily", "weekly", "biweekly", "monthly"]),
  weekDays: z.string().optional(),
  dayOfMonth: z.number().optional(),
});

export const updateRecurringTaskSchema = createRecurringTaskSchema.extend({
  id: z.string(),
  isActive: z.boolean().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateRecurringTaskInput = z.infer<typeof createRecurringTaskSchema>;
export type UpdateRecurringTaskInput = z.infer<typeof updateRecurringTaskSchema>;
