"use client";

import {useMemo,useState} from "react";
import {AlertCircle,CalendarClock,CheckCircle2,ChevronLeft,ChevronRight,Filter,Mail,MapPin,Phone,RefreshCw,Search,SlidersHorizontal,Sparkles,Workflow,X} from "lucide-react";

import {useDemoActions,type Kind} from "./demo-actions";

export type Screen="Dispatch"|"Leads"|"Customers"|"Jobs"|"Payments"|"Automations";
type Props={view:Screen;setModal:(m:"job"|"ai")=>void;notify:(message:string)=>void;recoveryActive:boolean;setRecoveryActive:(active:boolean)=>void;initialQuery?:string};

const leads=[
  {name:"Lena Moore",request:"No cooling upstairs",source:"Missed call",score:96,status:"New",age:"2 min ago",initials:"LM"},
  {name:"Rafael Bell",request:"Kitchen sink backing up",source:"Website",score:88,status:"Qualified",age:"8 min ago",initials:"RB"},
  {name:"Keisha Stone",request:"EV charger installation",source:"Google",score:82,status:"Contacted",age:"14 min ago",initials:"KS"},
  {name:"Derek Price",request:"Water heater leaking",source:"Missed call",score:77,status:"New",age:"26 min ago",initials:"DP"},
  {name:"Sofia Ward",request:"Furnace tune-up",source:"Referral",score:69,status:"Qualified",age:"1 hr ago",initials:"SW"}
];
const customers=[
  {name:"Maya Thompson",address:"Lakeview, Chicago",phone:"(312) 555-0104",email:"maya.t@example.com",service:"AC repair · Oct 6",jobs:4,value:"$2,840"},
  {name:"Nolan Pierce",address:"Riverside, Chicago",phone:"(312) 555-0197",email:"nolan.p@example.com",service:"Drain cleaning · Oct 6",jobs:2,value:"$1,160"},
  {name:"Ava Martinez",address:"Oak Park, Chicago",phone:"(773) 555-0138",email:"ava.m@example.com",service:"Panel upgrade · Oct 3",jobs:6,value:"$8,420"},
  {name:"Ethan Brooks",address:"West Loop, Chicago",phone:"(312) 555-0152",email:"ethan.b@example.com",service:"Water heater · Oct 1",jobs:3,value:"$3,290"},
  {name:"Lena Carter",address:"Logan Square, Chicago",phone:"(773) 555-0186",email:"lena.c@example.com",service:"Furnace check · Sep 28",jobs:5,value:"$4,810"}
];
const jobs=[
  {id:"JOB-2084",service:"AC repair",customer:"Maya Thompson",window:"8:00 – 10:00 AM",technician:"Jordan Lee",area:"Lakeview",status:"In progress"},
  {id:"JOB-2083",service:"Drain cleaning",customer:"Nolan Pierce",window:"9:30 – 11:00 AM",technician:"Marcus Grant",area:"Riverside",status:"Scheduled"},
  {id:"JOB-2082",service:"Panel upgrade",customer:"Ava Martinez",window:"11:00 AM – 2:00 PM",technician:"Theo Brooks",area:"Oak Park",status:"Scheduled"},
  {id:"JOB-2081",service:"Water heater",customer:"Ethan Brooks",window:"1:30 – 3:30 PM",technician:"Jordan Lee",area:"West Loop",status:"Scheduled"},
  {id:"JOB-2080",service:"Furnace tune-up",customer:"Sofia Ward",window:"3:00 – 4:00 PM",technician:"Unassigned",area:"Logan Square",status:"Needs assignment"}
];
const invoices=[
  {id:"INV-1048",customer:"Maya Thompson",job:"JOB-2084 · AC repair",issued:"Oct 6",due:"Oct 13",amount:"$1,480.00",status:"Paid"},
  {id:"INV-1047",customer:"Nolan Pierce",job:"JOB-2083 · Plumbing",issued:"Oct 5",due:"Oct 12",amount:"$385.00",status:"Sent"},
  {id:"INV-1046",customer:"Ava Martinez",job:"JOB-2078 · Electrical",issued:"Oct 2",due:"Oct 9",amount:"$2,640.00",status:"Overdue"},
  {id:"INV-1045",customer:"Ethan Brooks",job:"JOB-2072 · HVAC",issued:"Oct 1",due:"Oct 8",amount:"$920.00",status:"Overdue"},
  {id:"INV-1044",customer:"Lena Carter",job:"JOB-2069 · Furnace",issued:"Sep 30",due:"Oct 7",amount:"$540.00",status:"Draft"}
];
const runs=[
  {workflow:"Missed-call recovery",trigger:"Inbound call missed",customer:"Lena Moore",started:"2 min ago",duration:"4.2 sec",attempts:1,status:"Succeeded"},
  {workflow:"Appointment reminders",trigger:"24h before visit",customer:"Maya Thompson",started:"18 min ago",duration:"2.8 sec",attempts:1,status:"Succeeded"},
  {workflow:"Missed-call recovery",trigger:"Inbound call missed",customer:"Derek Price",started:"26 min ago",duration:"—",attempts:3,status:"Failed"},
  {workflow:"Payment follow-up",trigger:"Invoice overdue",customer:"Ava Martinez",started:"41 min ago",duration:"Retry in 2m",attempts:2,status:"Retrying"},
  {workflow:"Review request",trigger:"Job completed",customer:"Nolan Pierce",started:"1 hr ago",duration:"3.1 sec",attempts:1,status:"Succeeded"}
];
const technicians=[
  {name:"Jordan Lee",initials:"JL",route:"North route · 3 jobs",jobs:[{time:"8:00 AM",service:"AC repair",customer:"Maya Thompson",area:"Lakeview"},{time:"1:30 PM",service:"Water heater",customer:"Ethan Brooks",area:"West Loop"}]},
  {name:"Marcus Grant",initials:"MG",route:"West route · 2 jobs",jobs:[{time:"9:30 AM",service:"Drain cleaning",customer:"Nolan Pierce",area:"Riverside"}]},
  {name:"Theo Brooks",initials:"TB",route:"Central route · 1 job",jobs:[{time:"11:00 AM",service:"Panel upgrade",customer:"Ava Martinez",area:"Oak Park"}]}
];

