"use client";

import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import {Check,ChevronRight,Plus,X} from "lucide-react";
import type {Screen} from "./operations-screens";

export type Kind="job"|"lead"|"customer"|"invoice"|"automation";
export type DemoRecord={id:string;name:string;detail:string;extra:string;status:string};
type Dialog={type:"create";kind:Kind}|{type:"detail";title:string;fields:[string,string][]}|{type:"ai"|"notifications"|"workspace"|"profile"|"inbox"|"reports"};
type Actions={records:Record<Kind,DemoRecord[]>;open:(dialog:Dialog)=>void;close:()=>void;create:(kind:Kind,name:string,detail:string,extra:string)=>void;navigate:(view:Screen)=>void};
const Context=createContext<Actions|null>(null);
export function useDemoActions(){const context=useContext(Context);if(!context)throw Error("Missing demo provider");return context}
const labels:Record<Kind,string>={job:"job",lead:"lead",customer:"customer",invoice:"invoice",automation:"automation"};

export function DemoActionsProvider({children,navigate}:{children:ReactNode;navigate:(view:Screen)=>void}){
  const [records,setRecords]=useState<Record<Kind,DemoRecord[]>>({job:[],lead:[],customer:[],invoice:[],automation:[]});
  const [dialog,setDialog]=useState<Dialog|null>(null);
  const [message,setMessage]=useState("");
  const previousFocus=useRef<HTMLElement|null>(null);
  const panel=useRef<HTMLDivElement>(null);
  const close=()=>setDialog(null);
  const open=(next:Dialog)=>{previousFocus.current=document.activeElement as HTMLElement;setDialog(next)};
  useEffect(()=>{
    if(!dialog)return;
    const root=panel.current;
    const focusable=()=>Array.from(root?.querySelectorAll<HTMLElement>("button:not([disabled]),input,select,textarea,[tabindex='0']")??[]);
    (root?.querySelector<HTMLElement>("input,textarea")??focusable()[0])?.focus();
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.stopImmediatePropagation();setDialog(null)}
      if(event.key==="Tab"){const items=focusable();if(!items.length)return;const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
    };
    document.addEventListener("keydown",onKey,true);
    return()=>{document.removeEventListener("keydown",onKey,true);previousFocus.current?.focus()};
  },[dialog]);
  useEffect(()=>{if(!message)return;const timer=window.setTimeout(()=>setMessage(""),3000);return()=>window.clearTimeout(timer)},[message]);
  function create(kind:Kind,name:string,detail:string,extra:string){
    setRecords(old=>({...old,[kind]:[{id:`${kind.toUpperCase()}-DEMO-${old[kind].length+1}`,name,detail,extra,status:kind==="automation"?"Active":kind==="invoice"?"Draft":kind==="job"?"Scheduled":"New"},...old[kind]]}));
    setDialog(null);setMessage(`Demo ${kind} created`);
    const destination:Record<Kind,Screen>={job:"Jobs",lead:"Leads",customer:"Customers",invoice:"Payments",automation:"Automations"};
    navigate(destination[kind]);
  }
  const go=(view:Screen)=>{setDialog(null);navigate(view)};
  return <Context.Provider value={{records,open,close,create,navigate:go}}>{children}
    {dialog&&<div className="modal-wrap" onMouseDown={event=>{if(event.target===event.currentTarget)close()}}>
      <div className="demo-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-dialog-title" ref={panel}>
        <button className="demo-close" onClick={close} aria-label="Close dialog"><X size={18}/></button>
        {dialog.type==="create"?<CreateForm kind={dialog.kind} onCreate={create} close={close}/>:
         dialog.type==="detail"?<><p className="demo-kicker">RECORD DETAILS</p><h2 id="demo-dialog-title">{dialog.title}</h2><dl className="demo-fields">{dialog.fields.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl><button className="primary" onClick={close}>Done</button></>:
         <UtilityDialog type={dialog.type} go={go} close={close}/>}
      </div>
    </div>}
    {message&&<div className="toast" role="status"><Check size={16}/>{message}</div>}
  </Context.Provider>;
}

