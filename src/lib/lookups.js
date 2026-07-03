import candidatesData from "../data/candidates.json";
import jobsData from "../data/jobs.json";
import recruitersData from "../data/recruiters.json";

export const candidatesById = candidatesData.reduce((acc, c) => ({ ...acc, [c.id]: c }), {});
export const jobsById = jobsData.reduce((acc, j) => ({ ...acc, [j.id]: j }), {});
export const recruitersById = recruitersData.reduce((acc, r) => ({ ...acc, [r.id]: r }), {});

export function nextId(list, prefix) {
  const max = list.reduce((m, item) => {
    const n = parseInt(String(item.id).replace(/\D/g, ""), 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${prefix}${max + 1}`;
}
