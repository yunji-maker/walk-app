"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { MOODS, moodColor, type MoodName } from "@/lib/mood";
import type { WalkRecord } from "@/lib/types";

/** 6개 고정 슬라이스 — 뱃지·핀과 동일한 hue를 그대로 재사용한다(무드 색을 쓰는 유일한 차트). */
export function MoodPieChart({ records }: { records: WalkRecord[] }) {
  const counts: Record<MoodName, number> = Object.fromEntries(MOODS.map((m) => [m, 0])) as Record<
    MoodName,
    number
  >;
  records.forEach((r) => {
    if (r.mood) counts[r.mood] += 1;
  });
  const data = MOODS.filter((m) => counts[m] > 0).map((m) => ({ name: m, value: counts[m] }));

  return (
    <div className="flex items-center gap-4">
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={moodColor(entry.name, "pin")} stroke="var(--color-card)" />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <ul className="flex shrink-0 flex-col gap-1.5">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center gap-1.5 text-label text-ink-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: moodColor(entry.name, "pin") }}
            />
            {entry.name} {entry.value}
          </li>
        ))}
      </ul>
    </div>
  );
}
