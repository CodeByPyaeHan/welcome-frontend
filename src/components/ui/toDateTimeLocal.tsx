export const toDateTimeLocal = (value: string | null) =>
  value ? value.replace(" ", "T").slice(0, 16) : "";
