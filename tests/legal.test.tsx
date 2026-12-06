import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Prose } from "@/components/docs/prose";
import {
  LEGAL_META,
  LEGAL_REPO_LABEL,
  LEGAL_SECTIONS,
  LEGAL_SUMMARY,
} from "@/lib/legal";

function prose(value: string): string {
  return value.replace(/`[^`]*`/g, "");
}

describe("legal content", () => {
  it("covers preview data, cookies, retention and third parties", () => {
    const ids = LEGAL_SECTIONS.map((section) => section.id);
    const copy = LEGAL_SECTIONS.flatMap((section) => section.paragraphs).join(
      " ",
    );

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([
      "scope",
      "stored",
      "cookies",
      "retention",
      "third-parties",
      "production",
      "questions",
    ]);
    expect(copy).toContain("seeded demo data");
    expect(copy).toContain("wr_session");
    expect(copy).toContain("No retention job");
    expect(copy).toContain("does not include analytics");
  });

  it("keeps the summary short and concrete", () => {
    expect(LEGAL_SUMMARY).toHaveLength(4);
    expect(LEGAL_SUMMARY.join(" ")).toContain("One session cookie");
    expect(LEGAL_SUMMARY.join(" ")).toContain("does not execute remediation");
  });

  it("keeps the prose free of hyphens", () => {
    const copy = [
      LEGAL_META.eyebrow,
      LEGAL_META.title,
      LEGAL_META.description,
      LEGAL_META.updated,
      LEGAL_REPO_LABEL,
      ...LEGAL_SUMMARY,
      ...LEGAL_SECTIONS.flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.bullets ?? []),
      ]),
    ]
      .map(prose)
      .join(" ")
      .toLowerCase();

    expect(copy).not.toContain("-");
  });

  it("renders code spans in prose", () => {
    const html = renderToStaticMarkup(
      <Prose text="The cookie is `wr_session`." />,
    );

    expect(html).toContain("<code");
    expect(html).toContain("wr_session");
  });
});
