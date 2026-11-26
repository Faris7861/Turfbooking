export const FALLBACK_TURF_IMAGE =
  "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=900&q=80";

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getNext7Days() {
  const res = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    res.push({
      day: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
      dayLong: d.toLocaleDateString("en-US", { weekday: "long" }),
      dateNum: d.getDate(),
      monthShort: d.toLocaleDateString("en-US", { month: "short" }),
      date: getLocalDateString(d),
    });
  }
  return res;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return "";
  const [hourRaw, minuteRaw = "00"] = String(timeStr).split(":");
  let hour = Number.parseInt(hourRaw, 10);
  if (Number.isNaN(hour)) return timeStr;
  if (hour === 24) hour = 0;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minuteRaw} ${suffix}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  const clean = String(dateStr).split("T")[0];
  const [y, m, d] = clean.split("-").map(Number);
  if (!y || !m || !d) return clean;
  const localDate = new Date(y, m - 1, d);
  return localDate.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString("en-IN")}`;
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (!user) {
    localStorage.removeItem("user");
    return;
  }
  localStorage.setItem(
    "user",
    JSON.stringify({
      id: user.id,
      role_id: Number(user.role_id),
      username: user.username,
      email: user.email,
      approved: user.approved,
    })
  );
}

export function clearStoredUser() {
  localStorage.removeItem("user");
}

export function getRoleLabel(roleId) {
  switch (Number(roleId)) {
    case 1:
      return "Admin";
    case 2:
      return "Turf Owner";
    case 3:
    default:
      return "Player";
  }
}
