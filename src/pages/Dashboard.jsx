
import MetricCard from "../components/MetricCard.jsx";
import DataTable from "../components/DataTable.jsx";
import { avg, fmt } from "../lib/utils.js";

export default function Dashboard({state}){
  const rows=Object.values(state.rows), live=rows.filter(r=>String(r.source).startsWith("LIVE")).length, sig=rows.filter(r=>r.signal&&r.signal!=="NO_TRADE").length, btc=state.rows.BTCUSDT;
  return <>
    <div className="grid cards">
      <MetricCard title="Canlı Veri" value={`${live}/${rows.length}`} sub="LIVE kaynak" bar={live/Math.max(1,rows.length)*100} className="green"/>
      <MetricCard title="BTC Faz" value={btc?.state||"-"} sub="Makro bağlam" bar={btc?.field?.harmony||40}/>
      <MetricCard title="Aktif Sinyal" value={sig} sub="NO_TRADE dışı" bar={sig*12} className="cyan"/>
      <MetricCard title="Ortalama Kalite" value={fmt(avg(rows.map(r=>r.quality||0)),0)} sub="Tüm liste" bar={avg(rows.map(r=>r.quality||0))}/>
    </div>
    <div className="card"><h3>Coin Tablosu</h3><DataTable rows={rows} columns={[
      {key:"symbol",label:"Coin",render:r=><b>{r.symbol}</b>},
      {key:"price",label:"Fiyat",render:r=>"$"+fmt(r.price)},
      {key:"signal",label:"Sinyal",render:r=><span className={`pill ${String(r.signal).includes("LONG")?"good":String(r.signal).includes("SHORT")?"bad":""}`}>{r.signal}</span>},
      {key:"quality",label:"Kalite",render:r=>fmt(r.quality,0)},
      {key:"state",label:"Faz",render:r=><span className="pill">{r.state}</span>},
      {key:"source",label:"Kaynak",render:r=><span className="pill">{r.source}</span>}
    ]}/></div>
  </>
}
