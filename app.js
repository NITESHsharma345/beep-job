const citySelect = document.querySelector("#city");
const queryInput = document.querySelector("#query");
const jobsElement = document.querySelector("#jobs");
const countElement = document.querySelector("#count");

async function loadJobs() {
  const params = new URLSearchParams({ fresher_only: "true" });
  if (citySelect.value) params.set("city", citySelect.value);
  if (queryInput.value.trim()) params.set("q", queryInput.value.trim());

  const response = await fetch(`/jobs?${params}`);
  if (!response.ok) throw new Error("Could not load jobs");
  const jobs = await response.json();

  jobsElement.innerHTML = jobs.map(job => `
    <article class="job">
      <h2>${escapeHtml(job.title)}</h2>
      <p><strong>${escapeHtml(job.company)}</strong> · ${escapeHtml(job.city)}</p>
      <p>${escapeHtml(job.experience)} · Posted ${escapeHtml(job.posted_on)}</p>
      <a href="/jobs/${encodeURIComponent(job.id)}">View job</a>
    </article>
  `).join("");
  countElement.textContent = `${jobs.length} job${jobs.length === 1 ? "" : "s"} found`;
}

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value == null ? "" : String(value);
  return node.innerHTML;
}

async function loadCities() {
  const response = await fetch("/jobs");
  if (!response.ok) return;
  const jobs = await response.json();
  [...new Set(jobs.map(job => job.city))]
    .sort((a, b) => a.localeCompare(b))
    .forEach(city => citySelect.add(new Option(city, city)));
}

document.querySelector("#filters").addEventListener("submit", event => event.preventDefault());
citySelect.addEventListener("change", loadJobs);
queryInput.addEventListener("input", () => {
  clearTimeout(window.jobSearchTimer);
  window.jobSearchTimer = setTimeout(loadJobs, 250);
});
loadCities();
loadJobs();
