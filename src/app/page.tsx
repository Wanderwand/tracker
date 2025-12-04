"use client";

import { useState } from "react";
import { useProjects } from "@/hooks/useProjects";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectForm } from "@/components/ProjectForm";
import { ProjectCard } from "@/components/ProjectCard";
import { DailyTasksView } from "@/components/DailyTasksView";
import { Calendar, ListTodo } from "lucide-react";

export default function Home() {
  const { projects, loading, createProject, deleteProject } = useProjects();

  const handleCreateProject = async (data: any) => {
    try {
      await createProject(data);
    } catch (error) {
      console.error("Failed to create project:", error);
      alert("Failed to create project");
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      try {
        await deleteProject(id);
      } catch (error) {
        console.error("Failed to delete project:", error);
        alert("Failed to delete project");
      }
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Task Manager</h1>
          <p className="text-gray-600">Manage your projects and tasks efficiently</p>
        </div>

        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="daily" className="gap-2">
              <Calendar className="w-4 h-4" />
              Daily View
            </TabsTrigger>
            <TabsTrigger value="projects" className="gap-2">
              <ListTodo className="w-4 h-4" />
              Projects
            </TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="mt-6">
            {loading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : (
              <DailyTasksView projects={projects} />
            )}
          </TabsContent>

          <TabsContent value="projects" className="mt-6">
            <div className="flex justify-end mb-4">
              <ProjectForm onSubmit={handleCreateProject} />
            </div>

            {loading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : projects.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No projects yet. Create one to get started!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
