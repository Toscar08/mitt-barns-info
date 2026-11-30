import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CalendarClock, ChevronRight, IdCard, TriangleAlert } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

const DAY = 24 * 60 * 60 * 1000;
const TASK_WINDOW_DAYS = 14;
const PASSPORT_WINDOW_DAYS = 180;

type Item = {
  key: string;
  childId: string;
  childName: string;
  title: string;
  when: Date;
  kind: "task" | "passport";
  overdue: boolean;
};

/**
 * What needs doing soon across all folders: tasks due in the next two weeks (or overdue) and
 * passports that run out within six months. Reminders without notifications or a scheduled job:
 * the list is simply there every time the parent opens the app.
 */
export function Upcoming() {
  const { lang, locale } = usePrefs();
  const sv = lang === "sv";

  const items = useQuery({
    queryKey: ["upcoming"],
    queryFn: async (): Promise<Item[]> => {
      const now = Date.now();
      const [tasks, kids] = await Promise.all([
        supabase
          .from("tasks")
          .select("id, title, due_at, child_id, children(name)")
          .eq("done", false)
          .not("due_at", "is", null)
          .lte("due_at", new Date(now + TASK_WINDOW_DAYS * DAY).toISOString())
          .order("due_at")
          .limit(20),
        supabase.from("children").select("id, name, passport_expiry").not("passport_expiry", "is", null),
      ]);
      if (tasks.error) throw tasks.error;
      if (kids.error) throw kids.error;
      const list: Item[] = (tasks.data ?? []).map((task) => ({
        key: `t-${task.id}`,
        childId: task.child_id,
        childName: (task.children as { name: string } | null)?.name ?? "",
        title: task.title,
        when: new Date(task.due_at!),
        kind: "task",
        overdue: new Date(task.due_at!).getTime() < now,
      }));
      for (const kid of kids.data ?? []) {
        const expiry = new Date(`${kid.passport_expiry}T23:59:59`);
        if (expiry.getTime() - now > PASSPORT_WINDOW_DAYS * DAY) continue;
        list.push({
          key: `p-${kid.id}`,
          childId: kid.id,
          childName: kid.name,
          title: expiry.getTime() < now ? (sv ? "Passet har gått ut" : "Passport has expired") : sv ? "Passet går snart ut" : "Passport expires soon",
          when: expiry,
          kind: "passport",
          overdue: expiry.getTime() < now,
        });
      }
      return list.sort((a, b) => a.when.getTime() - b.when.getTime()).slice(0, 8);
    },
  });

  if (!items.data?.length) return null;

  const dateText = (item: Item) =>
    item.kind === "passport"
      ? item.when.toLocaleDateString(locale, { dateStyle: "medium" })
      : item.when.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });

  return (
    <section className="surface rise mt-10 overflow-hidden [--i:3]" aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className="flex items-center gap-2 px-5 pt-4 pb-2 text-base">
        <CalendarClock className="size-4 text-accent" aria-hidden />
        {sv ? "På gång" : "Coming up"}
      </h2>
      <ul className="divide-y divide-border text-sm">
        {items.data.map((item) => (
          <li key={item.key}>
            <Link to="/barn/$childId" params={{ childId: item.childId }} className="group row flex items-center gap-3 px-5 py-3">
              <span
                className={cn(
                  "grid size-8 shrink-0 place-content-center rounded-full",
                  item.overdue ? "bg-destructive/12 text-destructive" : "bg-accent/12 text-accent",
                )}
              >
                {item.kind === "passport" ? (
                  <IdCard className="size-4" aria-hidden />
                ) : item.overdue ? (
                  <TriangleAlert className="size-4" aria-hidden />
                ) : (
                  <CalendarClock className="size-4" aria-hidden />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.title}</span>
                <span className={cn("block text-xs tabular-nums", item.overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
                  {item.childName} · {item.overdue && item.kind === "task" ? (sv ? "Försenad · " : "Overdue · ") : ""}
                  {dateText(item)}
                </span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground transition-[transform,color] duration-200 ease-out group-hover:translate-x-1 group-hover:text-accent" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
