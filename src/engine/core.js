
import { technicals, levels } from "./indicators.js";
import { knnResonance, logisticScore } from "./ml.js";
import { clamp, last } from "../lib/utils.js";

function marketState(x){
  if(x.entropy>80 || x.chaos>76) return "CHAOS";
  if(x.rsi>62 && x.dp<48 && x.flow>58 && x.entropy>58) return "DISTRIBUTION";
  if(x.compression>68 && x.vol<56 && Math.abs(x.dp-50)<16) return "COMPRESSION";
  if(x.dp<32 && x.momentum<42 && x.flow>45) return "BREAKDOWN";
  if(Math.abs(x.dp-50)>17 && x.momentum>55 && x.flow>50 && x.entropy<68) return "EXPANSION";
  if(x.entropy>72) return "NO_TRADE_ZONE";
  return "EXPANSION";
}
function decide(o, settings){
  if(o.entropy > settings.entropyMax || ["CHAOS","NO_TRADE_ZONE"].includes(o.state)) return "NO_TRADE";
  if(o.mlLong >= .66 && o.longQ>=70 && o.harmony>=62 && o.entropy<=66 && o.dp>54 && o.state!=="DISTRIBUTION") return "STRONG_LONG";
  if(o.mlShort >= .66 && o.shortQ>=70 && o.harmony>=62 && o.entropy<=66 && o.dp<46) return "STRONG_SHORT";
  if(o.longQ>=settings.minQuality && o.longQ>o.shortQ && o.dp>52 && o.entropy<=70 && o.state!=="DISTRIBUTION") return "LONG";
  if(o.shortQ>=settings.minQuality && o.shortQ>o.longQ && o.dp<48 && o.entropy<=70) return "SHORT";
  if(o.state==="COMPRESSION") return "WAIT";
  return "NO_TRADE";
}
export function tradePlan(side, price, lv, atr, settings){
  atr = atr || price*.015;
  if(side==="NONE") return {entry:price,stop:price,tp1:price,tp2:price,tp3:price,size:0,positionUsd:0,rr:0};
  const riskDist=atr*1.45; let stop,tp1,tp2,tp3;
  if(side==="LONG"){
    stop=price-riskDist; tp1=price+riskDist; tp2=price+riskDist*2; tp3=price+riskDist*3;
    const r=lv.nearestResistance; if(r&&r.price>price){const cap=r.price-Math.max(atr*.3,price*.001); if(cap>price) tp1=Math.min(tp1,cap);}
  }else{
    stop=price+riskDist; tp1=price-riskDist; tp2=price-riskDist*2; tp3=price-riskDist*3;
    const s=lv.nearestSupport; if(s&&s.price<price){const cap=s.price+Math.max(atr*.3,price*.001); if(cap<price) tp1=Math.max(tp1,cap);}
  }
  const riskUsd=(settings.accountSize||10000)*(settings.riskPct||1)/100;
  const size=Math.min(riskUsd/Math.abs(price-stop), ((settings.accountSize||10000)*(settings.maxPositionPct||50)/100)/price);
  return {entry:price,stop,tp1,tp2,tp3,size,positionUsd:size*price,rr:Math.abs(tp2-price)/Math.abs(price-stop)};
}
export function analyze(symbol, candles, settings, btcContext=null, source="UNKNOWN"){
  if(!candles || candles.length<80) return {symbol,source,error:"Yetersiz veri",price:0,signal:"NO_TRADE",quality:0,candles:candles||[]};
  const t=technicals(candles), lv=levels(candles), price=+candles.at(-1).close, rsi=t.rsi.at(-1);
  const atrPct=(t.atr||0)/(price||1), rawSlope=(t.ema20.at(-1)-t.ema20.at(-5))/(t.ema20.at(-5)||1), normSlope=rawSlope/(atrPct||.01);
  const seg=last(t.close,20), eff=(price-seg[0])/(Math.abs(price-seg[0])+seg.slice(1).reduce((s,x,i)=>s+Math.abs(x-seg[i]),0)||1);
  const dp=clamp(50+eff*30+normSlope*12+(price>t.vwap.at(-1)?5:-5)+(t.ema20.at(-1)>t.ema50.at(-1)?5:-5));
  const vol=clamp(atrPct*1800), entropy=clamp(vol*.55+Math.abs(50-rsi)*.25+(t.volRatio>2?18:0));
  const momentum=clamp(50+(rsi-50)*.7+normSlope*12+(t.macd.hist.at(-1)>0?7:-7));
  const flow=clamp(50+(t.volRatio-1)*18+(price>t.vwap.at(-1)?8:-8));
  const compression=clamp(100-vol*1.2-Math.abs(dp-50)), chaos=clamp(entropy*.72+vol*.3);
  const state=marketState({entropy,chaos,rsi,dp,flow,momentum,compression,vol});
  const res=knnResonance(candles);
  let longQ=clamp(dp*.35+momentum*.25+flow*.15+(100-entropy)*.15+res.bias*.10);
  let shortQ=clamp((100-dp)*.35+(100-momentum)*.20+flow*.15+(100-entropy)*.15+(100-res.bias)*.15);
  const mlLong=logisticScore({dp,momentum,flow,entropy,resBias:res.bias});
  const mlShort=logisticScore({dp:100-dp,momentum:100-momentum,flow,entropy,resBias:100-res.bias});
  let harmony=clamp(100-Math.abs(longQ-shortQ)*.55-Math.abs(entropy-45)*.22);
  let quality=Math.max(longQ,shortQ)*.78 + Math.max(mlLong,mlShort)*100*.22;
  if(symbol!=="BTCUSDT" && btcContext?.isChaotic){longQ=Math.max(0,longQ-18);shortQ=Math.max(0,shortQ-8);quality=Math.max(0,quality-15)}
  const signal=decide({longQ,shortQ,harmony,entropy,dp,flow,state,mlLong,mlShort}, settings);
  const side=signal.includes("SHORT")?"SHORT":signal.includes("LONG")?"LONG":"NONE";
  const plan=tradePlan(side,price,lv,t.atr,settings);
  return {symbol,source,candles,price,signal,side,quality,longQ,shortQ,state,field:{dp,entropy,harmony,momentum,flow,compression,chaos,mlLong,mlShort},technicals:t,levels:lv,plan,resonance:res,error:null};
}
export function btcContext(rows){
  const b=rows.BTCUSDT;
  return {dp:b?.field?.dp||50,entropy:b?.field?.entropy||50,state:b?.state||"UNKNOWN",isChaotic:!!(b&&(b.state==="CHAOS"||b.state==="BREAKDOWN"||b.field?.entropy>75))};
}
