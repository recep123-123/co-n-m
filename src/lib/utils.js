
export function fmt(v,d=2){v=Number(v);if(!Number.isFinite(v))return"-";if(Math.abs(v)>=1e9)return(v/1e9).toFixed(2)+"B";if(Math.abs(v)>=1e6)return(v/1e6).toFixed(2)+"M";if(Math.abs(v)>=1e3)return v.toLocaleString("en-US",{maximumFractionDigits:d});if(Math.abs(v)>0&&Math.abs(v)<.001)return v.toExponential(2);return v.toLocaleString("en-US",{maximumFractionDigits:d})}
export function pct(v,d=2){return(Number.isFinite(+v)?(+v).toFixed(d):"-")+"%"}
export function clamp(v,a=0,b=100){return Math.max(a,Math.min(b,+v||0))}
export function avg(a){a=(a||[]).filter(x=>Number.isFinite(+x));return a.length?a.reduce((s,x)=>s+(+x),0)/a.length:0}
export function last(a,n){return(a||[]).slice(Math.max(0,(a||[]).length-n))}
export function signalClass(sig){const s=String(sig||"");return s.includes("LONG")?"good":s.includes("SHORT")?"bad":s.includes("WAIT")?"warn":"cyan"}
export function makeId(){return Math.random().toString(36).slice(2,10)}
