"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTasks } from "@/hooks/useTasks";
import { useRecurringTasks } from "@/hooks/useRecurringTasks";
import { TaskCard } from "@/components/TaskCard";
import { TaskForm } from "@/components/TaskForm";
import { RecurringTaskForm } from "@/components/RecurringTaskForm";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface ProjectDetail {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const { tasks, createTask, updateTask, deleteTask } = useTasks(projectId);
  const { recurringTasks, createRecurringTask, deleteRecurringTask } =
    useRecurringTasks(projectId);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}`);
        if (!response.ok) throw new Error("Failed to fetch project");
        const data = await response.json();
        setProject(data);
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  const handleToggleTask = async (id: string, completed: boolean) => {
    await updateTask(id, { completed });
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
  };

  const handleDeleteRecurringTask = async (id: string) => {
    if (confirm("Are you sure you want to delete this recurring task?")) {
      await deleteRecurringTask(id);
    }
  };

  const handleCreateTask = async (data: any) => {
    try {
      await createTask(data);
    } catch (error) {
      console.error("Failed to create task:", error);
      alert("Failed to create task");
    }
  };

  const handleCreateRecurringTask = async (data: any) => {
    try {
      await createRecurringTask(data);
    } catch (error) {
      console.error("Failed to create recurring task:", error);
      alert("Failed to create recurring task");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-center text-gray-500">Loading...</p>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-center text-gray-500">Project not found</p>
        </div>
      </main>
    );
  }

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="outline" size="sm" className="gap-2 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{project.name}</h1>
          {project.description && (
            <p className="text-gray-600">{project.description}</p>
          )}
        </div>

        <Tabs defaultValue="tasks" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="recurring">Recurring Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="mt-6">
            <Card className="p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    {completedCount} of {tasks.length} tasks completed
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </Card>

            <div className="flex justify-end mb-4">
              <TaskForm
                projects={[project]}
                onSubmit={handleCreateTask}
                defaultProjectId={projectId}
              />
            </div>

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No tasks in this project</p>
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
          </TabsContent>

          <TabsContent value="recurring" className="mt-6">
            <div className="flex justify-end mb-4">
              <RecurringTaskForm
                projects={[project]}
                onSubmit={handleCreateRecurringTask}
                defaultProjectId={projectId}
              />
            </div>

            <div className="space-y-3">
              {recurringTasks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No recurring tasks in this project
                </p>
              ) : (
                recurringTasks.map((task) => (
                  <Card key={task.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="font-medium text-lg">{task.title}</h3>
                        {task.description && (
                          <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        )}
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800">
                            {task.frequency}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-800">
                            {task.priority}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteRecurringTask(task.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
