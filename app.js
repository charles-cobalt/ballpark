const $=q=>document.querySelector(q),KEY="ballpark.v1",MK="ballpark.multipliers",TK="ballpark.theme";
const blank={type:"doc",raw:"",day:"",dayLen:10,len:"",custom:false,social:false,teaser:false,client:"",project:"",by:""};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S={...blank,...load(KEY,{})},CFG=JSON.parse(JSON.stringify(DEF)),view="calc",confirming="";
const saved=load(MK,null);if(saved)for(const t in CFG)if(saved[t]){const{lengths,...rest}=saved[t];Object.assign(CFG[t],rest);
 /* saved edits are matched by length, so a change to the button list never brings back old buttons */
 if(lengths)CFG[t].lengths=CFG[t].lengths.map(([m,v])=>[m,(lengths.find(l=>l[0]===m)||[m,v])[1]])}
if(S.type==="doc"&&!S.custom&&+S.len===1.25)S.len=1.5;
const trim=(n,d=4)=>String(+n.toFixed(d));
const money=n=>"$"+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const rateTxt=money,hrs=n=>String(cents(n)); /* display only, the math stays exact */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const lenTxt=(t,m)=>[.5,1,1.5].includes(+m)?m*60+" sec":trim(+m)+" min";
const logo=w=>`<svg width="${w}" viewBox="0 0 64 52" fill="none" stroke="currentColor"><path d="M32 49 L3 20 Q32 -13 61 20 Z" stroke-width="3"/><path d="M32 37 L20 25 L32 13 L44 25 Z" fill="currentColor" stroke="none"/></svg>`;
const chip=(label,on,act,val)=>`<button class="c${on?" on":""}" data-a="${act}" data-v="${val}" aria-pressed="${!!on}">${label}</button>`;
const rateLine=()=>+S.day>0?`<span>${money(+S.day)} day rate / ${S.dayLen} hours</span><b>${rateTxt(S.day/S.dayLen)} per hour</b>`:`<span>Day rate / ${S.dayLen} hours</span><b>Enter a day rate</b>`;
const totals=e=>e?`<div class="card tot"><div><b>${hrs(e.hours)}</b><span>Est. hours</span></div><div><b>${money(e.total).replace(/\.00$/,"")}</b><span>Estimate</span></div></div>`:`<div class="card empty">Add footage hours, day rate and a length</div>`;
const head=(t,q)=>`<div class="wm">${logo(150)}</div><h1>${t}</h1>${q?`<div class="q">${q}</div>`:""}`;
function calc(){const c=CFG[S.type],e=estimate(S,CFG);return head("Estimate")+`<div class="top"><h2>Project type</h2><div class="g n2">${chip(CFG.doc.name,S.type==="doc","type","doc")}${chip(CFG.event.name,S.type==="event","type","event")}</div>
<div class="g n2"><label><h2>Raw footage hours</h2><input id="raw" inputmode="decimal" autocomplete="off" value="${esc(S.raw)}"></label><label><h2>Day rate</h2><span class="money"><i>$</i><input id="day" inputmode="decimal" autocomplete="off" value="${esc(S.day)}"></span></label></div>
<h2>Day length</h2><div class="g n3">${[8,10,12].map(n=>chip("/"+n+" hours",S.dayLen==n,"dayLen",n)).join("")}</div><div class="mac" id="mac">${rateLine()}</div>
<h2>Deliverable length</h2><div class="g ${c.lengths.length>6?"n4":"n3"}">${c.lengths.map(([m])=>chip(lenTxt(S.type,m),!S.custom&&+S.len===m,"len",m)).join("")}</div>
<span class="cw${S.custom&&S.len?" has":""}"><input id="custom" class="custom${S.custom&&S.len?" on":""}" inputmode="decimal" autocomplete="off" placeholder="Custom length (minutes)" aria-label="Custom length in minutes" value="${S.custom?esc(S.len):""}"></span>
<h2>Add-ons</h2><div class="g n2">${chip("Social reframe",S.social,"add","social")}${chip("Teaser trailer",S.teaser,"add","teaser")}</div>
<h2>Ballpark</h2><div id="tot">${totals(e)}</div><button class="btn on" data-a="go" data-v="break">See breakdown</button></div>`}
function breakdown(){const e=estimate(S,CFG);if(!e)return head("Breakdown","Every hour accounted for")+`<div class="top">${totals(e)}<button class="btn sec" data-a="go" data-v="calc">Back to estimate</button></div>`;
 return head("Breakdown","Every hour accounted for")+`<div class="top"><h2>Hourly rate</h2><div class="mac">${rateLine()}</div><h2>${CFG[S.type].name} · ${trim(e.raw)} h raw · ${lenTxt(S.type,e.len)}</h2><div class="card">${e.rows.map(r=>`<div class="r"><div><b>${r.n}${r.quarter?" · quarter rate":""}</b><span class="s">x ${trim(r.m,3)} raw footage</span></div><div><b>${money(r.a)}</b><span class="s">${hrs(r.h)} h</span></div></div>`).join("")}</div><h2>Ballpark</h2>${totals(e)}<div class="note">${NOTE}</div><button class="btn on" data-a="go" data-v="sheet">Make client estimate</button><button class="btn sec" data-a="go" data-v="calc">Back to estimate</button></div>`}
