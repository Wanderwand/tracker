import { prisma } from "@/lib/prisma";
import { updateRecurringTaskSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const recurringTask = await prisma.recurringTask.findUnique({
      where: { id },
      include: {
        project: true,
        tasks: true,
      },
    });

    if (!recurringTask) {
      return NextResponse.json(
        { error: "Recurring task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(recurringTask);
  } catch (error) {
    console.error("Error fetching recurring task:", error);
    return NextResponse.json(
      { error: "Failed to fetch recurring task" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const data = updateRecurringTaskSchema.parse({ ...body, id });

    const recurringTask = await prisma.recurringTask.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        priority: data.priority,
        frequency: data.frequency,
        weekDays: data.weekDays,
        dayOfMonth: data.dayOfMonth,
        isActive: data.isActive,
      },
      include: {
        project: true,
      },
    });

    return NextResponse.json(recurringTask);
  } catch (error) {
    console.error("Error updating recurring task:", error);
    return NextResponse.json(
      { error: "Failed to update recurring task" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.recurringTask.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting recurring task:", error);
    return NextResponse.json(
      { error: "Failed to delete recurring task" },
      { status: 500 }
    );
  }
}
