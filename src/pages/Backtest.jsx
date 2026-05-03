
import MetricCard from "../components/MetricCard.jsx";
import { fmt, pct } from "../lib/utils.js";

export default function Backtest({state, workerRun}){
  const r=state.workerResult;
  return <>
    <div className="card"><h3>Worker Backtest</h3><p className="sub">Backtest hesapları Worker içinde çalışır. UI thread kilitlenmez.</p><button className="btn primary" onClick={workerRun}>Seçili Coin İçin Çalıştır</button></div>
    <div className="grid cards">
      <MetricCard title="PnL" value={r?.result?("$"+fmt(r.result.pnl)):"-"} sub="Worker sonucu" bar={r?.result?.pnl>0?80:35} className={r?.result?.pnl>0?"green":"red"}/>
      <MetricCard title="Win" value={r?.result?pct(r.result.win*100,1):"-"} sub="Kazanç oranı" bar={(r?.result?.win||0)*100}/>
      <MetricCard title="PF" value={r?.result?fmt(r.result.pf,2):"-"} sub="Profit factor" bar={Math.min(100,(r?.result?.pf||0)*40)}/>
      <MetricCard title="Kelly" value={r?.result?.kelly?.usable?pct(r.result.kelly.halfKelly*100,2):"-"} sub="Half Kelly advisory" bar={r?.result?.kelly?.halfKelly*1000||0}/>
    </div>
    <div className="card"><h3>Worker JSON</h3><pre className="code">{JSON.stringify(r||{status:"Hazır"},null,2)}</pre></div>
  </>
}
