import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BenchmarkSection } from "@/components/landing/benchmark";
import { FaqSection, LoopSection } from "@/components/landing/sections";

describe("landing section targets", () => {
  it("renders the nav anchor targets in the page", () => {
    const loop = renderToStaticMarkup(<LoopSection />);
    const benchmark = renderToStaticMarkup(<BenchmarkSection />);
    const faq = renderToStaticMarkup(<FaqSection />);

    expect(loop).toContain('id="loop"');
    expect(benchmark).toContain('id="benchmark"');
    expect(faq).toContain('id="faq"');
  });
});
