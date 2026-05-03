
import ChartCanvas from "../components/ChartCanvas.jsx";
import { fmt } from "../lib/utils.js";

export default function Technical({state, dispatch}){
  const a=state.rows[state.selected]||Object.values(state.rows)[0];
  if(!a)return <div className="card"><h3>Teknik Analiz</h3><p className="sub">Veri bekleniyor.</p></div>;
  const t=a.technicals;
  return <>
    <div className="card"><h3>Coin Seçici</h3><select className="select" value={state.selected} onChange={e=>dispatch({type:"selected",symbol:e.target.value})}>{state.symbols.map(s=><option key={s}>{s}</option>)}</select></div>
    <div className="split2">
      <div className="card"><h3>{a.symbol} Grafik</h3><ChartCanvas analysis={a}/></div>
      <div className="card"><h3>Teknik Özet</h3>
        {[
          ["Fiyat","$"+fmt(a.price)],["Sinyal",a.signal],["Faz",a.state],["RSI",fmt(t.rsi.at(-1),1)],["ATR","$"+fmt(t.atr)],["VWAP","$"+fmt(t.vwap.at(-1))],["EMA20","$"+fmt(t.ema20.at(-1))],["EMA50","$"+fmt(t.ema50.at(-1))]
        ].map(([k,v])=><p key={k}><b>{k}:</b> {v}</p>)}
      </div>
    </div>
  </>
}
