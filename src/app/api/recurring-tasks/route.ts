import { prisma } from "@/lib/prisma";
import { createRecurringTaskSchema } from "@/lib/validations";
import { shouldGenerateTask, getNextDueDate } from "@/lib/recurring";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const projectId = searchParams.get("projectId");

    let whereClause: any = {
      isActive: true,
    };

    if (projectId) {
      whereClause.projectId = projectId;
    }

    const recurringTasks = await prisma.recurringTask.findMany({
      where: whereClause,
      include: {
        project: true,
        tasks: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(recurringTasks);
  } catch (error) {
    console.error("Error fetching recurring tasks:", error);
    return NextResponse.json(
      { error: "Failed to fetch recurring tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createRecurringTaskSchema.parse(body);

    const nextDueDate = getNextDueDate(
      data.frequency as any,
      new Date(),
      data.weekDays,
      data.dayOfMonth
    );

    const recurringTask = await prisma.recurringTask.create({
      data: {
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        priority: data.priority,
        frequency: data.frequency,
        weekDays: data.weekDays,
        dayOfMonth: data.dayOfMonth,
        nextDueDate,
        lastGeneratedDate: new Date(),
      },
      include: {
        project: true,
      },
    });

    // Generate first task instance
    await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        priority: data.priority,
        dueDate: nextDueDate,
        recurringTaskId: recurringTask.id,
      },
    });

    return NextResponse.json(recurringTask, { status: 201 });
  } catch (error) {
    console.error("Error creating recurring task:", error);
    return NextResponse.json(
      { error: "Failed to create recurring task" },
      { status: 400 }
    );
  }
}

// Endpoint to generate tasks for recurring tasks that need them
export async function PUT(request: NextRequest) {
  try {
    const recurringTasks = await prisma.recurringTask.findMany({
      where: { isActive: true },
    });

    for (const task of recurringTasks) {
      if (
        shouldGenerateTask(
          task.frequency as any,
          task.lastGeneratedDate,
          task.weekDays || undefined,
          task.dayOfMonth || undefined
        )
      ) {
        const nextDueDate = getNextDueDate(
          task.frequency as any,
          new Date(),
          task.weekDays || undefined,
          task.dayOfMonth || undefined
        );

        await prisma.task.create({
          data: {
            title: task.title,
            description: task.description,
            projectId: task.projectId,
            priority: task.priority,
            dueDate: nextDueDate,
            recurringTaskId: task.id,
          },
        });

        await prisma.recurringTask.update({
          where: { id: task.id },
          data: {
            lastGeneratedDate: new Date(),
            nextDueDate,
          },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error generating recurring tasks:", error);
    return NextResponse.json(
      { error: "Failed to generate recurring tasks" },
      { status: 500 }
    );
  }
}
