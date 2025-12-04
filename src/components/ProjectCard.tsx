"use client";

import { Project } from "@/hooks/useProjects";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import Link from "next/link";

interface ProjectCardProps {
  project: Project;
  taskCount?: number;
  onDelete: (id: string) => void;
}

const COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-500",
  red: "bg-red-500",
  green: "bg-green-500",
  yellow: "bg-yellow-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500",
  orange: "bg-orange-500",
};

export function ProjectCard({ project, taskCount = 0, onDelete }: ProjectCardProps) {
  return (
    <Card className="p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div
              className={`w-4 h-4 rounded-full ${COLOR_MAP[project.color] || "bg-blue-500"}`}
            />
            <Link href={`/projects/${project.id}`}>
              <h3 className="font-semibold text-lg hover:text-blue-600 cursor-pointer">
                {project.name}
              </h3>
            </Link>
          </div>
          {project.description && (
            <p className="text-sm text-gray-600 mt-2">{project.description}</p>
          )}
          <p className="text-xs text-gray-500 mt-2">{taskCount} tasks</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(project.id)}
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
