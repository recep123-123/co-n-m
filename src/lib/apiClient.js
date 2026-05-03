
export async function fetchMarket(symbol, tf){
  const r = await fetch(`/api/market?symbol=${encodeURIComponent(symbol)}&tf=${encodeURIComponent(tf)}`);
  const j = await r.json();
  if(!r.ok || j.error) throw new Error(j.error || `market ${r.status}`);
  return j;
}
export async function fetchLiquidity(symbol, tf){
  const r = await fetch(`/api/liquidity?symbol=${encodeURIComponent(symbol)}&tf=${encodeURIComponent(tf)}`);
  const j = await r.json();
  if(!r.ok || j.error) throw new Error(j.error || `liquidity ${r.status}`);
  return j;
}
export async function fetchAttention(symbols){
  const r = await fetch(`/api/attention?symbols=${encodeURIComponent(symbols.join(","))}`);
  const j = await r.json();
  if(!r.ok || j.error) throw new Error(j.error || `attention ${r.status}`);
  return j;
}
