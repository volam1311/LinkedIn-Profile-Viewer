export function initials(name: string | null, slug: string): string {
  const source = name?.trim() ? name : slug.replace(/[-_]+/g, " ");
  const words = source.split(/\s+/).filter((w) => /\p{L}|\p{N}/u.test(w));
  if (words.length === 0) return "?";
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : "";
  return (first + last).toUpperCase();
}