export const searchRecords:{title:string;detail:string;view:Screen;terms:string}[]=[
  ...leads.map(x=>({title:x.name,detail:`${x.request} · ${x.source}`,view:"Leads" as const,terms:Object.values(x).join(" ")})),
  ...customers.map(x=>({title:x.name,detail:x.address,view:"Customers" as const,terms:Object.values(x).join(" ")})),
  ...jobs.map(x=>({title:x.id,detail:`${x.service} · ${x.customer}`,view:"Jobs" as const,terms:Object.values(x).join(" ")})),
  ...invoices.map(x=>({title:x.id,detail:`${x.customer} · ${x.amount}`,view:"Payments" as const,terms:Object.values(x).join(" ")})),
  ...runs.map(x=>({title:x.workflow,detail:`${x.customer} · ${x.status}`,view:"Automations" as const,terms:Object.values(x).join(" ")}))
];

export function OperationsScreen({view,setModal,notify,recoveryActive,setRecoveryActive,initialQuery=""}:Props){
  const actions=useDemoActions();
  const [query,setQuery]=useState(initialQuery);
  const [status,setStatus]=useState("All");
  const [range,setRange]=useState<"Day"|"Week">("Day");
  const q=query.trim().toLowerCase();
  const leadRows=useMemo(()=>leads.filter(x=>(status==="All"||x.status===status)&&(!q||[x.name,x.request,x.source,x.status].join(" ").toLowerCase().includes(q))),[q,status]);
  const customerRows=useMemo(()=>customers.filter(x=>!q||Object.values(x).join(" ").toLowerCase().includes(q)),[q]);
  const jobRows=useMemo(()=>jobs.filter(x=>(status==="All"||x.status===status)&&(!q||Object.values(x).join(" ").toLowerCase().includes(q))),[q,status]);
  const runRows=useMemo(()=>runs.filter(x=>(status==="All"||x.status===status)&&(!q||Object.values(x).join(" ").toLowerCase().includes(q))),[q,status]);
  const kinds:Record<Screen,Kind>={Dispatch:"job",Leads:"lead",Customers:"customer",Jobs:"job",Payments:"invoice",Automations:"automation"};
  const action=()=>actions.open({type:"create",kind:kinds[view]});
  const created=actions.records[kinds[view]];
  const detail=(title:string,fields:[string,string][])=>actions.open({type:"detail",title,fields});
  const [day,setDay]=useState(0);
  const [techFilter,setTechFilter]=useState("All technicians");
  const [filterOpen,setFilterOpen]=useState(false);
  const [customerSort,setCustomerSort]=useState("Default");
  const date=new Date(2026,9,6+day,12);
  const dateLabel=date.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  const exportInvoices=()=>{
    const csv=[["Invoice","Customer","Job","Issued","Due","Amount","Status"],...invoices.map(x=>[x.id,x.customer,x.job,x.issued,x.due,x.amount,x.status])].map(row=>row.map(value=>'"'+value.replace(/"/g,'""')+'"').join(",")).join("\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="homeserve-invoices.csv";link.click();URL.revokeObjectURL(url);
  };
  const search=(placeholder:string)=><label className="screen-search"><Search size={15}/><input aria-label={placeholder} placeholder={placeholder} value={query} onChange={event=>setQuery(event.target.value)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery("")}><X size={14}/></button>}</label>;
  const filters=(options:string[])=><div className="screen-filters">{options.map(option=><button type="button" key={option} className={status===option?"selected":""} onClick={()=>setStatus(option)}>{option}</button>)}</div>;
  const title:Record<Screen,string>={Dispatch:"Today’s technician schedule and job assignments.",Leads:"Triage new requests and follow up before a lead goes cold.",Customers:"Search customer records and see their recent service history.",Jobs:"Track scheduled work through dispatch and completion.",Payments:"Keep estimates and invoices moving toward payment.",Automations:"Monitor workflow executions and investigate retries."};
  const cta:Record<Screen,string>={Dispatch:"Schedule job",Leads:"Add lead",Customers:"Add customer",Jobs:"Create job",Payments:"New invoice",Automations:"New automation"};

  return <>
    <section className="page-heading"><div><div className="eyebrow">APEX HOME CO. <span>•</span> OPERATIONS</div><h1>{view}</h1><p>{title[view]}</p></div><button className="primary" onClick={action}><span aria-hidden="true">＋</span>{cta[view]}</button></section>
    {created.length>0&&<section className="panel screen-panel created-records"><div className="panel-head"><div><h3>Created in this session</h3><p>Local demo records</p></div></div>{created.map(row=><button key={row.id} className="created-row" onClick={()=>detail(row.name,[["Reference",row.id],["Details",row.detail],["Additional information",row.extra||"—"],["Status",row.status]])}><span><strong>{row.name}</strong><small>{row.id} · {row.detail}</small></span><Pill state={row.status}/><ChevronRight size={16}/></button>)}</section>}
    {view==="Dispatch"&&<>
      <div className="screen-toolbar"><div className="date-switch"><button aria-label="Previous day" onClick={()=>setDay(d=>d-1)}><ChevronLeft size={16}/></button><strong>{dateLabel}</strong><button aria-label="Next day" onClick={()=>setDay(d=>d+1)}><ChevronRight size={16}/></button><button className="today-button" onClick={()=>setDay(0)}>Today</button></div><div className="screen-filters"><button className={range==="Day"?"selected":""} onClick={()=>setRange("Day")}>Day</button><button className={range==="Week"?"selected":""} onClick={()=>setRange("Week")}>Week</button><button aria-expanded={filterOpen} onClick={()=>setFilterOpen(!filterOpen)}><Filter size={14}/> Filter</button></div></div>
      {filterOpen&&<label className="demo-filter">Technician <select value={techFilter} onChange={e=>setTechFilter(e.target.value)}>{["All technicians",...technicians.map(t=>t.name)].map(t=><option key={t}>{t}</option>)}</select></label>}<div className="screen-summary"><Summary label="Scheduled" value="14 jobs"/><Summary label="Technicians on route" value="5 of 6"/><Summary label="Needs assignment" value="2 jobs" alert/></div>
      <section className="panel screen-panel"><div className="panel-head"><div><h3>{range==="Day"?"Technician schedule":"Week at a glance"}</h3><p>Arrival windows and assigned field teams</p></div><span className="live-pill"><i/> Live board</span></div>{range==="Week"?<div className="week-board">{Array.from({length:7},(_,i)=>i-1).map(offset=>{const d=new Date(2026,9,6+day+offset,12);return <button key={offset} onClick={()=>{setDay(day+offset);setRange("Day")}}><strong>{d.toLocaleDateString("en-US",{weekday:"short"})}</strong><span>{d.getDate()}</span><small>{day+offset===0?"4 bookings":"No demo bookings"}</small></button>})}</div>:<div className="dispatch-board"><div className="dispatch-time-column"><span>TECHNICIAN</span>{["8 AM","10 AM","12 PM","2 PM","4 PM"].map(time=><span key={time}>{time}</span>)}</div>{technicians.filter(t=>techFilter==="All technicians"||t.name===techFilter).map(tech=><div className="dispatch-lane" key={tech.name}><div className="tech-heading"><b>{tech.initials}</b><span><strong>{tech.name}</strong><small>{tech.route}</small></span></div>{(day===0?tech.jobs:[]).map((job,index)=><button type="button" key={job.time} className={`dispatch-card tone-${index}`} onClick={()=>detail(job.service,[["Customer",job.customer],["Technician",tech.name],["Arrival",job.time],["Area",job.area]])}><strong>{job.time} · {job.service}</strong><span>{job.customer}</span><small><MapPin size={12}/>{job.area}</small></button>)}{day!==0&&<small className="table-subtext">No bookings on this date</small>}</div>)}</div>}<div className="unassigned-banner"><AlertCircle size={17}/><span><strong>2 jobs need an assignment</strong><small>One emergency HVAC call · one plumbing follow-up</small></span><button onClick={()=>actions.navigate("Jobs")}>Review jobs <ChevronRight size={14}/></button></div></section>
    </>}
    {view==="Leads"&&<><div className="screen-summary"><Summary label="New today" value="12"/><Summary label="High intent" value="4"/><Summary label="Awaiting reply" value="2" alert/><Summary label="Booked this week" value="18"/></div><section className="panel screen-panel"><div className="table-toolbar">{search("Search leads by name or request…")}{filters(["All","New","Qualified","Contacted"])}</div><GridTable headers={["LEAD","REQUEST","SOURCE","AI SCORE","STATUS","RECEIVED"]} empty={leadRows.length===0}><tbody>{leadRows.map(row=><tr key={row.name}><td><button className="record-link" onClick={()=>detail(row.name,[["Request",row.request],["Source",row.source],["Score",String(row.score)],["Status",row.status]])}><Person name={row.name} detail={row.initials}/></button></td><td>{row.request}</td><td>{row.source}</td><td><span className="score"><Sparkles size={12}/>{row.score}</span></td><td><Pill state={row.status}/></td><td>{row.age}</td></tr>)}</tbody></GridTable></section></>}
    {view==="Customers"&&<><div className="screen-summary"><Summary label="Active customers" value="1,284"/><Summary label="New this month" value="86"/><Summary label="Repeat customers" value="38%"/><Summary label="Needs follow-up" value="23" alert/></div><section className="panel screen-panel"><div className="table-toolbar">{search("Search customer, phone, email, or property…")}<button className="toolbar-button" aria-expanded={filterOpen} onClick={()=>setFilterOpen(!filterOpen)}><SlidersHorizontal size={14}/> Filters</button></div>{filterOpen&&<label className="demo-filter">Sort customers <select value={customerSort} onChange={e=>setCustomerSort(e.target.value)}><option>Default</option><option>Name A–Z</option><option>Most jobs</option></select></label>}<GridTable headers={["CUSTOMER","PROPERTY","CONTACT","LAST SERVICE","JOBS","VALUE"]} empty={customerRows.length===0}><tbody>{[...customerRows].sort((a,b)=>customerSort==="Name A–Z"?a.name.localeCompare(b.name):customerSort==="Most jobs"?b.jobs-a.jobs:0).map(row=><tr key={row.name}><td><button className="record-link" onClick={()=>detail(row.name,[["Property",row.address],["Phone",row.phone],["Email",row.email],["Last service",row.service],["Lifetime value",row.value]])}><Person name={row.name} detail="Customer profile"/></button></td><td>{row.address}</td><td><span className="contact-stack"><span><Phone size={12}/>{row.phone}</span><span><Mail size={12}/>{row.email}</span></span></td><td>{row.service}</td><td>{row.jobs}</td><td><strong>{row.value}</strong></td></tr>)}</tbody></GridTable></section></>}
    {view==="Jobs"&&<><div className="screen-summary"><Summary label="Open jobs" value="28"/><Summary label="In progress" value="9"/><Summary label="Completed today" value="8"/><Summary label="At risk" value="2" alert/></div><section className="panel screen-panel"><div className="table-toolbar">{search("Search jobs, customers, or technicians…")}{filters(["All","Scheduled","In progress","Completed","Needs assignment"])}</div><GridTable headers={["JOB","CUSTOMER","ARRIVAL WINDOW","TECHNICIAN","LOCATION","STATUS"]} empty={jobRows.length===0}><tbody>{jobRows.map(row=><tr key={row.id}><td><button className="record-link" onClick={()=>detail(row.id,[["Service",row.service],["Customer",row.customer],["Technician",row.technician],["Status",row.status],["Arrival",row.window]])}><strong>{row.service}</strong><small className="table-subtext">{row.id}</small></button></td><td>{row.customer}</td><td>Oct 6<small className="table-subtext">{row.window}</small></td><td>{row.technician}</td><td>{row.area}</td><td><Pill state={row.status}/></td></tr>)}</tbody></GridTable></section></>}
    {view==="Payments"&&<><div className="screen-summary"><Summary label="Collected this month" value="$84,260"/><Summary label="Outstanding" value="$12,480"/><Summary label="Overdue invoices" value="6" alert/><Summary label="Collection rate" value="94.2%"/></div><section className="panel screen-panel"><div className="table-toolbar"><div><h3>Invoices</h3><p>Recent billing activity across your customers</p></div><button className="toolbar-button" onClick={exportInvoices}>Export</button></div><GridTable headers={["INVOICE","CUSTOMER","JOB","ISSUED","DUE","AMOUNT","STATUS"]}><tbody>{invoices.map(row=><tr key={row.id}><td><strong>{row.id}</strong></td><td>{row.customer}</td><td>{row.job}</td><td>{row.issued}</td><td>{row.due}</td><td><strong>{row.amount}</strong></td><td><Pill state={row.status}/></td><td><button className="row-action" aria-label={`Open ${row.id}`} onClick={()=>detail(row.id,[["Customer",row.customer],["Job",row.job],["Amount",row.amount],["Status",row.status],["Due",row.due]])}><ChevronRight size={16}/></button></td></tr>)}</tbody></GridTable></section></>}
    {view==="Automations"&&<><section className="automation-overview"><AutomationCard icon={<Workflow size={18}/>} title="Missed-call recovery" description="Capture calls, qualify by SMS, and alert the sales team." active={recoveryActive} toggle={()=>setRecoveryActive(!recoveryActive)} flow={["Missed call","AI SMS","Qualify","Notify team"]} stats={[recoveryActive?"Active":"Paused","38 recovered","$18.4k influenced"]}/><AutomationCard icon={<CalendarClock size={18}/>} title="Appointment reminders" description="Send a reminder the day before each scheduled visit." active flow={["24h before","SMS reminder","Confirm visit"]} stats={["Active","96% delivery","12 this week"]}/></section><section className="panel screen-panel"><div className="table-toolbar"><div><h3>Run history</h3><p>Inspect workflow executions and retries</p></div>{filters(["All","Succeeded","Failed","Retrying"])}<button className="row-action" aria-label="Refresh run history" onClick={()=>{setStatus("All");setQuery("");notify("Showing all demo runs")}}><RefreshCw size={14}/></button></div><GridTable headers={["WORKFLOW","TRIGGER","CUSTOMER","STARTED","DURATION","TRIES","STATUS"]} empty={runRows.length===0}><tbody>{runRows.map(row=><tr key={`${row.workflow}-${row.started}`}><td><strong>{row.workflow}</strong></td><td>{row.trigger}</td><td>{row.customer}</td><td>{row.started}</td><td>{row.duration}</td><td>{row.attempts}</td><td><Pill state={row.status}/></td><td><button className="row-action" aria-label="Inspect automation run" onClick={()=>detail(row.workflow,[["Trigger",row.trigger],["Customer",row.customer],["Status",row.status],["Attempts",String(row.attempts)],["Duration",row.duration]])}>{row.status==="Failed"?<RefreshCw size={14}/>:<ChevronRight size={16}/>}</button></td></tr>)}</tbody></GridTable></section></>}
  </>;
}

function Summary({label,value,alert=false}:{label:string;value:string;alert?:boolean}){return <article className={`summary-tile ${alert?"alert":""}`}><span>{label}</span><strong>{value}</strong></article>}
function Pill({state}:{state:string}){const slug=state.toLowerCase().replace(/[^a-z]+/g,"-").replace(/-$/g,"");return <span className={`status-pill status-${slug}`}>{state}</span>}
function Person({name,detail}:{name:string;detail:string}){return <span className="person-cell"><b>{name.split(" ").map(x=>x[0]).join("")}</b><span><strong>{name}</strong><small>{detail}</small></span></span>}
function GridTable({headers,children,empty=false}:{headers:string[];children:React.ReactNode;empty?:boolean}){return <div className="table-scroll"><table className="data-table"><thead><tr>{headers.map(header=><th key={header}>{header}</th>)}</tr></thead>{children}</table>{empty&&<div className="empty-state"><Search size={18}/><strong>No records match</strong><span>Try another search or status filter.</span></div>}</div>}
function AutomationCard({icon,title,description,active=true,toggle,flow,stats}:{icon:React.ReactNode;title:string;description:string;active?:boolean;toggle?:()=>void;flow:string[];stats:string[]}){return <article className="panel automation-card"><span className="automation-card-icon">{icon}</span><div className="automation-card-main"><div className="automation-card-title"><div><strong>{title}</strong><p>{description}</p></div>{toggle?<button className={`toggle ${active?"on":""}`} aria-label={active?"Pause automation":"Resume automation"} onClick={toggle}><i/></button>:<Pill state="Active"/>}</div><div className="automation-flowline">{flow.map((step,index)=><span className="flow-step" key={step}>{index>0&&<ChevronRight size={13}/>}<b>{step}</b></span>)}</div><div className="automation-foot"><span><CheckCircle2 size={13}/>{stats[0]}</span>{stats.slice(1).map(stat=><span key={stat}>{stat}</span>)}</div></div></article>}
