"use client";

import dynamic from "next/dynamic";
import type { TagDatum } from "./TagCloudInner";

/**
 * 빌드는 통과하고 배포에서만 깨지는 PRD 명시 함정 — 반드시 ssr:false로 감싼 이 얇은
 * 래퍼를 통해서만 TagCloudInner(react-d3-cloud)를 불러온다.
 */
const TagCloudInner = dynamic(() => import("./TagCloudInner").then((m) => m.TagCloudInner), {
  ssr: false,
});

export function TagCloud({ data }: { data: TagDatum[] }) {
  return <TagCloudInner data={data} />;
}
