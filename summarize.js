// Deterministic extractive summarization when no API key is configured.
function extractive(text, count = 3) {
  const sentences = text.match(/[^.!?\n]+(?:[.!?]+|$)/g)?.map(s => s.trim()).filter(Boolean) || [];
  if (!sentences.length) return text.trim();
  const tokens = s => s.toLowerCase().match(/[a-z\p{L}]{3,}/gu) || [];
  const stop = new Set('the and for are but that this with from have has was were will can not you your our about into'.split(' '));
  const freq = new Map();
  for (const w of tokens(text)) if (!stop.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  return sentences.map((s, i) => {
    const words = tokens(s).filter(w => !stop.has(w));
    return {s, i, score: words.reduce((n,w) => n + (freq.get(w) || 0), 0) / Math.sqrt(words.length || 1)};
  }).sort((a,b) => b.score - a.score || a.i - b.i).slice(0, count).sort((a,b) => a.i-b.i).map(x=>x.s).join(' ');
}
async function summarizeText(text, {token=process.env.ACCESS_TOKEN, fetcher=fetch}={}) {
  if (!token) return {summary:extractive(text), mode:'local-extractive'};
  const endpoint = process.env.HF_SUMMARY_URL;
  if (!endpoint) throw new Error('HF_SUMMARY_URL must be set with ACCESS_TOKEN');
  const response = await fetcher(endpoint, {
    method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer '+token},
    body:JSON.stringify({inputs:text, parameters:{max_length:100,min_length:30,truncation:true}}),
    signal:AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error('Summarization provider failed ('+response.status+')');
  const data=await response.json();
  if (typeof data?.[0]?.summary_text !== 'string') throw new Error('Unexpected provider response');
  return {summary:data[0].summary_text, mode:'remote-abstractive'};
}
module.exports={extractive,summarizeText};
