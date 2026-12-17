export type QaChatMessage = {
  role: "user" | "assistant";
  text: string;
  basedOn?: string;
};

export function asQaMessages(value: unknown): QaChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is QaChatMessage => {
    if (!item || typeof item !== "object") return false;
    const row = item as Record<string, unknown>;
    return (
      (row.role === "user" || row.role === "assistant") &&
      typeof row.text === "string"
    );
  });
}
