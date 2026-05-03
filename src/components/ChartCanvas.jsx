
import { useEffect, useRef } from "react";
import { fmt } from "../lib/utils.js";

export default function ChartCanvas({analysis}){
  const ref=useRef(null);
  useEffect(()=>{ draw(ref.current, analysis); },[analysis]);
  return <canvas ref={ref} className="chart" />;
}
function draw(canvas,a){
  if(!canvas||!a?.candles?.length)return;
  const ctx=canvas.getContext("2d"),d=Math.min(devicePixelRatio||1,2),r=canvas.getBoundingClientRect();
  canvas.width=Math.floor(r.width*d);canvas.height=Math.floor(r.height*d);ctx.setTransform(d,0,0,d,0,0);
  const w=r.width,h=r.height,pL=46,pR=58,pT=24,pB=35;ctx.clearRect(0,0,w,h);ctx.fillStyle="#050a12";ctx.fillRect(0,0,w,h);
  const c=a.candles.slice(-130),extras=[a.plan?.stop,a.plan?.tp1,a.plan?.tp2,a.levels?.nearestSupport?.price,a.levels?.nearestResistance?.price].filter(Number.isFinite);
  let hi=Math.max(...c.map(x=>+x.high),...extras),lo=Math.min(...c.map(x=>+x.low),...extras),range=hi-lo||1;hi+=range*.05;lo-=range*.05;
  const x=i=>pL+i*(w-pL-pR)/Math.max(1,c.length-1),y=v=>h-pB-(v-lo)/(hi-lo||1)*(h-pT-pB);
  ctx.strokeStyle="#1d2b42";ctx.font="10px ui-monospace,Consolas,monospace";
  for(let i=0;i<6;i++){const yy=pT+i*(h-pT-pB)/5,val=hi-(hi-lo)*i/5;ctx.beginPath();ctx.moveTo(pL,yy);ctx.lineTo(w-pR,yy);ctx.stroke();ctx.fillStyle="#7890ad";ctx.textAlign="right";ctx.fillText("$"+fmt(val),w-8,yy+3)}
  const cw=Math.max(3,Math.min(9,(w-pL-pR)/c.length*.62));
  c.forEach((p,i)=>{const xx=x(i),up=+p.close>=+p.open,col=up?"#16f08b":"#ff4d67";ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(xx,y(p.low));ctx.lineTo(xx,y(p.high));ctx.stroke();const top=y(Math.max(p.open,p.close)),bot=y(Math.min(p.open,p.close));ctx.fillStyle=col;ctx.fillRect(xx-cw/2,top,cw,Math.max(2,bot-top))});
}
