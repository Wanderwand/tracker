import { addDays, addWeeks, addMonths, startOfDay, endOfDay } from "date-fns";

export type RecurrenceFrequency = "daily" | "weekly" | "biweekly" | "monthly";

export function getNextDueDate(
  frequency: RecurrenceFrequency,
  fromDate: Date = new Date(),
  weekDays?: string,
  dayOfMonth?: number
): Date {
  const today = startOfDay(fromDate);

  switch (frequency) {
    case "daily":
      return addDays(today, 1);

    case "weekly": {
      const daysArray = weekDays ? JSON.parse(weekDays) : [1, 2, 3, 4, 5]; // Default to weekdays
      let nextDate = addDays(today, 1);

      while (!daysArray.includes(nextDate.getDay())) {
        nextDate = addDays(nextDate, 1);
      }

      return nextDate;
    }

    case "biweekly":
      return addWeeks(today, 2);

    case "monthly": {
      const targetDay = dayOfMonth || today.getDate();
      let nextDate = addMonths(today, 1);
      nextDate.setDate(targetDay);
      return nextDate;
    }

    default:
      return addDays(today, 1);
  }
}

export function shouldGenerateTask(
  frequency: RecurrenceFrequency,
  lastGenerated: Date | null,
  weekDays?: string,
  dayOfMonth?: number
): boolean {
  const today = startOfDay(new Date());

  if (!lastGenerated) {
    return true;
  }

  const lastGeneratedDate = startOfDay(lastGenerated);

  switch (frequency) {
    case "daily":
      return !isSameDay(today, lastGeneratedDate);

    case "weekly": {
      const daysArray = weekDays ? JSON.parse(weekDays) : [1, 2, 3, 4, 5];
      if (!daysArray.includes(today.getDay())) {
        return false;
      }
      return !isSameDay(today, lastGeneratedDate);
    }

    case "biweekly": {
      const daysDiff = Math.floor(
        (today.getTime() - lastGeneratedDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysDiff >= 14;
    }

    case "monthly": {
      if (today.getMonth() === lastGeneratedDate.getMonth()) {
        return false;
      }
      return true;
    }

    default:
      return false;
  }
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

export function getTasksForDateRange(
  frequency: RecurrenceFrequency,
  startDate: Date,
  endDate: Date,
  weekDays?: string,
  dayOfMonth?: number
): Date[] {
  const tasks: Date[] = [];
  let currentDate = startOfDay(startDate);

  while (currentDate <= endOfDay(endDate)) {
    const shouldInclude = shouldIncludeDate(
      currentDate,
      frequency,
      weekDays,
      dayOfMonth
    );
    if (shouldInclude) {
      tasks.push(new Date(currentDate));
    }

    currentDate = addDays(currentDate, 1);
  }

  return tasks;
}

function shouldIncludeDate(
  date: Date,
  frequency: RecurrenceFrequency,
  weekDays?: string,
  dayOfMonth?: number
): boolean {
  switch (frequency) {
    case "daily":
      return true;

    case "weekly": {
      const daysArray = weekDays ? JSON.parse(weekDays) : [1, 2, 3, 4, 5];
      return daysArray.includes(date.getDay());
    }

    case "biweekly":
      // This is complex to determine, would need to know start date
      return true;

    case "monthly": {
      const target = dayOfMonth || 1;
      return date.getDate() === target;
    }

    default:
      return false;
  }
}