const NOTE="Estimate assumes a typical round of client notes. Heavier revisions add time.";
const today=()=>new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const note=e=>`Estimate based on ${trim(e.raw)} hours of raw footage. Hours are projected. Uploads and exporting are billed at quarter rate.`;
function paper(e){return `<div class="paper"><b class="pt">POST-PRODUCTION ESTIMATE</b><div class="meta">${S.by?"From: "+esc(S.by)+"<br>":""}${S.client?"Client: "+esc(S.client)+"<br>":""}Project: ${esc(S.project||CFG[S.type].name)}<br>Deliverable: ${lenTxt(S.type,e.len)}<br>Date: ${today()}</div>
<div class="pr"><span>${money(e.day)} day rate / ${e.dayLen}-hour day</span><b>${rateTxt(e.rate)} per hour</b></div><table><tr><th>Phase</th><th>Hours</th><th>Rate</th><th>Amount</th></tr>${e.rows.map(r=>`<tr><td>${r.n}${r.quarter?" · quarter rate":""}</td><td>${hrs(r.h)}</td><td>${rateTxt(r.r)}</td><td>${money(r.a)}</td></tr>`).join("")}<tr class="sum"><td>Estimated total</td><td>${hrs(e.hours)}</td><td></td><td>${money(e.total)}</td></tr></table><p>${note(e)}</p><p>${NOTE}</p></div>`}
function sheet(){const e=estimate(S,CFG),f=(k,l)=>`<label><h2>${l}</h2><input data-f="${k}" autocomplete="off" value="${esc(S[k])}"></label>`;
 return head("Client sheet")+`<div class="top">${f("by","Your name or business")}<div class="g n2">${f("client","Client")}${f("project","Project")}</div><div id="paper">${e?paper(e):""}</div>${e?`<button class="btn on" data-a="pdf">Share PDF</button><div class="msg" id="msg"></div>`:`${totals(e)}<button class="btn sec" data-a="go" data-v="calc">Back to estimate</button>`}</div>`}
/* Hourly rate tab: its own saved values, nothing shared with the estimate. */
const RK="ballpark.rate";let R={day:"",hours:"10",...load(RK,{})};
function rateOut(){const r=payHours(R.day,R.hours);if(!r)return `<div class="card empty">${+R.hours>24?"A day cannot be more than 24 hours":"Enter a day rate and hours"}</div>`;
 const box=(v,l)=>`<div class="card tot one"><div><b>${money(v)}</b><span>${l}</span></div></div>`;
 const parts=[trim(r.straight,2)+" straight",r.half&&trim(r.half,2)+" at 1.5x",r.dbl&&trim(r.dbl,2)+" at 2x"].filter(Boolean).join(" + ");
 return box(r.rate,"Hourly rate")+`<div class="g n2 gap">${box(r.x15,"1.5x rate")}${box(r.x2,"2x rate")}</div><div class="mac"><span>${parts}</span><b>${trim(r.pay,2)} pay hours</b></div>`}
