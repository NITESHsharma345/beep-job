const jobElement = document.querySelector("#job");

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value == null ? "" : String(value);
  return node.innerHTML;
}

function normalizeCity(city) {
  const value = String(city || "").trim();
  const aliases = {
    bangalore: "Bengaluru",
    gurgaon: "Gurugram",
    delhi: "New Delhi",
    "navi mumbai": "Mumbai",
  };
  return aliases[value.toLowerCase()] || value.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
}

async function loadJob() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    jobElement.innerHTML = "<p>No job was selected.</p>";
    return;
  }

  try {
    const response = await fetch("/data/jobs.json");
    if (!response.ok) throw new Error(`Could not load jobs (${response.status})`);
    const jobs = await response.json();
    const job = jobs.find(item => String(item.id) === id);
    if (!job) {
      jobElement.innerHTML = "<p>Job not found.</p>";
      return;
    }

    document.title = `${job.title} at ${job.company}`;
    jobElement.innerHTML = `
      <p class="eyebrow">${escapeHtml(job.company)}</p>
      <h1>${escapeHtml(job.title)}</h1>
      <p><strong>Location:</strong> ${escapeHtml(normalizeCity(job.city))}</p>
      <p><strong>Experience:</strong> ${escapeHtml(job.experience)}</p>
      <p><strong>Posted:</strong> ${escapeHtml(job.posted_on)}</p>
      <a class="apply-link" href="${escapeHtml(job.url)}" target="_blank" rel="noopener">Apply for this job</a>
    `;
  } catch (error) {
    jobElement.innerHTML = "<p>Unable to load this job. Please try again later.</p>";
    console.error(error);
  }
}

loadJob();
