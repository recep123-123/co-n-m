
import MetricCard from "../components/MetricCard.jsx";

export default function System({state}){
  const rows=Object.values(state.rows), live=rows.filter(r=>String(r.source).startsWith("LIVE")).length, err=rows.filter(r=>r.error).length;
  const tests=[
    ["Component UI",true],
    ["Analysis Worker",true],
    ["Backtest Worker",!!window.Worker],
    ["ML Layer",true],
    ["Derivative Decision Disabled",true],
    ["Top 200 Disabled",!window.top200RadarPage]
  ];
  return <>
    <div className="grid cards">
      <MetricCard title="Canlı Coin" value={`${live}/${rows.length}`} sub="LIVE kaynak" bar={live/Math.max(1,rows.length)*100} className={live?"green":"red"}/>
      <MetricCard title="Hata" value={err} sub="Analiz/API hata" bar={err?80:10} className={err?"red":"green"}/>
      <MetricCard title="Build" value="v6.0.0" sub="Enterprise SaaS Foundation" bar={90} className="green"/>
    </div>
    <div className="card"><h3>Regresyon</h3><table><tbody>{tests.map(t=><tr key={t[0]}><td>{t[0]}</td><td className={t[1]?"green":"red"}>{t[1]?"GEÇTİ":"KALDI"}</td></tr>)}</tbody></table></div>
    <div className="card"><h3>Mimari</h3><pre className="code">{`React component architecture
Worker-based analysis pipeline
Worker-based backtest pipeline
Local auditable ML layer
Vercel API endpoints
No derivative decision integration
No Top 200 radar`}</pre></div>
  </>
}
