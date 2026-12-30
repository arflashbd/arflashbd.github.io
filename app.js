const $=id=>document.getElementById(id);
const app=$("app"),ad=$("ad"),panel=$("panel");
const store={get(k){try{return localStorage.getItem("arf_"+k)}catch(e){return null}},set(k,v){try{localStorage.setItem("arf_"+k,v)}catch(e){}}};
const T={
 en:{all:"All",notice:"NOTICE",new:"NEW",update:"Under update",dl:"DOWNLOAD FILE",step:"Step",note:["Tap each step to open a link, stay there for "," seconds",", then come back. That unlocks the download."],download:"Download Now",video:"SETUP VIDEO",watch:"Watch setup video",back:"Back",share:"Share",dark:"Dark mode",light:"Light mode",language:"Language",search:"Search...",empty:"Nothing found.",soon:"Link coming soon.",copied:"Link copied",first:"Complete step {n} first",early:"Stay {n} seconds, then come back. Try this step again.",nodl:"Download link coming soon.",fail:"Could not load. Please refresh."},
 bn:{all:"সব",notice:"নোটিশ",new:"নতুন",update:"আপডেট চলছে",dl:"ডাউনলোড ফাইল",step:"স্টেপ",note:["প্রতিটি স্টেপে চাপ দিয়ে লিঙ্ক খুলুন, সেখানে "," সেকেন্ড"," থাকুন, তারপর ফিরে আসুন। তাহলে ডাউনলোড আনলক হবে।"],download:"ডাউনলোড করুন",video:"সেটআপ ভিডিও",watch:"সেটআপ ভিডিও দেখুন",back:"পিছনে",share:"শেয়ার",dark:"ডার্ক মোড",light:"লাইট মোড",language:"ভাষা",search:"খুঁজুন...",empty:"কিছু পাওয়া যায়নি।",soon:"লিঙ্ক শিগগিরই আসছে।",copied:"লিঙ্ক কপি হয়েছে",first:"আগে স্টেপ {n} সম্পন্ন করুন",early:"{n} সেকেন্ড থেকে তারপর ফিরে আসুন। স্টেপটি আবার খুলুন।",nodl:"ডাউনলোড লিঙ্ক শিগগিরই যোগ হবে।",fail:"তথ্য লোড হয়নি। রিফ্রেশ করুন।"}
};
const SOCIAL=[["telegram","Telegram","fa-brands fa-telegram"],["whatsapp","WhatsApp","fa-brands fa-whatsapp"],["facebook","Facebook","fa-brands fa-facebook-f"],["youtube","YouTube","fa-brands fa-youtube"],["chat","Chat","fa-solid fa-comment-dots"],["tiktok","TikTok","fa-brands fa-tiktok"]];
let data={notice:"",wait:6,categories:[],links:{},items:[]},lang=store.get("lang")||"en",cat="",query="",pending=null;
const t=k=>T[lang][k];
const el=(tag,p={},...k)=>{const e=Object.assign(document.createElement(tag),p);e.append(...k);return e};
const icon=c=>el("i",{className:c});
const safe=u=>/^https?:\/\//i.test(u||"");
const mem={};
const done=id=>id in mem?mem[id]:(mem[id]=+store.get(id)||0);
let timer;
function toast(m){const b=$("toast");b.textContent=m;b.hidden=false;clearTimeout(timer);timer=setTimeout(()=>b.hidden=true,3000)}
function openSocial(k){const u=(data.links||{})[k];if(safe(u))window.open(u,"_blank","noopener");else toast(t("soon"))}

