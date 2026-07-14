export const formatMoney = (value) =>
  value === null || value === undefined
    ? "—"
    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export const formatDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return isNaN(d) ? value : d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
};

export const toServerDate = (value) => {
  if (!value) return undefined;
  return value.replace("T", " ") + (value.length === 16 ? ":00" : "");
};
