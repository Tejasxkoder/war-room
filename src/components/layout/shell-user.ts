export type ShellUser = {
  name: string;
  email: string;
  role: string;
  org: string;
  initials: string;
};

export function initialsOf(user: Pick<ShellUser, "name" | "initials">): string {
  if (user.initials) return user.initials;

  return user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
