const KEY="myTradingJournal_v1";
let state=JSON.parse(localStorage.getItem(KEY)||'{"initial":100,"trades":[]}');
let filter="all";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(n)||0);
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.go===id));window.scrollTo(0,0)}
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
function row(t){let val=Number(t.pnl)||0;return `<div class="trade-row"><div><strong>${esc(t.asset)} · ${t.direction}</strong><small>${t.date} · ${t.result==="win"?"Gagnant":t.result==="loss"?"Perdant":"Break-even"}</small></div><div class="pnl ${val>=0?"positive":"negative"}">${val>0?"+":""}${money(val)}</div></div>`}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 const ts=state.trades,net=ts.reduce((a,t)=>a+Number(t.pnl||0),0),wins=ts.filter(t=>t.result==="win").length,loss=ts.filter(t=>t.result==="loss").length;
 $("initialLabel").textContent=money(state.initial);$("initialCapital").value=state.initial;
 $("balance").textContent=money(Number(state.initial)+net);$("net").textContent=(net>0?"+":"")+money(net);$("net").className=net>=0?"positive":"negative";
 $("winrate").textContent=(wins+loss?Math.round(wins/(wins+loss)*100):0)+"%";$("count").textContent=ts.length;$("winslosses").textContent=`${wins} / ${loss}`;
 $("recent").className="trade-list"+(ts.length?"":" empty");$("recent").innerHTML=ts.length?ts.slice(0,4).map(row).join(""):"Aucun trade enregistré pour le moment.";
 const shown=ts.filter(t=>filter==="all"||t.result===filter);$("historyList").className="trade-list"+(shown.length?"":" empty");$("historyList").innerHTML=shown.length?shown.map(row).join(""):"Aucun trade dans cette catégorie.";
}
$("saveCapital").onclick=()=>{let n=Number($("initialCapital").value);if(!Number.isFinite(n)||n<0)return toast("Entre un capital valide.");state.initial=n;save();toast("Capital enregistré.")};
$("tradeForm").date.value=new Date().toISOString().slice(0,10);
$("tradeForm").addEventListener("submit",e=>{e.preventDefault();let d=Object.fromEntries(new FormData(e.currentTarget));d.id=Date.now();d.pnl=Number(d.pnl);state.trades.unshift(d);save();e.currentTarget.reset();e.currentTarget.date.value=new Date().toISOString().slice(0,10);toast("Trade enregistré avec succès.");showPage("history")});
document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
$("export").onclick=()=>{if(!state.trades.length)return toast("Aucun trade à exporter.");let cols=["date","asset","direction","entry","sl","tp","risk","result","pnl","emotion","plan","notes"];let csv=[cols.join(";"),...state.trades.map(t=>cols.map(k=>'"'+String(t[k]??"").replace(/"/g,'""')+'"').join(";"))].join("\r\n");let a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="my-trading-journal.csv";a.click();URL.revokeObjectURL(a.href)};
$("clearAll").onclick=()=>{if(confirm("Effacer définitivement tous les trades enregistrés sur cet appareil ?")){state.trades=[];save();toast("Historique effacé.")}};
render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));