// Shared by every pack: turn whatever the browser sent into safe, complete answers.

const number = (value, { min, max, start }) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, Math.round(n * 2) / 2)) : start;
};
const count = (value) => Math.min(20, Math.max(0, Math.round(Number(value) || 0)));
const has = (object, key) => Object.hasOwn(object, key);

export function readAnswers(questions, answers = {}) {
  const out = {};
  for (const q of questions) {
    const given = answers[q.id];
    if (q.type === 'size') out[q.id] = number(given, q);
    if (q.type === 'choice') out[q.id] = typeof given === 'string' && has(q.options, given) ? given : q.start ?? Object.keys(q.options)[0];
    if (q.type === 'many') out[q.id] = Object.fromEntries(Object.keys(q.options).map((k) => [k, given ? Boolean(given[k]) : q.start.includes(k)]));
    if (q.type === 'counts') out[q.id] = Object.fromEntries(Object.keys(q.options).map((k) => [k, count(given ? given[k] : q.start?.[k])]));
  }
  return out;
}
