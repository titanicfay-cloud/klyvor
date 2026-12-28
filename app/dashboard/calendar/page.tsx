"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckSquare,
  FolderKanban,
  Loader2,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isToday,
  parseISO,
} from "date-fns";

interface Task {
  id: string;
  title: string;
  due_date: string;
  status: string;
}

interface Project {
  id: string;
  name: string;
  target_date: string;
  status: string;

}

export default function CalendarPage() {
  const supabase = createClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const [taskRes, projRes] = await Promise.all([
        supabase
          .from("tasks")
          .select("id, title, due_date, status")
          .not("due_date", "is", null),
        supabase
          .from("projects")
          .select("id, name, target_date, status")
          .not("target_date", "is", null),
      ]);

      if (taskRes.data) setTasks(taskRes.data);
      if (projRes.data) setProjects(projRes.data);

      setLoading(false);
    };

    fetchData();
  }, [supabase]);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  const calendarStart = new Date(monthStart);
  calendarStart.setDate(monthStart.getDate() - monthStart.getDay());

  const calendarEnd = new Date(monthEnd);
  calendarEnd.setDate(monthEnd.getDate() + (6 - monthEnd.getDay()));

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const today = format(new Date(), "yyyy-MM-dd");

  const getEventsForDay = (day: Date) => {
    const dayStr = format(day, "yyyy-MM-dd");

    const dayTasks = tasks.filter((task) => task.due_date === dayStr);
    const dayProjects = projects.filter(
      (project) => project.target_date === dayStr
    );

    return {
      tasks: dayTasks,
      projects: dayProjects,
    };
  };

  const isTaskOverdue = (task: Task) =>
    task.due_date < today && task.status !== "completed";

  const isProjectOverdue = (project: Project) =>
    project.target_date < today &&
    !["completed", "cancelled", "canceled", "archived"].includes(
      String(project.status || "").toLowerCase()
    );

  const upcomingEvents = [
    ...tasks.map((task) => ({
      ...task,
      type: "task" as const,
      date: task.due_date,
      title: task.title,
    })),
    ...projects.map((project) => ({
      ...project,
      type: "project" as const,
      date: project.target_date,
      title: project.name,
    })),
  ]
    .filter((event) => event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 10);

  if (loading) {
    return (
      <div className="p-8 text-white flex items-center gap-2">
        <Loader2 className="animate-spin" />
        Loading calendar...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <span className="text-primary font-bold text-xs tracking-[0.2em] uppercase mb-2 block">
            Productivity
          </span>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Calendar & Deadlines
          </h1>

          <p className="text-[#C7D0E0]">
            View every task deadline and project milestone in its calendar date.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#111A2E] p-1 rounded-lg border border-[#27344B]">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevMonth}
            className="h-9 w-9 text-white hover:bg-[#0B1020]"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </Button>

          <span className="text-white font-semibold px-3 min-w-[145px] text-center">
            {format(currentDate, "MMMM yyyy")}
          </span>

          <Button
            variant="ghost"
            size="icon"
            onClick={nextMonth}
            className="h-9 w-9 text-white hover:bg-[#0B1020]"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          onClick={goToToday}
          variant="outline"
          className="border-[#27344B] text-white hover:bg-[#111A2E]"
        >
          Today
        </Button>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#22C55E]" />
            On schedule
          </span>

          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444] animate-pulse" />
            Overdue
          </span>
        </div>
      </div>

      {/* Full monthly calendar */}
      <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-7 border-b border-[#27344B] bg-[#0B1020]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="py-3 text-center text-[10px] sm:text-xs font-semibold text-[#94A3B8] uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

                <div className="grid grid-cols-7">
          {calendarDays.map((day) => {
            const events = getEventsForDay(day);
            const dayString = format(day, "yyyy-MM-dd");
            const isCurrentDay = isToday(day);
            const isCurrentMonth =
              day.getMonth() === currentDate.getMonth();

            const hasOverdue =
              events.tasks.some(isTaskOverdue) ||
              events.projects.some(isProjectOverdue);

            const hasEvents =
              events.tasks.length > 0 || events.projects.length > 0;

            const compactEvents = [
              ...events.projects.map((project) => ({
                id: project.id,
                overdue: isProjectOverdue(project),
                completed: ["completed", "cancelled", "canceled", "archived"].includes(
                  String(project.status || "").toLowerCase()
                ),
              })),
              ...events.tasks.map((task) => ({
                id: task.id,
                overdue: isTaskOverdue(task),
                completed: task.status === "completed",
              })),
            ];

            const isSelected =
              selectedDate &&
              format(selectedDate, "yyyy-MM-dd") === dayString;

            return (
              <div
                key={dayString}
                className={[
                  "min-w-0 min-h-[76px] sm:min-h-[140px] md:min-h-[155px]",
                  "border-b border-r border-[#27344B] p-1 sm:p-2",
                  "transition-colors",
                  isCurrentDay ? "bg-primary/10" : "bg-[#111A2E]",
                  !isCurrentMonth ? "opacity-40" : "",
                  isSelected ? "ring-1 ring-inset ring-primary" : "",
                  hasOverdue
                    ? "bg-[#EF4444]/10 animate-pulse"
                    : hasEvents
                      ? "bg-[#22C55E]/[0.06]"
                      : "",
                ].join(" ")}
              >
                <div className="flex justify-between items-center mb-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    aria-label={`View events for ${format(day, "MMMM d, yyyy")}`}
                    className={[
                      "w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center",
                      "text-xs sm:text-sm font-semibold transition-colors",
                      isCurrentDay
                        ? "bg-primary text-[#0B1020]"
                        : "text-[#C7D0E0] hover:bg-[#27344B]",
                    ].join(" ")}
                  >
                    {format(day, "d")}
                  </button>

                  {hasEvents && (
                    <span className="text-[9px] sm:text-[10px] text-[#94A3B8]">
                      {compactEvents.length}
                    </span>
                  )}
                </div>

                {/* Compact event indicators for mobile */}
                {hasEvents && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    aria-label={`View ${compactEvents.length} events on ${format(day, "MMMM d")}`}
                    className="sm:hidden flex flex-wrap items-center gap-1 w-full min-h-7 rounded-md px-1 py-1 hover:bg-[#27344B]/60"
                  >
                    {compactEvents.slice(0, 4).map((event) => (
                      <span
                        key={event.id}
                        className={[
                          "w-2 h-2 rounded-full shrink-0",
                          event.completed
                            ? "bg-[#64748B]"
                            : event.overdue
                              ? "bg-[#EF4444] animate-pulse"
                              : "bg-[#22C55E]",
                        ].join(" ")}
                      />
                    ))}

                    {compactEvents.length > 4 && (
                      <span className="text-[9px] text-[#C7D0E0]">
                        +{compactEvents.length - 4}
                      </span>
                    )}
                  </button>
                )}

                {/* Full event names remain visible on larger screens */}
                <div className="hidden sm:block space-y-1 overflow-y-auto max-h-[110px] hide-scrollbar">
                  {events.projects.map((project) => {
                    const overdue = isProjectOverdue(project);

                    return (
                      <Link
                        key={project.id}
                        href={`/dashboard/projects/${project.id}`}
                        title={`Open project: ${project.name}`}
                        className={[
                          "block rounded px-1.5 py-1 text-[11px]",
                          "font-medium truncate border transition-colors",
                          overdue
                            ? "bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/60 animate-pulse"
                            : "bg-[#22C55E]/10 text-[#86EFAC] border-[#22C55E]/30 hover:bg-[#22C55E]/20",
                        ].join(" ")}
                      >
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <FolderKanban size={11} className="shrink-0" />
                          <span className="truncate">{project.name}</span>
                        </span>
                      </Link>
                    );
                  })}

                  {events.tasks.map((task) => {
                    const overdue = isTaskOverdue(task);

                    return (
                      <Link
                        key={task.id}
                        href={`/dashboard/tasks?taskId=${task.id}`}
                        title={`Open task: ${task.title}`}
                        className={[
                          "block rounded px-1.5 py-1 text-[11px]",
                          "font-medium truncate border transition-colors",
                          task.status === "completed"
                            ? "bg-[#0B1020] text-[#64748B] border-[#27344B] line-through"
                            : overdue
                              ? "bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/60 animate-pulse"
                              : "bg-[#22C55E]/10 text-[#86EFAC] border-[#22C55E]/30 hover:bg-[#22C55E]/20",
                        ].join(" ")}
                      >
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <CheckSquare size={11} className="shrink-0" />
                          <span className="truncate">{task.title}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full event details for the selected date */}
      <Sheet
        open={!!selectedDate}
        onOpenChange={(open) => {
          if (!open) setSelectedDate(null);
        }}
      >
        <SheetContent
          side="bottom"
          showCloseButton
          className="max-h-[78vh] overflow-y-auto rounded-t-2xl border border-[#27344B] bg-[#0B1020] p-0 text-white"
        >
          {selectedDate && (
            <>
              <SheetHeader className="border-b border-[#27344B] px-5 py-5">
                <SheetTitle className="text-lg font-bold text-white">
                  {format(selectedDate, "EEEE, MMMM d")}
                </SheetTitle>
                <SheetDescription className="text-[#94A3B8]">
                  {(() => {
                    const selectedEvents = getEventsForDay(selectedDate);
                    const total =
                      selectedEvents.tasks.length +
                      selectedEvents.projects.length;

                    return total === 0
                      ? "No tasks or project milestones scheduled."
                      : `${total} scheduled ${total === 1 ? "item" : "items"}`;
                  })()}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-3 px-5 py-4 pb-8">
                {getEventsForDay(selectedDate).projects.map((project) => {
                  const overdue = isProjectOverdue(project);

                  return (
                    <Link
                      key={project.id}
                      href={`/dashboard/projects/${project.id}`}
                      className="flex items-center gap-3 rounded-xl border border-[#27344B] bg-[#111A2E] p-4 transition-colors hover:border-primary/50"
                    >
                      <FolderKanban
                        size={19}
                        className="shrink-0 text-[#7C5CFC]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-white">
                          {project.name}
                        </p>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          Project milestone
                        </p>
                      </div>
                      <span
                        className={[
                          "shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold",
                          overdue
                            ? "bg-[#EF4444]/15 text-[#FCA5A5]"
                            : "bg-[#22C55E]/10 text-[#86EFAC]",
                        ].join(" ")}
                      >
                        {overdue ? "Overdue" : "On schedule"}
                      </span>
                    </Link>
                  );
                })}

                {getEventsForDay(selectedDate).tasks.map((task) => {
                  const overdue = isTaskOverdue(task);

                  return (
                    <Link
                      key={task.id}
                      href={`/dashboard/tasks?taskId=${task.id}`}
                      className="flex items-center gap-3 rounded-xl border border-[#27344B] bg-[#111A2E] p-4 transition-colors hover:border-primary/50"
                    >
                      <CheckSquare
                        size={19}
                        className="shrink-0 text-[#22C55E]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-white">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          Task
                        </p>
                      </div>
                      <span
                        className={[
                          "shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold",
                          task.status === "completed"
                            ? "bg-[#27344B] text-[#94A3B8]"
                            : overdue
                              ? "bg-[#EF4444]/15 text-[#FCA5A5]"
                              : "bg-[#22C55E]/10 text-[#86EFAC]",
                        ].join(" ")}
                      >
                        {task.status === "completed"
                          ? "Completed"
                          : overdue
                            ? "Overdue"
                            : "On schedule"}
                      </span>
                    </Link>
                  );
                })}

                {(() => {
                  const selectedEvents = getEventsForDay(selectedDate);
                  return selectedEvents.tasks.length === 0 &&
                    selectedEvents.projects.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#64748B]">
                      Nothing scheduled for this date.
                    </p>
                  ) : null;
                })()}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

                  {events.tasks.map((task) => {
                    const overdue = isTaskOverdue(task);

                    return (
                      <Link
                        key={task.id}
                        href={`/dashboard/tasks?taskId=${task.id}`}
                        title={`Open task: ${task.title}`}
                        className={[
                          "block rounded px-1.5 py-1 text-[9px] sm:text-[11px]",
                          "font-medium truncate border transition-colors",
                          task.status === "completed"
                            ? "bg-[#0B1020] text-[#64748B] border-[#27344B] line-through"
                            : overdue
                              ? "bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/60 animate-pulse"
                              : "bg-[#22C55E]/10 text-[#86EFAC] border-[#22C55E]/30 hover:bg-[#22C55E]/20",
                        ].join(" ")}
                      >
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <CheckSquare size={11} className="shrink-0" />
                          <span className="truncate">{task.title}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming agenda */}
      <section className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4 sm:p-5">
        <h2 className="text-white font-bold mb-4 flex items-center gap-2">
          <CalendarIcon size={18} className="text-primary" />
          Upcoming Agenda
        </h2>

        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-[#64748B] text-center py-4">
            No upcoming deadlines.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {upcomingEvents.map((event) => {
              const href =
                event.type === "project"
                  ? `/dashboard/projects/${event.id}`
                  : `/dashboard/tasks?taskId=${event.id}`;

              return (
                <Link
                  key={`${event.type}-${event.id}`}
                  href={href}
                  className="flex items-center gap-3 p-3 bg-[#0B1020] border border-[#27344B] rounded-lg hover:border-primary/50 transition-colors"
                >
                  <div className="w-11 text-center shrink-0">
                    <p className="text-xs text-[#64748B] uppercase">
                      {format(parseISO(event.date), "MMM")}
                    </p>
                    <p className="text-lg font-bold text-white leading-tight">
                      {format(parseISO(event.date), "dd")}
                    </p>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {event.type === "project" ? (
                        <FolderKanban size={12} className="text-[#7C5CFC]" />
                      ) : (
                        <CheckSquare size={12} className="text-[#22C55E]" />
                      )}

                      <span className="text-xs font-semibold text-[#64748B] uppercase">
                        {event.type === "project" ? "Project milestone" : "Task"}
                      </span>
                    </div>

                    <p className="text-sm text-white font-medium truncate">
                      {event.title}
                    </p>
                  </div>

                  <ChevronRight size={16} className="text-[#64748B] shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