function hourly(){return head("Hourly rate")+`<div class="top"><div class="g n2"><label><h2>Day rate</h2><span class="money"><i>$</i><input id="rday" inputmode="decimal" autocomplete="off" value="${esc(R.day)}"></span></label><label><h2>Based on (hours)</h2><input id="rhrs" inputmode="decimal" autocomplete="off" value="${esc(R.hours)}"></label></div>
<div class="g n3 gap">${[8,10,12].map(n=>chip(n+" hours",+R.hours===n,"rhrs",n)).join("")}</div><div class="gap" id="rout">${rateOut()}</div></div>`}
const names={review:"Footage review",selects:"Selects",reviewSelects:"Review & selects",client:"Client review",master:"Mastering",comp:"Uploads (quarter rate)",social:"Social reframe",teaser:"Teaser trailer"};
function settings(){const th=load(TK,"auto");return head("Settings")+`<div class="top"><h2>Theme</h2><div class="g n3">${["auto","day","night"].map(t=>chip(t,th===t,"theme",t)).join("")}</div>${["doc","event"].map(t=>{const c=CFG[t];return `<h2>${c.name} multipliers</h2><div class="card">${c.lengths.map(([m,v],i)=>`<label class="m"><span>${lenTxt(t,m)} first draft</span><input inputmode="decimal" data-m="${t}.len.${i}" value="${v}"></label>`).join("")}${Object.keys(names).filter(k=>k in c).map(k=>`<label class="m"><span>${names[k]}${k==="client"?" (at "+lenTxt(t,c.anchor)+")":""}</span><input inputmode="decimal" data-m="${t}.${k}" value="${c[k]}"></label>`).join("")}</div>`}).join("")}
${confirming==="reset"?`<div class="card warn">Restore every multiplier to your original sheet?<div class="g n2"><button class="c" data-a="cancel">Keep mine</button><button class="c on" data-a="reset">Restore</button></div></div>`:`<button class="btn sec" data-a="ask">Restore sheet multipliers</button>`}</div>`}
function render(){$("#view").innerHTML={calc,break:breakdown,sheet,rate:hourly,set:settings}[view]();const on=view==="break"?"calc":view;document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===on))}
function theme(){const t=load(TK,"auto"),d=t==="day"||(t==="auto"&&matchMedia("(prefers-color-scheme: light)").matches);document.documentElement.classList.toggle("day",d);$('meta[name=theme-color]').content=d?"#ededed":"#121212"}
const num=v=>{v=v.replace(/,/g,".").replace(/[^\d.]/g,"");const i=v.indexOf(".");return i<0?v:v.slice(0,i+1)+v.slice(i+1).replace(/\./g,"")};
/* iOS can leave the whole screen shifted after the keyboard closes, which lifts the footer */
const settle=()=>setTimeout(()=>{const f=document.activeElement;if(!f||f.tagName!=="INPUT")window.scrollTo(0,0)},300);
document.addEventListener("focusout",settle);if(window.visualViewport)visualViewport.addEventListener("resize",settle);
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,v=b.dataset.v;
 /* close the keyboard before the view is redrawn, so Safari puts the screen back */
 const f=document.activeElement;if(f&&f.tagName==="INPUT"){f.blur();settle()}
 if(a==="go"){view=v;confirming="";render();$("#view").scrollTo(0,0);return}
 if(a==="pdf"){share();return}
 if(a==="rhrs"){R.hours=v;store(RK,R);render();return}
 if(a==="type"&&v!==S.type){S.type=v;S.len="";S.custom=false}
 if(a==="dayLen")S.dayLen=+v; if(a==="len"){S.len=+v;S.custom=false} if(a==="add")S[v]=!S[v];
 if(a==="theme"){store(TK,v);theme()} if(a==="ask")confirming="reset"; if(a==="cancel")confirming="";
 if(a==="reset"){CFG=JSON.parse(JSON.stringify(DEF));try{localStorage.removeItem(MK)}catch(e){}confirming=""}
 store(KEY,S);render()});
document.addEventListener("input",ev=>{const t=ev.target;
 if(t.id==="rday"||t.id==="rhrs"){t.value=num(t.value);R[t.id==="rday"?"day":"hours"]=t.value;store(RK,R);
  document.querySelectorAll('[data-a="rhrs"]').forEach(c=>c.classList.toggle("on",+c.dataset.v===+R.hours));$("#rout").innerHTML=rateOut();return}
 if(t.id==="raw"||t.id==="day"||t.id==="custom"){t.value=num(t.value);
  if(t.id==="custom"){S.custom=true;S.len=t.value;t.classList.toggle("on",!!t.value);t.parentNode.classList.toggle("has",!!t.value);document.querySelectorAll('[data-a="len"]').forEach(c=>c.classList.remove("on"))}else S[t.id]=t.value;
  $("#mac").innerHTML=rateLine();$("#tot").innerHTML=totals(estimate(S,CFG))}
 else if(t.dataset.f){S[t.dataset.f]=t.value;const e=estimate(S,CFG);if(e)$("#paper").innerHTML=paper(e)}
 else if(t.dataset.m){t.value=num(t.value);const v=+t.value;if(!(v>0))return;const[ty,k,i]=t.dataset.m.split(".");if(k==="len")CFG[ty].lengths[+i][1]=v;else CFG[ty][k]=v;store(MK,CFG);return}
 store(KEY,S)});
