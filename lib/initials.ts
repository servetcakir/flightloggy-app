/** Up to two letters that stand in for a missing profile photo. */
export function initialsOf(name: string) {
  return (
    name
      .split(/[.\s_-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U"
  );
}
