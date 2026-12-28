
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BRIEFING_TITLE = "Daily workspace briefing";
const EXPIRY_TITLE = "Your KLYVOR plan expires in 7 days";
const EXPIRY_LINK = "/dashboard/settings/billing";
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

function readableDate(date: string, timezone: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    dateStyle: "long",
  }).format(new Date(`${date}T12:00:00.000Z`));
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
      table: "tasks" | "projects" | "user_subscriptions",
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

    const [tasks, projects, subscriptions, preferences] =
      await Promise.all([
        fetchAll("tasks", "user_id,title,due_date,status,priority"),
        fetchAll("projects", "user_id,name,target_date,status"),
        fetchAll(
          "user_subscriptions",
          "id,user_id,plan_id,status,current_period_end"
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

    const now = new Date();
    let sent = 0;
    let skipped = 0;
    let expiryRemindersSent = 0;
    let subscriptionsExpired = 0;

    // Subscription expiry and seven-day reminders.
    for (const subscription of subscriptions) {
      if (
        !subscription.user_id ||
        subscription.plan_id === "free" ||
        !subscription.current_period_end
      ) {
        continue;
      }

      const endDate = new Date(subscription.current_period_end);

      if (Number.isNaN(endDate.getTime())) continue;

      // Expired subscriptions lose paid status.
      // User data is never deleted or modified here.
      if (
        subscription.status === "active" &&
        endDate.getTime() <= now.getTime()
      ) {
        const { error } = await supabase
          .from("user_subscriptions")
          .update({
            status: "canceled",
            updated_at: now.toISOString(),
          })
          .eq("id", subscription.id)
          .eq("status", "active");

        if (error) throw error;

        subscriptionsExpired++;
        continue;
      }

      if (subscription.status !== "active") continue;

      const timezone = validTimezone(
        preferenceMap.get(subscription.user_id)
      );

      const today = localDate(now, timezone);
      const expiryDay = localDate(endDate, timezone);

      if (expiryDay !== addDays(today, 7)) continue;

      const expiryText = readableDate(expiryDay, timezone);
      const reminderBody =
        `Your paid KLYVOR plan is scheduled to expire on ${expiryText}. ` +
        "Renew before then to keep uninterrupted access to your paid tools.";

      // The expiry date in the body identifies this exact subscription period.
      const { data: existingReminder, error: reminderCheckError } =
        await supabase
          .from("notifications")
          .select("id")
          .eq("user_id", subscription.user_id)
          .eq("title", EXPIRY_TITLE)
          .eq("body", reminderBody)
          .limit(1)
          .maybeSingle();

      if (reminderCheckError) throw reminderCheckError;
      if (existingReminder) continue;

      const { error: reminderInsertError } = await supabase
        .from("notifications")
        .insert({
          user_id: subscription.user_id,
          audience: "user",
          title: EXPIRY_TITLE,
          body: reminderBody,
          link: EXPIRY_LINK,
          created_by: subscription.user_id,
        });

      if (reminderInsertError) throw reminderInsertError;

      expiryRemindersSent++;
    }

    // Existing daily workspace briefing.
    const userIds = new Set<string>();

    for (const task of tasks) {
      if (
        task.user_id &&
        task.due_date &&
        task.status !== "completed"
      ) {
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

      if (total === 0) {
        skipped++;
        continue;
      }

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

      const body =
        `${parts.join(". ")}. Review your priorities and plan your next steps.`;

      const { error: insertError } = await supabase
        .from("notifications")
        .insert({
          user_id: userId,
          audience: "user",
          title: BRIEFING_TITLE,
          body,
          link: overdueTasks.length + todayTasks.length +
            upcomingTasks.length > 0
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
      expiryRemindersSent,
      subscriptionsExpired,
      usersSkipped: skipped,
    });
  } catch (error) {
    console.error("Deadline briefing error:", error);

    return Response.json(
      { error: "The scheduled workspace and subscription checks could not be completed." },
      { status: 500 }
    );
  }
}
