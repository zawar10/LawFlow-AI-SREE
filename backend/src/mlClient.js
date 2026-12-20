// FYP-14: client for the separately deployed NLP service.
// It never throws: if the service is slow, down or returns something unexpected, it reports
// { available: false } and the app falls back to the v1.0 manual category dropdown.
const config = require('./config');
const { findCategory } = require('./data/categories');

async function classify(text) {
  let res;
  try {
    res = await fetch(`${config.mlServiceUrl}/classify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(config.mlTimeoutMs),
    });
  } catch (err) {
    return { available: false, reason: err.name === 'TimeoutError' ? 'timeout' : 'unreachable' };
  }
  if (!res.ok) return { available: false, reason: `service returned ${res.status}` };

  const data = await res.json().catch(() => null);
  if (!data || !findCategory(data.category) || typeof data.confidence !== 'number') {
    return { available: false, reason: 'unexpected response' };
  }
  const alternatives = (data.alternatives || [])
    .filter((a) => findCategory(a.category) && typeof a.confidence === 'number')
    .slice(0, 3);
  return {
    available: true,
    category: data.category,
    confidence: data.confidence,
    confident: data.confidence >= config.mlConfidenceThreshold,
    alternatives,
    modelVersion: data.modelVersion,
  };
}

module.exports = { classify };