document.addEventListener("change",ev=>{if(ev.target.dataset.m)render()});
/* one-page PDF, built on the device */
function makePDF(e){const ops=[];const enc=s=>[...String(s)].map(c=>c==="·"?"-":c.charCodeAt(0)<256?c:"?").join("").replace(/[\\()]/g,"\\$&");
 const W=(s,size,b)=>[...String(s)].reduce((t,c)=>t+(/[\d$]/.test(c)?.556:/[.,: ]/.test(c)?.278:.55),0)*size;
 const text=(s,x,y,size=11,b,right,g=0)=>ops.push(`BT ${g} g /F${b?2:1} ${size} Tf ${(right?x-W(s,size,b):x).toFixed(2)} ${y} Td (${enc(s)}) Tj ET`);
 const line=y=>ops.push(`0.82 G 0.6 w 54 ${y} m 558 ${y} l S`);
 let y=728;text("POST-PRODUCTION ESTIMATE",54,y,18,1);y-=28;
 const meta=[S.by&&"From: "+S.by,S.client&&"Client: "+S.client,"Project: "+(S.project||CFG[S.type].name),"Deliverable: "+lenTxt(S.type,e.len),"Date: "+today()].filter(Boolean);
 for(const m of meta)for(const part of String(m).match(/.{1,80}/g)){text(part,54,y,11,0,0,.35);y-=16}
 y-=12;text(`${money(e.day)} day rate / ${e.dayLen}-hour day = ${rateTxt(e.rate)} per hour`,54,y,12,1);y-=30;
 text("PHASE",54,y,9,1,0,.45);text("HOURS",360,y,9,1,1,.45);text("RATE",450,y,9,1,1,.45);text("AMOUNT",558,y,9,1,1,.45);y-=10;line(y);y-=18;
 for(const r of e.rows){text(r.n+(r.quarter?" · quarter rate":""),54,y);text(hrs(r.h),360,y,11,0,1);text(rateTxt(r.r),450,y,11,0,1);text(money(r.a),558,y,11,0,1);y-=9;line(y);y-=18}
 text("Estimated total",54,y,12,1);text(hrs(e.hours),360,y,12,1,1);text(money(e.total),558,y,12,1,1);y-=34;
 text(`Estimate based on ${trim(e.raw)} hours of raw footage. Hours are projected.`,54,y,10,0,0,.45);y-=14;text("Uploads and exporting are billed at quarter rate.",54,y,10,0,0,.45);y-=14;text(NOTE,54,y,10,0,0,.45);
 const c=ops.join("\n"),font=n=>`<</Type/Font/Subtype/Type1/BaseFont/${n}/Encoding/WinAnsiEncoding>>`;
 const obj=["<</Type/Catalog/Pages 2 0 R>>","<</Type/Pages/Kids[3 0 R]/Count 1>>","<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R/F2 5 0 R>>>>/Contents 6 0 R>>",font("Helvetica"),font("Helvetica-Bold"),`<</Length ${c.length}>>\nstream\n${c}\nendstream`];
 let out="%PDF-1.4\n";const off=obj.map((o,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return p});
 const x=out.length;out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${off.map(p=>String(p).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
 return new Blob([Uint8Array.from(out,ch=>ch.charCodeAt(0))],{type:"application/pdf"})}
async function share(){const e=estimate(S,CFG);if(!e)return;const name="Estimate"+(S.client?" - "+S.client.replace(/[^\w \-]/g,""):"")+".pdf",blob=makePDF(e),file=new File([blob],name,{type:"application/pdf"});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return}catch(err){if(err.name==="AbortError")return}}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);$("#msg").textContent="PDF saved to your downloads"}
$(".hd").innerHTML=logo(38);$("#intro .mk").innerHTML=logo(56);
const icons={calc:'<path d="M12 21 2 11Q12 -1 22 11Z"/><path d="M12 15 8.5 11.5 12 8 15.5 11.5Z"/>',sheet:'<path d="M5 2h14v20H5zM8 7h8M8 11h8M8 15h5"/>',rate:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',set:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>'};
$("nav").innerHTML=Object.entries(icons).map(([k,p])=>`<button data-a="go" data-v="${k}" aria-label="${{calc:"Estimate",sheet:"Client sheet",rate:"Hourly rate",set:"Settings"}[k]}"><svg viewBox="0 0 24 24">${p}</svg></button>`).join("");
theme();render();matchMedia("(prefers-color-scheme: light)").addEventListener("change",theme);
