
import DataTable from "../components/DataTable.jsx";
import { fmt, pct } from "../lib/utils.js";

export function Attention({state, loadAttention}){
  const rows=state.symbols.map(s=>state.attention[s]||{symbol:s,attentionScore:0});
  return <><div className="card"><h3>Market Attention</h3><p className="sub">CoinGecko attention proxy. Sosyal sentiment değil; piyasa ilgisi göstergesidir.</p><button className="btn primary" onClick={loadAttention}>Attention Yenile</button></div>
  <div className="card"><DataTable rows={rows} columns={[
    {key:"symbol",label:"Coin",render:r=><b>{r.symbol}</b>},
    {key:"attentionScore",label:"Attention",render:r=>fmt(r.attentionScore||0,0)},
    {key:"trendingRank",label:"Trend",render:r=>r.trendingRank?`#${r.trendingRank}`:"-"},
    {key:"volumeMcapPct",label:"Vol/MCap",render:r=>pct(r.volumeMcapPct||0,2)}
  ]}/></div></>
}
export function Derivatives({state, loadLiquidity}){
  return <><div className="card"><h3>Türev & Likidite Paneli</h3><p className="sub">Türev verileri karar motoruna bağlı değildir. Bu sayfa sadece izleme panelidir.</p><button className="btn primary" onClick={loadLiquidity}>Seçili Coin Türev Verisini Çek</button></div><div className="card"><h3>Son Veri</h3><pre className="code">{JSON.stringify(state.liquidity,null,2)}</pre></div></>
}
export function Keys(){return <div className="card"><h3>API Anahtarları</h3><p className="sub">V6 foundation sürümünde anahtarlar server-side env mimarisine taşınmalıdır. Dune otomatik tarama yoktur.</p></div>}
