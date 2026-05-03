
import { analyze } from "../engine/core.js";
import { kellyAdvisory } from "../engine/ml.js";

function runBacktest(candles, settings){
  let cash=settings.accountSize||10000,pos=null,trades=[],eq=[cash];
  const fee=(px,side,entry)=> side==="LONG" ? (entry?px*1.0007:px*.9993) : (entry?px*.9993:px*1.0007);
  for(let i=90;i<candles.length;i++){
    const bar=candles[i];
    if(pos){
      if(pos.side==="LONG"&&(bar.low<=pos.stop||bar.high>=pos.tp)){const ex=bar.low<=pos.stop?pos.stop:pos.tp,exit=fee(ex,"LONG",false),pnl=(exit-pos.entry)*pos.size,r=pnl/((pos.initialRisk||1)*pos.size);cash+=pnl;trades.push({...pos,exit,pnl,r,status:bar.low<=pos.stop?"STOP":"TP"});pos=null;}
      if(pos&&pos.side==="SHORT"&&(bar.high>=pos.stop||bar.low<=pos.tp)){const ex=bar.high>=pos.stop?pos.stop:pos.tp,exit=fee(ex,"SHORT",false),pnl=(pos.entry-exit)*pos.size,r=pnl/((pos.initialRisk||1)*pos.size);cash+=pnl;trades.push({...pos,exit,pnl,r,status:bar.high>=pos.stop?"STOP":"TP"});pos=null;}
    }
    if(!pos){
      const a=analyze("BT", candles.slice(0,i), settings, null, "BT");
      if(a.side==="LONG"||a.side==="SHORT"){
        const entry=fee(bar.open,a.side,true), risk=Math.abs(entry-a.plan.stop);
        if(risk>0 && a.quality>=settings.minQuality){
          const size=Math.min((settings.accountSize*(settings.riskPct||1)/100)/risk,settings.accountSize*.5/entry);
          pos={side:a.side,entry,stop:a.plan.stop,tp:a.plan.tp2,size,initialRisk:risk,signal:a.signal,quality:a.quality,time:bar.time};
        }
      }
    }
    eq.push(cash);
  }
  const wins=trades.filter(t=>t.pnl>0),loss=trades.filter(t=>t.pnl<=0),pnl=trades.reduce((s,x)=>s+x.pnl,0),gw=wins.reduce((s,x)=>s+x.pnl,0),gl=Math.abs(loss.reduce((s,x)=>s+x.pnl,0));
  let peak=eq[0]||1,dd=0; for(const x of eq){peak=Math.max(peak,x);dd=Math.max(dd,(peak-x)/(peak||1));}
  return {pnl,ret:pnl/(settings.accountSize||10000)*100,win:trades.length?wins.length/trades.length:0,pf:gw/(gl||1),dd,trades,eq,kelly:kellyAdvisory(trades)};
}
self.onmessage = (event) => {
  const { type, candles, settings, symbol } = event.data || {};
  if(type !== "backtest") return;
  try{ self.postMessage({type:"done", symbol, result:runBacktest(candles||[], settings||{})}); }
  catch(e){ self.postMessage({type:"error", error:String(e.message||e)}); }
};
