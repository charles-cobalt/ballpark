/* Ballpark math. Multipliers are x raw footage hours. */
const DEF={
 doc:{name:"Documentary / BTS",lengths:[[.5,.08],[1,.16],[1.5,.24],[2.5,.4],[5,.8],[10,1.6],[18,2.8],[20,3.2]],review:1,selects:4,client:1.6,anchor:18,master:.6,comp:2.4,social:.4,teaser:.4},
 event:{name:"Event recap",lengths:[[.5,.625],[1,.75],[1.5,1.125]],reviewSelects:1.5,client:.31,anchor:.5,master:.5,comp:2.4,social:.4,teaser:.4}};
function draftMult(type,min,c){const p=c.lengths,a=p[0],z=p[p.length-1];
 for(const[m,v]of p)if(Math.abs(m-min)<1e-9)return v;
 if(min<a[0])return type==="event"?a[1]:a[1]/a[0]*min;
 for(let i=1;i<p.length;i++)if(min<p[i][0]){const[x,u]=p[i-1],[y,v]=p[i];return u+(v-u)*(min-x)/(y-x)}
 return z[1]/z[0]*min}
const cents=n=>Math.round(n*100+1e-7)/100;
function estimate(s,cfg){const c=cfg[s.type],raw=+s.raw,day=+s.day,len=+s.len,dl=+s.dayLen;
 if(!(raw>0&&day>0&&len>0&&dl>0))return null;
 const rate=day/dl,d=draftMult(s.type,len,c),anchor=c.lengths.find(l=>Math.abs(l[0]-c.anchor)<1e-9)[1];
 const rows=[];const add=(n,m,quarter)=>{m=+m.toFixed(6);const h=+(raw*m).toFixed(6),r=quarter?rate/4:rate;rows.push({n,m,h,r,a:cents(h*r),quarter:!!quarter})};
 if(s.type==="doc"){add("Footage review",c.review);add("Selects",c.selects)}else add("Footage review & selects",c.reviewSelects);
 add("First draft",d);add("Client review · 2nd draft",c.client*d/anchor);add("Mastering & finishing",c.master);
 if(s.social)add("Social reframe",c.social);if(s.teaser)add("Teaser trailer",c.teaser);
 add("Uploads & exporting",c.comp,true);
 return{rows,rate,day,dayLen:dl,raw,len,hours:rows.reduce((t,r)=>t+r.h,0),total:cents(rows.reduce((t,r)=>t+r.a,0))}}
if(typeof module!=="undefined")module.exports={DEF,draftMult,estimate};
