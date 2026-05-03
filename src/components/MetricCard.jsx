
import { fmt } from "../lib/utils.js";
export default function MetricCard({title,value,sub,bar=60,className=""}){
  return <div className="card metric">
    <h3>{title}</h3>
    <div className={`value ${className}`}>{value}</div>
    <small>{sub}</small>
    <div className="bar"><i style={{width:`${Math.max(0,Math.min(100,bar))}%`}} /></div>
  </div>
}
