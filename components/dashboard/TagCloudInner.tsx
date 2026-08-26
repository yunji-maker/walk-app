"use client";

import WordCloud from "react-d3-cloud";

export interface TagDatum {
  text: string;
  value: number;
}

const INK_TIERS = ["var(--color-ink)", "var(--color-ink-2)", "var(--color-ink-3)"];

/**
 * 워드클라우드는 빈도 기반이지 무드 기반이 아니므로(디자인 문서 원칙 2: 색은 무드에만),
 * 뉴트럴 잉크 톤만 빈도 순위에 따라 사용한다. 회전은 0도 고정 — 한글은 세로로 눕히면 못 읽는다.
 */
export function TagCloudInner({ data }: { data: TagDatum[] }) {
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const rank = new Map(sorted.map((d, i) => [d.text, i]));

  return (
    <WordCloud
      data={data}
      width={300}
      height={220}
      font="Pretendard Variable"
      rotate={() => 0}
      padding={4}
      fontSize={(word: { value: number }) => 14 + Math.min(word.value, 8) * 3.5}
      fill={(word: { text: string; value: number }) => {
        const i = rank.get(word.text) ?? sorted.length - 1;
        const tier = i < 3 ? 0 : i < 7 ? 1 : 2;
        return INK_TIERS[tier];
      }}
    />
  );
}