function CreateForm({kind,onCreate,close}:{kind:Kind;onCreate:Actions["create"];close:()=>void}){
  const [name,setName]=useState("");const [detail,setDetail]=useState("");const [extra,setExtra]=useState("");
  const fields:Record<Kind,[string,string,string]>={job:["Customer name","Service","Technician"],lead:["Lead name","Service request","Source"],customer:["Customer name","Property address","Email"],invoice:["Customer name","Job reference","Amount"],automation:["Workflow name","Trigger","Action"]};
  const [a,b,c]=fields[kind];
  return <form onSubmit={event=>{event.preventDefault();if(name.trim()&&detail.trim())onCreate(kind,name.trim(),detail.trim(),extra.trim())}}>
    <p className="demo-kicker">DEMO WORKSPACE</p><h2 id="demo-dialog-title">Create {labels[kind]}</h2><p className="demo-description">Add a record to this demo session.</p>
    <div className="demo-form"><label>{a}<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>{b}<input required value={detail} onChange={e=>setDetail(e.target.value)}/></label><label>{c}<input value={extra} onChange={e=>setExtra(e.target.value)}/></label></div>
    <div className="demo-actions"><button type="button" className="ghost" onClick={close}>Cancel</button><button className="primary" type="submit"><Plus size={16}/> Create {kind}</button></div>
  </form>;
}

function UtilityDialog({type,go,close}:{type:Exclude<Dialog["type"],"create"|"detail">;go:(view:Screen)=>void;close:()=>void}){
  const [prompt,setPrompt]=useState("");const [answer,setAnswer]=useState("");
  const titles={ai:"Ask HomeServe",notifications:"Notifications",workspace:"Workspace",profile:"Your profile",inbox:"Team inbox",reports:"Reports"};
  const suggestions=["Draft Lena’s follow-up","Show at-risk jobs","Summarize revenue"];
  const respond=(text:string)=>{const q=text.toLowerCase();setAnswer(q.includes("lena")?"Hi Lena, we received your cooling request. Could you share a convenient time for our HVAC team to visit?":q.includes("revenue")?"The demo dashboard shows $84,260 collected this month, up 18.4% versus last month.":q.includes("risk")||q.includes("job")?"Review unassigned jobs in Dispatch and the Jobs screen.":"I can help with the demo’s lead follow-up, job status, or revenue summary.");setPrompt(text)};
  return <><p className="demo-kicker">APEX HOME CO. · DEMO</p><h2 id="demo-dialog-title">{titles[type]}</h2>
    {type==="ai"?<><p className="demo-description">Explore prepared responses from the demo workspace.</p><div className="demo-suggestions">{suggestions.map(s=><button className="ghost" key={s} onClick={()=>respond(s)}>{s}</button>)}</div>{answer&&<div className="demo-answer" role="status"><strong>{prompt}</strong><p>{answer}</p></div>}<form className="demo-form" onSubmit={e=>{e.preventDefault();if(prompt.trim())respond(prompt)}}><label>Ask a question<input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ask about jobs or revenue…"/></label><button className="primary" type="submit">Get response</button></form></>:
    type==="workspace"||type==="profile"?<><p className="demo-description">{type==="workspace"?"Apex Home Co. · Chicago operations":"Emmanuel · Owner / Admin"}</p><p className="demo-description">This portfolio demo has one workspace and profile.</p><button className="ghost" onClick={close}>Close</button></>:
    type==="reports"?<><p className="demo-description">Revenue: $84,260 this month · 94.2% collection rate.</p><button className="primary" onClick={()=>go("Payments")}>View invoices <ChevronRight size={16}/></button></>:
    <><p className="demo-description">{type==="inbox"?"Recent team updates":"Recent workspace activity"}</p><div className="demo-fields">{[["Lead received","Lena Moore · missed call"],["Job update","Maya Thompson · AC repair"],["Payment received","INV-1048 · $1,480"]].map(([a,b])=><div key={a}><strong>{a}</strong><p>{b}</p></div>)}</div><button className="primary" onClick={()=>go(type==="inbox"?"Leads":"Jobs")}>View {type==="inbox"?"leads":"jobs"} <ChevronRight size={16}/></button></>}
  </>;
}
