function generateSlots(openTime = "00:00", closeTime = "24:00") {
  const slots = [];
  const start = Number.parseInt(String(openTime).split(":")[0], 10);
  let end = Number.parseInt(String(closeTime).split(":")[0], 10);

  if (Number.isNaN(start)) return slots;
  if (Number.isNaN(end) || (end === 0 && start >= 0)) {
    end = 24;
  }

  for (let h = start; h < end; h++) {
    slots.push({
      start_time: `${String(h).padStart(2, "0")}:00:00`,
      end_time: `${String(h + 1).padStart(2, "0")}:00:00`,
    });
  }

  return slots;
}

export default generateSlots;
