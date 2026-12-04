export type NavSection = "Workspace" | "System";

export type AppNavItem = {
  href: string;
  label: string;
  section: NavSection;
  exact?: boolean;
  activePrefix?: string;
};

export const APP_NAV: AppNavItem[] = [
  { href: "/overview", label: "Overview", section: "Workspace", exact: true },
  { href: "/incidents", label: "Incidents", section: "Workspace", exact: true },
  {
    href: "/incidents/inc_441",
    label: "Live room",
    section: "Workspace",
    activePrefix: "/incidents/",
  },
  { href: "/services", label: "Services", section: "System", exact: true },
  { href: "/agent-runs", label: "Agent runs", section: "System" },
  { href: "/benchmarks", label: "Benchmarks", section: "System", exact: true },
  { href: "/settings", label: "Settings", section: "System", exact: true },
];

export const NAV_SECTIONS: NavSection[] = ["Workspace", "System"];

export function navItemsFor(section: NavSection): AppNavItem[] {
  return APP_NAV.filter((item) => item.section === section);
}

export function isNavActive(item: AppNavItem, pathname: string): boolean {
  if (item.activePrefix) return pathname.startsWith(item.activePrefix);
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Returns the label for the current route. Any incident detail route counts as
 * the live room, so the breadcrumb stays useful before the room itself lands.
 */
export function navLabel(pathname: string): string {
  if (pathname.startsWith("/incidents/")) return "Live room";
  if (pathname.startsWith("/agent-runs/")) return "Agent runs";

  const match = APP_NAV.find((item) => item.href === pathname);
  if (match) return match.label;

  return "Workspace";
}
