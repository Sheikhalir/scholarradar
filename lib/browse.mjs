export const disciplines = ["Science & Math","Computing & Technology","Engineering","Health & Medicine","Business & Economics","Social Sciences & Education","Arts & Humanities","Agriculture & Environment","Other / Interdisciplinary"];
export function applicationStatus(record, now = Date.now()) {
  if (record.closesAt && now > Date.parse(record.closesAt)) return "Closed";
  // Without an organizer time zone, wait until the published date ends everywhere.
  if (!record.closesAt && record.closingDate && now >= Date.parse(record.closingDate) + 36 * 3600000) return "Closed";
  if (record.window === "Closed") return "Closed";
  if (record.opensAt) return now < Date.parse(record.opensAt) ? "Upcoming" : "Open";
  return record.window;
}
export const countries = ["United States", "Canada", "China"];
export function matches(record, {discipline, category, fund, status, search, country = "All", program = "All", region = "All", decisionOnly = false}, now) {
  const keyword = search.trim().toLowerCase();
  return (country === "All" || record.country === country)
    && (program === "All" || (record.programs || []).includes(program))
    && (region === "All" || record.region === region)
    && (!decisionOnly || Boolean(record.decisionTimeline))
    && (discipline === "All" || record.disciplines.includes(discipline))
    && (category === "All" || record.category === category)
    && (fund === "All" || record.funding === fund)
    && (status === "All" || applicationStatus(record,now) === status)
    && [record.title,record.provider,record.coverage, ...record.disciplines,...(record.programs || [])].join(" ").toLowerCase().includes(keyword);
}