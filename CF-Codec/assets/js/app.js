const datasets = [
  { key: "podcast", name: "MSP-Podcast", folder: "MSP-Podcast", note: "In-domain" },
  { key: "crema-d", name: "CREMA-D", folder: "CREMA-D", note: "Not used for codec training" },
  { key: "emov-db", name: "EmoV-DB", folder: "EmoV-DB", note: "Not used for codec training" },
  { key: "ravdess", name: "RAVDESS", folder: "RAVDESS", note: "Not used for codec training" },
  { key: "secap", name: "SECAP", folder: "SECAP", note: "Not used for codec training" },
  { key: "tess", name: "TESS", folder: "TESS", note: "Not used for codec training" },
];

const methods = [
  { label: "Original", folder: "Original" },
  { label: "CF-Codec", folder: "CF-Codec" },
  { label: "DAC (6 kbps)", folder: "DAC(6kbps)" },
  { label: "SAC", folder: "SAC" },
  { label: "SAC (MSP)", folder: "SAC(MSP)" },
  { label: "FACodec", folder: "FACodec" },
];

const sampleRoot = "assets/audio/audio_samples";
const labelsFile = `${sampleRoot}/emotion_labels.txt`;
const sampleList = document.querySelector("#sample-list");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function parseEmotion(value) {
  const match = value.match(/^([^（]+)（(.+)）$/);
  if (!match) return { category: value, description: "" };
  return { category: match[1], description: match[2] };
}

function titleCase(value) {
  return value.replace(/\b\w/g, (character) => character.toUpperCase());
}

function audioPath(datasetFolder, methodFolder, filename) {
  return [sampleRoot, datasetFolder, methodFolder, filename]
    .map((segment) => encodeURIComponent(segment))
    .join("/")
    .replace("assets%2Faudio%2Faudio_samples", sampleRoot);
}

function renderAudioCell(dataset, sample, method) {
  const src = audioPath(dataset.folder, method.folder, sample.filename);
  const label = `${dataset.name} ${sample.emotion} ${method.label}`;

  return `
    <div class="audio-cell">
      <strong>${escapeHtml(method.label)}</strong>
      <audio controls preload="none" aria-label="${escapeHtml(label)}">
        <source src="${src}" type="audio/wav" />
        Your browser does not support the audio element.
      </audio>
    </div>`;
}

function renderSample(dataset, sample, index) {
  const emotion = parseEmotion(sample.emotion);
  const displayEmotion = /^[a-z-]+$/i.test(emotion.category)
    ? titleCase(emotion.category)
    : emotion.category;

  return `
    <article class="sample">
      <div class="sample-heading">
        <h4>Sample ${index + 1} <span class="emotion-label">(Emotion: ${escapeHtml(displayEmotion)})</span></h4>
        ${emotion.description ? `<p class="emotion-description">${escapeHtml(emotion.description)}</p>` : ""}
      </div>
      <div class="audio-table">
        ${methods.map((method) => renderAudioCell(dataset, sample, method)).join("")}
      </div>
    </article>`;
}

function renderDataset(dataset, samples) {
  return `
    <section class="dataset" aria-labelledby="dataset-${dataset.key}">
      <h3 class="dataset-title" id="dataset-${dataset.key}">
        ${escapeHtml(dataset.name)} <span>${escapeHtml(dataset.note)}</span>
      </h3>
      ${samples.map((sample, index) => renderSample(dataset, sample, index)).join("")}
    </section>`;
}

async function readLabels() {
  if (window.location.protocol === "file:") return localEmotionLabels;

  const response = await fetch(labelsFile);
  if (!response.ok) throw new Error(`Unable to load ${labelsFile}`);
  return response.text();
}

async function loadSamples() {
  try {
    const rows = (await readLabels())
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((line) => {
        const [dataset, filename, ...emotionParts] = line.split("\t");
        return { dataset, filename, emotion: emotionParts.join("\t") };
      });

    sampleList.innerHTML = datasets
      .map((dataset) => {
        const samples = rows.filter((row) => row.dataset === dataset.key);
        return renderDataset(dataset, samples);
      })
      .join("");
  } catch (error) {
    sampleList.innerHTML = `<p>Unable to load audio samples. ${escapeHtml(error.message)}</p>`;
  }
}

loadSamples();

document.querySelectorAll('a[aria-disabled="true"]').forEach((link) => {
  link.addEventListener("click", (event) => event.preventDefault());
});
