
import { avg, clamp } from "../lib/utils.js";

// Lightweight local ML layer: kNN-style pattern confidence + logistic scoring.
// This is not external black-box ML; it is deterministic, auditable, and runs in Worker.
export function knnResonance(candles, minMatches=10){
  if(!candles || candles.length < 90) return {bias:50, confidence:0, n:0, text:"Yetersiz veri"};
  const closes = candles.map(x=>+x.close), rets=[];
  for(let i=1;i<closes.length;i++) rets.push((closes[i]-closes[i-1])/(closes[i-1]||1));
  const n=20,target=rets.slice(-n),matches=[];
  const dist=(a,b)=>Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])*(x-b[i]),0));
  for(let i=0;i<rets.length-n-5;i++){
    const pat=rets.slice(i,i+n), d=dist(target,pat);
    matches.push({d,fwd:rets.slice(i+n,i+n+5).reduce((s,x)=>s+x,0)});
  }
  const top=matches.sort((a,b)=>a.d-b.d).slice(0,24).filter(x=>x.d<0.09);
  if(top.length<minMatches) return {bias:50,confidence:0,n:top.length,text:`k-NN örnek düşük (${top.length}/${minMatches})`};
  const m=avg(top.map(x=>x.fwd)), sd=Math.sqrt(avg(top.map(x=>(x.fwd-m)**2)))||1;
  const confidence=clamp(Math.abs(m)/(sd/Math.sqrt(top.length)||1),0,1);
  return {bias:clamp(50+m*900*confidence),confidence,n:top.length,text:`k-NN ${top.length} örnek`};
}

export function logisticScore(features){
  // Auditable fixed coefficients. Future SaaS can replace with versioned model registry.
  const z =
    -1.15 +
    0.028*(features.dp-50) +
    0.022*(features.momentum-50) +
    0.018*(features.flow-50) -
    0.026*(features.entropy-50) +
    0.015*(features.resBias-50);
  return 1/(1+Math.exp(-z));
}

export function kellyAdvisory(trades){
  trades = Array.isArray(trades) ? trades : [];
  if(trades.length < 20) return {usable:false, kelly:0, halfKelly:0, note:"20 işlemden az; Kelly pasif."};
  const rs = trades.map(t => Number.isFinite(+t.r) ? +t.r : (t.pnl>0?1:-1));
  const wins=rs.filter(x=>x>0), losses=rs.filter(x=>x<=0);
  if(!wins.length || !losses.length) return {usable:false, kelly:0, halfKelly:0, note:"Tek taraflı dağılım güvenilmez."};
  const p=wins.length/rs.length, avgWin=avg(wins), avgLoss=Math.abs(avg(losses))||1, b=avgWin/avgLoss;
  let k=b?((p*b-(1-p))/b):0; k=Math.max(0,Math.min(.06,k));
  return {usable:true,p,avgWin,avgLoss,kelly:k,halfKelly:k/2,note:"Danışman; otomatik agresif sizing yok."};
}
