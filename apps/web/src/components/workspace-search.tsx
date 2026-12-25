"use client";

import {useEffect,useRef,useState} from "react";
import {ArrowRight,Search,X} from "lucide-react";
import {searchRecords,type Screen} from "./operations-screens";

export function WorkspaceSearch({close,navigate}:{close:()=>void;navigate:(view:Screen,query:string)=>void}){
  const [query,setQuery]=useState("");
  const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{input.current?.focus()},[]);
  const term=query.trim().toLowerCase();
  const results=term?searchRecords.filter(record=>record.terms.toLowerCase().includes(term)):[];
  return <div className="modal-wrap" onMouseDown={event=>{if(event.target===event.currentTarget)close()}}>
    <section className="workspace-search-dialog" role="dialog" aria-modal="true" aria-labelledby="workspace-search-title">
      <header><div><h2 id="workspace-search-title">Search workspace</h2><p>Find leads, customers, jobs, invoices and automation runs.</p></div><button onClick={close} aria-label="Close search"><X size={18}/></button></header>
      <label className="workspace-search-input"><Search size={19}/><input ref={input} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by name, service or ID…" aria-label="Search workspace"/>{query&&<button onClick={()=>{setQuery("");input.current?.focus()}} aria-label="Clear search"><X size={15}/></button>}</label>
      <div className="workspace-search-results" aria-live="polite">{!term?<p>Start typing to search the demo workspace.</p>:results.length===0?<p>No matching records. Try a different name or ID.</p>:results.map((record,index)=><button key={`${record.view}-${record.title}-${index}`} onClick={()=>navigate(record.view,record.title)}><span><strong>{record.title}</strong><small>{record.detail}</small></span><em>{record.view}</em><ArrowRight size={15}/></button>)}</div>
      <footer>Demo workspace <span>Esc to close</span></footer>
    </section>
  </div>;
}
