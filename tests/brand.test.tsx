import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AppIcon, Logo, Wordmark } from "@/components/brand/logo";

const SIGNAL_W = "M11 18L22 46L32 27L42 46L53 18";

describe("brand marks", () => {
  it("renders the signal W geometry", () => {
    const html = renderToStaticMarkup(<Logo title="War Room" />);

    expect(html).toContain(SIGNAL_W);
    expect(html).toContain('stroke-width="5.5"');
    expect(html).toContain('stroke-linecap="round"');
    expect(html).toContain('stroke-linejoin="round"');
  });

  it("keeps the amber node and ink core on the mark", () => {
    const html = renderToStaticMarkup(<Logo />);

    expect(html).toContain('fill="#F2A649"');
    expect(html).toContain('fill="#1A1200"');
    expect(html).toContain('r="7"');
    expect(html).toContain('r="2.5"');
  });

  it("drops the node from the app icon", () => {
    const html = renderToStaticMarkup(<AppIcon />);

    expect(html).toContain('fill="#F2A649"');
    expect(html).toContain('stroke="#1A1200"');
    expect(html).not.toContain('r="7"');
  });

  it("renders the wordmark", () => {
    const html = renderToStaticMarkup(
      <Wordmark subtitle="Incident workspace" />,
    );

    expect(html).toContain("War Room");
    expect(html).toContain("Incident workspace");
  });
});
