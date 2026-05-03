
import MetricCard from "../components/MetricCard.jsx";
import DataTable from "../components/DataTable.jsx";
import { fmt, pct } from "../lib/utils.js";

export function Portfolio({state}){
  const rows=Object.values(state.rows).filter(r=>r.plan&&r.side!=="NONE").map(r=>{
    const riskUsd=Math.abs(r.plan.entry-r.plan.stop)*(r.plan.size||0);
    return {symbol:r.symbol,signal:r.signal,quality:r.quality,positionUsd:r.plan.positionUsd,riskPct:riskUsd/(state.settings.accountSize||10000)*100};
  }).sort((a,b)=>b.riskPct-a.riskPct);
  const total=rows.reduce((s,x)=>s+x.riskPct,0);
  return <>
    <div className="grid cards"><MetricCard title="Toplam Açık Risk" value={pct(total,2)} sub={`Limit ${state.settings.maxTotalRiskPct}%`} bar={Math.min(100,total/state.settings.maxTotalRiskPct*100)} className={total>state.settings.maxTotalRiskPct?"red":"green"}/></div>
    <div className="card"><h3>Portföy Risk</h3><DataTable rows={rows} columns={[
      {key:"symbol",label:"Coin",render:r=><b>{r.symbol}</b>},{key:"signal",label:"Sinyal"},{key:"riskPct",label:"Risk %",render:r=>pct(r.riskPct,2)},{key:"positionUsd",label:"Pozisyon",render:r=>"$"+fmt(r.positionUsd)}
    ]}/></div>
  </>
}
export function OOS(){ return <div className="card"><h3>OOS Test</h3><p className="sub">V6 mimarisinde OOS hesapları Worker pipeline’a taşındı. Geniş OOS raporu v6.1’de snapshot raporu olarak genişletilebilir.</p></div> }
