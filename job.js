const jobElement = document.querySelector("#job");

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value == null ? "" : String(value);
  return node.innerHTML;
}

async function loadJob() {
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const id = pathParts[pathParts.length - 1];
  const response = await fetch(`/jobs/${encodeURIComponent(id)}?json=1`);

  if (!response.ok) {
    jobElement.innerHTML = "<p>Job not found.</p>";
    return;
  }

  const job = await response.json();
  document.title = `${job.title} at ${job.company}`;
  jobElement.innerHTML = `
    <p class="eyebrow">${escapeHtml(job.company)}</p>
    <h1>${escapeHtml(job.title)}</h1>
    <p><strong>Location:</strong> ${escapeHtml(job.city)}</p>
    <p><strong>Experience:</strong> ${escapeHtml(job.experience)}</p>
    <p><strong>Posted:</strong> ${escapeHtml(job.posted_on)}</p>
    <a class="apply-link" href="${escapeHtml(job.url)}" target="_blank" rel="noopener">Apply for this job</a>
  `;
}

loadJob();
