const citySelect = document.querySelector("#city");
const queryInput = document.querySelector("#query");
const jobsElement = document.querySelector("#jobs");
const countElement = document.querySelector("#count");
let fresherJobs = [];

const cityAliases = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

function normalizeCity(city) {
  const value = String(city || "").trim();
  return cityAliases[value.toLowerCase()] || value.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
}

function isFresher(job) {
  const experience = String(job.experience || "").toLowerCase();
  if (experience.includes("fresher") || experience.includes("intern")) return true;
  const years = [...experience.matchAll(/\d+/g)].map(match => Number(match[0]));
  return years.length > 0 && Math.min(...years) <= 1;
}

function dedupe(jobs) {
  const seen = new Set();
  return jobs.filter(job => {
    const key = [
      job.company,
      job.title,
      normalizeCity(job.city),
    ].map(value => String(value || "").trim().toLowerCase()).join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function renderJobs() {
  const city = citySelect.value.toLowerCase();
  const query = queryInput.value.trim().toLowerCase();
  const matches = fresherJobs
    .filter(job => !city || normalizeCity(job.city).toLowerCase() === city)
    .filter(job => !query || String(job.title || "").toLowerCase().includes(query))
    .sort((a, b) => String(b.posted_on || "").localeCompare(String(a.posted_on || "")));

  jobsElement.innerHTML = matches.map(job => `
    <article class="job">
      <h2>${escapeHtml(job.title)}</h2>
      <p><strong>${escapeHtml(job.company)}</strong> · ${escapeHtml(normalizeCity(job.city))}</p>
      <p>${escapeHtml(job.experience)} · Posted ${escapeHtml(job.posted_on)}</p>
      <a href="/job.html?id=${encodeURIComponent(job.id)}">View job</a>
    </article>
  `).join("");
  countElement.textContent = `${matches.length} job${matches.length === 1 ? "" : "s"} found`;
}

async function loadJobs() {
  countElement.textContent = "Loading jobs...";
  try {
    const response = await fetch("/data/jobs.json");
    if (!response.ok) throw new Error(`Could not load jobs (${response.status})`);
    const jobs = await response.json();
    if (!Array.isArray(jobs)) throw new Error("Job data has an invalid format");

    fresherJobs = dedupe(jobs)
      .filter(isFresher)
      .map(job => ({ ...job, city: normalizeCity(job.city) }));
    [...new Set(fresherJobs.map(job => job.city))]
      .sort((a, b) => a.localeCompare(b))
      .forEach(city => citySelect.add(new Option(city, city)));
    renderJobs();
  } catch (error) {
    countElement.textContent = "Unable to load jobs. Please try again later.";
    console.error(error);
  }
}

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value == null ? "" : String(value);
  return node.innerHTML;
}

document.querySelector("#filters").addEventListener("submit", event => event.preventDefault());
citySelect.addEventListener("change", renderJobs);
queryInput.addEventListener("input", renderJobs);
loadJobs();
