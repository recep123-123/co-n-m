
import { useReducer, useMemo } from "react";
import { DEFAULT_SYMBOLS } from "../data/symbols.js";

const initial = {
  page:"dashboard",
  symbols:DEFAULT_SYMBOLS,
  tf:"1h",
  rows:{},
  raw:{},
  selected:"BTCUSDT",
  status:"ready",
  logs:[],
  attention:{},
  liquidity:null,
  workerResult:null,
  settings:{accountSize:10000,riskPct:1,minQuality:62,entropyMax:75,maxTotalRiskPct:5}
};

export function reducer(s,a){
  switch(a.type){
    case "page": return {...s,page:a.page};
    case "tf": return {...s,tf:a.tf};
    case "selected": return {...s,selected:a.symbol};
    case "status": return {...s,status:a.status};
    case "rows": return {...s,rows:a.rows,raw:a.raw||s.raw,status:a.status||s.status};
    case "log": return {...s,logs:[`${new Date().toLocaleTimeString("tr-TR")} ${a.msg}`,...s.logs].slice(0,180)};
    case "attention": return {...s,attention:a.attention};
    case "liquidity": return {...s,liquidity:a.liquidity};
    case "worker": return {...s,workerResult:a.result};
    case "settings": return {...s,settings:{...s.settings,...a.settings}};
    default: return s;
  }
}
export function useStore(){ return useReducer(reducer, initial); }
