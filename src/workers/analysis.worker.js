
import { analyze, btcContext } from "../engine/core.js";

self.onmessage = (event) => {
  const { type, raw, symbols, settings } = event.data || {};
  if(type !== "analyze") return;
  try{
    const first = {};
    for(const s of symbols){
      const m = raw[s];
      first[s] = analyze(s, m?.candles || [], settings, null, m?.source || "VERİ HATASI");
    }
    const btcCtx = btcContext(first);
    const rows = {};
    for(const s of symbols){
      const m = raw[s];
      rows[s] = analyze(s, m?.candles || [], settings, btcCtx, m?.source || "VERİ HATASI");
    }
    self.postMessage({type:"done", rows});
  }catch(e){
    self.postMessage({type:"error", error:String(e.message||e)});
  }
};