function chrome(){
  const dark=document.documentElement.classList.contains("dark");
  const d=$("dark");d.querySelector("em").textContent=dark?t("light"):t("dark");
  d.querySelector("span").className="dot "+(dark?"moon":"sun");
  d.querySelector("i").className="fa-solid "+(dark?"fa-moon":"fa-sun");
  $("langBtn").querySelector("em").textContent=t("language");
  $("search").placeholder=t("search");
  document.documentElement.lang=lang;
  $("langs").querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.lang===lang));
}
function card(i){
  const pic=el("div",{className:"pic"},el("img",{src:i.image||"logo.png",alt:"",className:i.image?"":"logo"}));
  if(i.isNew)pic.append(el("span",{className:"ribbon"},t("new")));
  if(i.updating)pic.append(el("span",{className:"cover"},icon("fa-solid fa-wrench")," "+t("update")));
  const a=el("a",{className:"card"+(i.updating?" off":"")},pic,el("span",{className:"name"},i.name));
  if(!i.updating)a.href="#"+i.id;
  return a;
}
function grid(){
  const list=data.items.filter(i=>(!cat||i.category===cat)&&i.name.toLowerCase().includes(query));
  $("grid").replaceChildren(...(list.length?list.map(card):[el("p",{className:"empty"},t("empty"))]));
}
function home(){
  if(data.notice){
    const run=()=>el("span",{},data.notice);
    app.append(el("div",{className:"notice"},el("b",{},t("notice")),el("div",{className:"marquee"},el("div",{},run(),run()))));
  }
  const tabs=el("nav",{className:"tabs"});
  ["",...(data.categories||[])].forEach(c=>tabs.append(el("button",{textContent:c||t("all"),className:c===cat?"on":"",onclick:()=>{cat=c;render()}})));
  app.append(tabs,el("div",{className:"grid",id:"grid"}),ad);
  grid();
}
function detail(item){
  const steps=(item.steps||[]).filter(safe),n=Math.min(done(item.id),steps.length),wait=data.wait;
  const hero=el("div",{className:"hero"},el("img",{src:item.image||"logo.png",alt:"",className:item.image?"":"logo"}));
  const bar=el("div",{className:"actions"},
    el("button",{onclick:()=>location.hash=""},icon("fa-solid fa-arrow-left")," "+t("back")),
    el("button",{onclick:share},icon("fa-solid fa-share-nodes")," "+t("share")));
  const head=el("div",{className:"head"},el("h1",{},item.name));
  if(item.isNew)head.append(el("small",{},t("new")));
  app.append(bar,hero,head,ad);
  if(item.desc)app.append(el("p",{className:"desc"},item.desc));
  const box=el("section",{className:"box"},el("h2",{},"⬇️ "+t("dl")));
  steps.forEach((url,k)=>{
    const label=`${t("step")} ${k+1}`;
    if(k<n)box.append(el("a",{className:"step ok",href:url,target:"_blank",rel:"noopener"},icon("fa-solid fa-check")," "+label));
    else if(k===n)box.append(el("a",{className:"step",href:url,target:"_blank",rel:"noopener",onclick:()=>{pending={id:item.id,n:k,start:Date.now(),left:false}}},icon("fa-solid fa-lock")," "+label));
    else box.append(el("button",{className:"step",onclick:()=>toast(t("first").replace("{n}",n+1))},icon("fa-solid fa-lock")," "+label));
  });
  if(n>=steps.length)box.append(safe(item.download)?el("a",{className:"step ok",href:item.download,target:"_blank",rel:"noopener"},icon("fa-solid fa-download")," "+t("download")):el("p",{className:"note"},t("nodl")));
  else box.append(el("p",{className:"note"},t("note")[0],el("b",{},wait+t("note")[1]),t("note")[2]));
  app.append(box);
  if(item.video){
    const play=el("button",{className:"player"},el("span",{},icon("fa-solid fa-play")),el("em",{},t("watch")));
    play.onclick=()=>play.replaceWith(el("iframe",{src:"https://www.youtube.com/embed/"+encodeURIComponent(item.video)+"?autoplay=1",allow:"autoplay; encrypted-media; fullscreen",allowFullscreen:true,title:t("video")}));
    app.append(el("section",{className:"box"},el("h2",{},"🎬 "+t("video")),play));
  }
}
function share(){
  const u=location.href;
  if(navigator.share)navigator.share({title:document.title,url:u}).catch(()=>{});
  else navigator.clipboard.writeText(u).then(()=>toast(t("copied")),()=>toast(u));
}
function render(){
  const item=data.items.find(i=>i.id===location.hash.slice(1)&&!i.updating);
  app.replaceChildren();
  document.body.classList.toggle("detail",!!item);
  item?detail(item):home();
  chrome();
}
function closePanel(){panel.hidden=true;$("gear").setAttribute("aria-expanded","false")}
$("gear").onclick=e=>{e.stopPropagation();panel.hidden=!panel.hidden;$("gear").setAttribute("aria-expanded",String(!panel.hidden))};
panel.onclick=e=>e.stopPropagation();
document.addEventListener("click",closePanel);
$("dark").onclick=()=>{store.set("dark",document.documentElement.classList.toggle("dark")?"1":"0");chrome()};
$("langBtn").onclick=()=>$("langs").hidden=!$("langs").hidden;
$("langs").onclick=e=>{const l=e.target.dataset.lang;if(!l)return;lang=l;store.set("lang",l);$("langs").hidden=true;render()};
$("search").oninput=e=>{query=e.target.value.trim().toLowerCase();if(location.hash){history.replaceState(null,"",location.pathname);render()}else grid()};
SOCIAL.forEach(([k,name,ic])=>$("socials").append(el("button",{className:"social",onclick:()=>openSocial(k)},el("span",{className:"sq "+k},icon(ic)),name)));
$("fchat").onclick=()=>openSocial("chat");
$("ftg").onclick=()=>openSocial("telegram");
document.addEventListener("visibilitychange",()=>{
  if(!pending)return;
  if(document.hidden){pending.left=true;return}
  if(!pending.left)return;
  if(Date.now()-pending.start>=data.wait*1000){mem[pending.id]=pending.n+1;store.set(pending.id,pending.n+1)}
  else toast(t("early").replace("{n}",data.wait));
  pending=null;
  const y=scrollY;render();scrollTo(0,y);
});
addEventListener("hashchange",()=>{pending=null;closePanel();render();scrollTo(0,0)});
fetch("data.json?t="+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{data={...data,...d};render()})
  .catch(()=>app.replaceChildren(el("p",{className:"empty"},t("fail")),ad));
