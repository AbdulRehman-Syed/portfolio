// Tiny supervised nearest-neighbor model. All training examples are synthetic.
// Features mix exact terms with character trigrams for spelling variations.
const training = {
  hours: ["opening hours", "close", "closing time", "weekend schedule", "are you open on Friday", "Saturday visits", "last visit before closing", "evening availability", "Sunday hours", "what days do you work"],
  pricing: ["how much does cleaning cost", "service prices", "whitening price", "implant fees", "pricing", "implants", "cost of braces", "rates for aligners", "how expensive is a checkup", "price list", "what do you charge"],
  location: ["where are you located", "clinic address", "directions to the clinic", "parking nearby", "find you on a map", "which street", "how do I get there", "closest landmark", "building location"],
  insurance: ["insurance coverage", "do you take insurance", "direct billing", "is my insurer accepted", "health plan", "network providers", "how to claim", "insured patients", "does my policy cover visits"],
  cancellation: ["cancel my appointment", "cancellation policy", "reschedule my visit", "change my booking", "move my appointment", "postpone a visit", "refund rules", "can't make it", "switch dates"],
  booking: ["book an appointment", "schedule a visit", "reserve a slot", "make an appointment", "book a consultation", "set up a visit", "new booking", "see a dentist", "request a slot"],
  emergency: ["urgent help", "tooth pain", "broken tooth", "dental emergency", "bleeding", "severe toothache", "dental trauma", "emergency care", "swelling"]
};

const stop = new Set("a an the is are do does to i it you for of in my on can me your how what please at there this have am us which when could would".split(" "));
function features(text) {
  const terms = text.toLowerCase().match(/[a-z]+/g) || [];
  const x = new Map();
  for (const word of terms) {
    if (stop.has(word)) continue;
    x.set(word, 2);
    const padded = "^" + word + "$";
    for (let i = 0; i + 3 <= padded.length; i++) x.set("#" + padded.slice(i, i + 3), 1);
  }
  return x;
}

const rows = Object.entries(training).flatMap(([label, samples]) =>
  samples.map(sample => ({ label, x: features(sample) })));
const df = new Map();
for (const { x } of rows) for (const key of x.keys()) df.set(key, (df.get(key) || 0) + 1);

function vector(x) {
  const result = new Map();
  for (const [term, weight] of x) {
    result.set(term, df.has(term) ? weight * Math.log(1 + rows.length / df.get(term)) : weight * 1.5);
  }
  const norm = Math.hypot(...result.values());
  for (const [key, value] of result) result.set(key, value / norm);
  return result;
}
for (const row of rows) row.x = vector(row.x);

export function classify(text) {
  const q = vector(features(text.slice(0, 400)));
  const scores = new Map();
  for (const { label, x } of rows) {
    let similarity = 0;
    for (const [key, value] of q) similarity += value * (x.get(key) || 0);
    scores.set(label, Math.max(scores.get(label) || 0, similarity));
  }
  const ranking = [...scores].sort((a,b) => b[1] - a[1]);
  const [[label, score], [, next]] = ranking;
  // Similarities aren't probabilities. Reject weak evidence and near ties.
  const accepted = q.size >= 3 && score >= 0.44 && score - next >= 0.09;
  return { intent: accepted ? label : "unknown", ranking };
}
