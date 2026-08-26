"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { WEEKDAYS_MON_FIRST, weekdayKeySeoul } from "@/lib/date";
import type { WalkRecord } from "@/lib/types";

/** 요일 집계는 반드시 Asia/Seoul 기준(weekdayKeySeoul)으로만 한다 — PRD 명시 함정. */
export function WeekdayBarChart({ records }: { records: WalkRecord[] }) {
  const counts: Record<string, number> = Object.fromEntries(WEEKDAYS_MON_FIRST.map((w) => [w, 0]));
  records.forEach((r) => {
    counts[weekdayKeySeoul(r.captured_at)] += 1;
  });
  const data = WEEKDAYS_MON_FIRST.map((day) => ({ day, count: counts[day] }));

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-line)" />
        <XAxis
          dataKey="day"
          tick={{ fill: "var(--color-ink-3)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: "var(--color-ink-3)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={24}
        />
        <Bar dataKey="count" fill="var(--color-ink)" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
