
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BRIEFING_TITLE = "Daily workspace briefing";
const PAGE_SIZE = 1000;

function localDate(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value || "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function validTimezone(value?: string | null) {
  try {
    const timezone = value || "UTC";
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return timezone;
  } catch {
    return "UTC";
  }
}

function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return Response.json(
      { error: "Cron authentication is not configured." },
      { status: 500 }
    );
  }

  if (
    request.headers.get("authorization") !==
    `Bearer ${cronSecret}`
  ) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return Response.json(
      { error: "Secure database access is not configured." },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  try {
    const fetchAll = async (
      table: "tasks" | "projects",
      columns: string
    ) => {
      const rows: any[] = [];

      for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error } = await supabase
          .from(table)
          .select(columns)
          .range(offset, offset + PAGE_SIZE - 1);

        if (error) throw error;

        rows.push(...(data || []));

        if (!data || data.length < PAGE_SIZE) break;
      }

      return rows;
    };

    const [tasks, projects, preferences] = await Promise.all([
      fetchAll(
        "tasks",
        "user_id,title,due_date,status,priority"
      ),
      fetchAll(
        "projects",
        "user_id,name,target_date,status"
      ),
      supabase
        .from("user_preferences")
        .select("user_id,timezone"),
    ]);

    if (preferences.error) throw preferences.error;

    const preferenceMap = new Map(
      (preferences.data || []).map((item) => [
        item.user_id,
        item.timezone,
      ])
    );

    const userIds = new Set<string>();

    for (const task of tasks) {
      if (task.user_id && task.due_date && task.status !== "completed") {
        userIds.add(task.user_id);
      }
    }

    for (const project of projects) {
      if (
        project.user_id &&
        project.target_date &&
        !["completed", "archived"].includes(project.status)
      ) {
        userIds.add(project.user_id);
      }
    }

    const now = new Date();
    let sent = 0;
    let skipped = 0;

    for (const userId of userIds) {
      const timezone = validTimezone(preferenceMap.get(userId));
      const today = localDate(now, timezone);
      const horizon = addDays(today, 3);

      const userTasks = tasks.filter(
        (task) =>
          task.user_id === userId &&
          task.due_date &&
          task.status !== "completed"
      );

      const userProjects = projects.filter(
        (project) =>
          project.user_id === userId &&
          project.target_date &&
          !["completed", "archived"].includes(project.status)
      );

      const overdueTasks = userTasks.filter(
        (task) => task.due_date < today
      );

      const todayTasks = userTasks.filter(
        (task) => task.due_date === today
      );

      const upcomingTasks = userTasks.filter(
        (task) => task.due_date > today && task.due_date <= horizon
      );

      const overdueProjects = userProjects.filter(
        (project) => project.target_date < today
      );

      const todayProjects = userProjects.filter(
        (project) => project.target_date === today
      );

      const upcomingProjects = userProjects.filter(
        (project) =>
          project.target_date > today &&
          project.target_date <= horizon
      );

      const total =
        overdueTasks.length +
        todayTasks.length +
        upcomingTasks.length +
        overdueProjects.length +
        todayProjects.length +
        upcomingProjects.length;

      // Avoid sending empty daily notifications.
      if (total === 0) {
        skipped++;
        continue;
      }

      // Prevent duplicate briefings for the same local calendar day.
      const { data: recentBriefings, error: recentError } =
        await supabase
          .from("notifications")
          .select("created_at")
          .eq("user_id", userId)
          .eq("title", BRIEFING_TITLE)
          .gte(
            "created_at",
            new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString()
          );

      if (recentError) throw recentError;

      const alreadySent = (recentBriefings || []).some(
        (item) =>
          localDate(new Date(item.created_at), timezone) === today
      );

      if (alreadySent) {
        skipped++;
        continue;
      }

      const taskCount =
        overdueTasks.length +
        todayTasks.length +
        upcomingTasks.length;

      const projectCount =
        overdueProjects.length +
        todayProjects.length +
        upcomingProjects.length;

      const parts: string[] = [];

      if (overdueTasks.length) {
        parts.push(`${overdueTasks.length} overdue task(s)`);
      }

      if (todayTasks.length) {
        parts.push(`${todayTasks.length} task(s) due today`);
      }

      if (upcomingTasks.length) {
        parts.push(`${upcomingTasks.length} task(s) due within 3 days`);
      }

      if (overdueProjects.length) {
        parts.push(`${overdueProjects.length} overdue project deadline(s)`);
      }

      if (todayProjects.length) {
        parts.push(`${todayProjects.length} project deadline(s) today`);
      }

      if (upcomingProjects.length) {
        parts.push(
          `${upcomingProjects.length} project deadline(s) within 3 days`
        );
      }

      const body = `${parts.join(". ")}. Review your priorities and plan your next steps.`;

      const { error: insertError } = await supabase
        .from("notifications")
        .insert({
          user_id: userId,
          audience: "user",
          title: BRIEFING_TITLE,
          body,
          link: taskCount > 0
            ? "/dashboard/tasks"
            : "/dashboard/projects",
          created_by: userId,
        });

      if (insertError) throw insertError;

      sent++;
    }

    return Response.json({
      success: true,
      briefingsSent: sent,
      usersSkipped: skipped,
    });
  } catch (error) {
    console.error("Deadline briefing error:", error);

    return Response.json(
      { error: "The daily workspace briefing could not be completed." },
      { status: 500 }
    );
  }
}
