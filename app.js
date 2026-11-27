"use strict";

const form = document.querySelector("#checker");
const fileInput = document.querySelector("#csv");
const modeInput = document.querySelector("#mode");
const results = document.querySelector("#results");
const summary = document.querySelector("#summary");
const table = document.querySelector("#issue-table");
const issueRows = document.querySelector("#issues");
const sample = [
  "Title,URL handle,Option1 name,Option1 value,SKU,Price,Product image URL",
  '"Demo shirt, cotton",demo-shirt,Size,S,DEMO-S,24.00,',
  ",demo-shirt,Size,M,DEMO-S,,",
  ",demo-shirt,,,,,https://example.com/demo-shirt.jpg",
].join("\n");
let requestId = 0;

function showResults(label, text, mode) {
  const { rowCount, issues } = checkProductCsv(text, mode);
  const displayLimit = 200;
  const rows = issues.slice(0, displayLimit).map(({ line, type, message }) => {
    const row = document.createElement("tr");
    for (const value of [line, type, message]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  });
  issueRows.replaceChildren(...rows);
  table.hidden = !rows.length;
  results.hidden = false;
  const truncated = issues.length > displayLimit ? ` Showing the first ${displayLimit}.` : "";
  const checked = `${rowCount} ${rowCount === 1 ? "row" : "rows"} checked`;
  const findings = `${issues.length} ${issues.length === 1 ? "finding" : "findings"}`;
  summary.textContent = `${label}: ${checked}, ${findings}.${truncated}`;
}

function showError(error) {
  results.hidden = false;
  table.hidden = true;
  issueRows.replaceChildren();
  summary.textContent = error.message;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = fileInput.files[0];
  const mode = modeInput.value;
  const currentRequest = ++requestId;
  try {
    const bytes = await file.arrayBuffer();
    if (currentRequest !== requestId) return;
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      throw new Error("This file is not valid UTF-8. Export it again as CSV UTF-8.");
    }
    showResults(file.name, text, mode);
  } catch (error) {
    if (currentRequest === requestId) showError(error);
  }
});

document.querySelector("#sample").addEventListener("click", () => {
  requestId++;
  showResults("Sample CSV", sample, modeInput.value);
});
