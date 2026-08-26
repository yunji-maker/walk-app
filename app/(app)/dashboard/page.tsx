"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { listRecords } from "@/lib/records";
import type { WalkRecord } from "@/lib/types";
import { MoodPieChart } from "@/components/dashboard/MoodPieChart";
import { WeekdayBarChart } from "@/components/dashboard/WeekdayBarChart";
import { TagCloud } from "@/components/dashboard/TagCloud";
import { ChartEmptyCard } from "@/components/dashboard/ChartEmptyCard";
import type { TagDatum } from "@/components/dashboard/TagCloudInner";

export default function DashboardPage() {
  const [records, setRecords] = useState<WalkRecord[] | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      setRecords(await listRecords(supabase));
    })();
  }, []);

  if (records === null) return null;

  const doneRecords = records.filter((r) => r.caption_status === "done");
  const moodRecords = doneRecords.filter((r) => r.mood != null);

  const tagCounts = new Map<string, number>();
  doneRecords.forEach((r) => r.tags?.forEach((t) => tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)));
  const tagData: TagDatum[] = Array.from(tagCounts, ([text, value]) => ({ text, value }));

  return (
    <div className="flex flex-col gap-5 px-[22px]">
      <h1 className="text-screen-title text-ink">대시보드</h1>

      <section className="flex flex-col gap-2">
        <p className="text-label text-ink-2">태그</p>
        {tagData.length < 3 ? (
          <ChartEmptyCard title="태그" message="기록이 쌓이면 여기에 나타납니다" />
        ) : (
          <div className="rounded-card border border-line bg-card p-3">
            <TagCloud data={tagData} />
          </div>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-label text-ink-2">요일별 기록</p>
        {records.length === 0 ? (
          <ChartEmptyCard title="요일별 기록" message="기록이 쌓이면 여기에 나타납니다" />
        ) : (
          <div className="rounded-card border border-line bg-card p-4">
            <WeekdayBarChart records={records} />
          </div>
        )}
      </section>

      <section className="flex flex-col gap-2 pb-4">
        <p className="text-label text-ink-2">무드 분포</p>
        {moodRecords.length === 0 ? (
          <ChartEmptyCard title="무드 분포" message="기록이 쌓이면 여기에 나타납니다" />
        ) : (
          <div className="rounded-card border border-line bg-card p-4">
            <MoodPieChart records={moodRecords} />
          </div>
        )}
      </section>
    </div>
  );
}
