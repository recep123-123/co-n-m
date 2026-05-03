
import DataTable from "../components/DataTable.jsx";
import { fmt } from "../lib/utils.js";

export default function Signals({state}){
  const rows=Object.values(state.rows).filter(r=>r.signal&&r.signal!=="NO_TRADE").sort((a,b)=>(b.quality||0)-(a.quality||0));
  return <div className="card"><h3>Sinyaller</h3><p className="sub">Türev verileri karar motoruna bağlı değildir.</p>
    <DataTable rows={rows} columns={[
      {key:"symbol",label:"Coin",render:r=><b>{r.symbol}</b>},
      {key:"signal",label:"Sinyal",render:r=><span className={`pill ${String(r.signal).includes("LONG")?"good":String(r.signal).includes("SHORT")?"bad":""}`}>{r.signal}</span>},
      {key:"quality",label:"Kalite",render:r=>fmt(r.quality,0)},
      {key:"entry",label:"Entry",render:r=>"$"+fmt(r.plan?.entry)},
      {key:"stop",label:"Stop",render:r=>"$"+fmt(r.plan?.stop)},
      {key:"tp1",label:"TP1",render:r=>"$"+fmt(r.plan?.tp1)},
      {key:"rr",label:"RR",render:r=>fmt(r.plan?.rr,2)}
    ]}/>
  </div>
}
