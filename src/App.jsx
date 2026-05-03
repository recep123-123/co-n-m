
import React, { useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import { NAV_GROUPS, TIMEFRAMES } from "./data/symbols.js";
import { useStore } from "./lib/store.js";
import { fetchMarket, fetchLiquidity, fetchAttention } from "./lib/apiClient.js";
import Dashboard from "./pages/Dashboard.jsx";
import Signals from "./pages/Signals.jsx";
import Technical from "./pages/Technical.jsx";
import Backtest from "./pages/Backtest.jsx";
import { Portfolio, OOS } from "./pages/Research.jsx";
import { Attention, Derivatives, Keys } from "./pages/DataPages.jsx";
import System from "./pages/System.jsx";

const nav = [
  ["Genel Bakış",[["dashboard","Ana Panel"],["signals","Sinyaller"],["watch","İzleme Listesi"]]],
  ["Teknik Analiz",[["technical","Teknik Analiz"],["levels","Destek/Direnç"],["regime","Piyasa Rejimi"]]],
  ["Backtest & Araştırma",[["backtest","Worker Backtest"],["oos","OOS Test"],["portfolio","Portföy Risk"]]],
  ["Sosyal & On-chain",[["attention","Market Attention"],["keys","API Anahtarları"]]],
  ["Türev & Likidite",[["derivatives","Türev Paneli"]]],
  ["Sistem",[["system","Sistem Sağlığı"],["architecture","Mimari"]]]
];

function App(){
  const [state, dispatch] = useStore();
  const analysisWorker = useRef(null);
  const backtestWorker = useRef(null);

  useEffect(()=>{
    analysisWorker.current = new Worker(new URL("./workers/analysis.worker.js", import.meta.url), {type:"module"});
    backtestWorker.current = new Worker(new URL("./workers/backtest.worker.js", import.meta.url), {type:"module"});
    analysisWorker.current.onmessage = e => {
      if(e.data.type==="done") dispatch({type:"rows", rows:e.data.rows, status:"live"});
      if(e.data.type==="error") dispatch({type:"log", msg:"Worker analiz hata: "+e.data.error});
    };
    backtestWorker.current.onmessage = e => dispatch({type:"worker", result:e.data});
    return ()=>{analysisWorker.current?.terminate(); backtestWorker.current?.terminate();};
  },[]);

  async function refresh(){
    dispatch({type:"status", status:"loading"});
    const raw = {};
    const results = await Promise.allSettled(state.symbols.map(s=>fetchMarket(s,state.tf)));
    for(const r of results){
      if(r.status==="fulfilled") raw[r.value.symbol]=r.value;
      else dispatch({type:"log", msg:"Market hata: "+r.reason?.message});
    }
    analysisWorker.current?.postMessage({type:"analyze", raw, symbols:state.symbols, settings:state.settings});
  }

  async function loadAttention(){
    try{
      const j = await fetchAttention(state.symbols);
      const map = {};
      for(const c of j.coins || []) map[c.symbol]=c;
      dispatch({type:"attention", attention:map});
    }catch(e){dispatch({type:"log", msg:"Attention hata: "+e.message});}
  }

  async function loadLiquidity(){
    try{
      const j = await fetchLiquidity(state.selected, state.tf);
      dispatch({type:"liquidity", liquidity:j});
    }catch(e){dispatch({type:"liquidity", liquidity:{error:e.message}});}
  }

  function runBacktest(){
    const a = state.rows[state.selected];
    if(!a?.candles?.length) return;
    backtestWorker.current?.postMessage({type:"backtest", symbol:state.selected, candles:a.candles, settings:state.settings});
  }

  useEffect(()=>{ refresh(); },[state.tf]);
  useEffect(()=>{
    const id=setInterval(()=>{ if(!["backtest","oos"].includes(state.page)) refresh(); }, 45000);
    return ()=>clearInterval(id);
  },[state.page,state.tf,state.symbols]);

  const page = {
    dashboard:<Dashboard state={state}/>,
    signals:<Signals state={state}/>,
    watch:<Dashboard state={state}/>,
    technical:<Technical state={state} dispatch={dispatch}/>,
    levels:<Technical state={state} dispatch={dispatch}/>,
    regime:<Technical state={state} dispatch={dispatch}/>,
    backtest:<Backtest state={state} workerRun={runBacktest}/>,
    oos:<OOS state={state}/>,
    portfolio:<Portfolio state={state}/>,
    attention:<Attention state={state} loadAttention={loadAttention}/>,
    keys:<Keys/>,
    derivatives:<Derivatives state={state} loadLiquidity={loadLiquidity}/>,
    system:<System state={state}/>,
    architecture:<System state={state}/>
  }[state.page] || <Dashboard state={state}/>;

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="logo">⌁</div><div><h1>OMNINOMICS</h1><p>Enterprise SaaS v6</p></div></div>
      {nav.map(([title,items])=><div className="navGroup" key={title}>
        <div className="navTitle">{title}</div>
        {items.map(([id,name])=><button key={id} className={`navItem ${state.page===id?"active":""}`} onClick={()=>dispatch({type:"page",page:id})}>{name}</button>)}
      </div>)}
    </aside>
    <main className="main">
      <header className="top">
        <div><h2>OMNINOMICS ENTERPRISE SAAS v6.0.0</h2><p>Component UI · Worker Calculations · Local ML Layer · Non-derivative Decision Core</p></div>
        <div className="controls">
          <span className={`status ${state.status==="loading"?"loading":state.status==="live"?"live":"err"}`}>● {state.status==="loading"?"YÜKLENİYOR":state.status==="live"?"CANLI VERİ":"HAZIR"}</span>
          <select className="select" value={state.tf} onChange={e=>dispatch({type:"tf",tf:e.target.value})}>{TIMEFRAMES.map(tf=><option key={tf}>{tf}</option>)}</select>
          <button className="btn primary" onClick={refresh}>Yenile</button>
        </div>
      </header>
      {page}
    </main>
    <div className="toastHost"></div>
  </div>
}

createRoot(document.getElementById("root")).render(<App/>);
