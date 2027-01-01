(function(){
/* ===== ЕКРАН v2: основа (раніше жила в зоні даних артефакта) ===== */
var PRIO=["Критично","Терміново","Важливо","Планово"];
var S={snap:null,closed:[],layer:"company",dir:null,order:"prio",open:{},det:{}};
var $=function(id){return document.getElementById(id);};
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;}
function msg(text,isErr){var m=$("msg");m.textContent=text||"";m.className="msg"+(text?" on":"")+(isErr?" err":"");}
function fmtDate(d){if(!d)return "без терміну";var p=String(d).slice(0,10).split("-");return p.length===3?p[2]+"."+p[1]+"."+p[0]:String(d);}
function errText(e){return (e&&e.message)?String(e.message).slice(0,300):"Не вдалося прочитати дані.";}
function index(){
  var s=S.snap,dirC={},byId={},kids={};
  var all=s.tasks.concat(S.closed||[]);
  s.directions.forEach(function(d){dirC[d.id]=d.contour;});
  all.forEach(function(t){byId[t.id]=t;});
  all.forEach(function(t){if(t.parent&&byId[t.parent]){(kids[t.parent]=kids[t.parent]||[]).push(t);}});
  return {dirC:dirC,byId:byId,kids:kids,top:all.filter(function(t){return !(t.parent&&byId[t.parent]);})};
}
function inContour(t,cid,ix){return (t.dirs||[]).some(function(d){return ix.dirC[d]===cid;});}
var softDirty=false;
function softRender(){
  var a=document.activeElement;
  if(a&&a.type!=="checkbox"&&(/^(INPUT|TEXTAREA)$/.test(a.tagName)||a.isContentEditable)){softDirty=true;return;}
  try{if(window.pult.canDictate()&&U.rec){softDirty=true;return;}}catch(e){}
  softDirty=false;render();
}
document.addEventListener("focusout",function(){if(softDirty)setTimeout(softRender,0);});
/* Текст і коментарі задачі: {text, comments:[{who,at,text}], commentCount} */
function loadDetails(task){return window.pult.details?window.pult.details(task.id):Promise.reject({message:"Опис ще не підключено"});}
function v2Start(){
  var take=function(){try{S.snap=window.pult.snapshot()||null;}catch(e){S.snap=null;}};
  take();render();
  window.pult.onChange(function(what){if(what==="snapshot"){take();softRender();}});
  var sb=$("sync");if(sb){if(window.pult.refresh){sb.disabled=false;sb.onclick=function(){sb.classList.add("busy");Promise.resolve(window.pult.refresh()).catch(function(e){msg(errText(e),true);}).then(function(){sb.classList.remove("busy");});};}else sb.style.display="none";}
}

/* ===== ЕКРАН (зона дизайну) ===== */
var CC1={"0":"#d9d2c0","1":"#ec8fb4","2":"#7db4ee","3":"#5fcf9c","4":"#e3c85a","5":"#b6d96a","6":"#a3aed0","7":"#b596ec"};
var CC2={"0":"#d0d0d0","1":"#ff4f93","2":"#3f8cff","3":"#27c768","4":"#ffd21f","5":"#e0762a","6":"#2fd0e6","7":"#a45cff"};
var CC=CC2;
var PC={"Критично":"var(--p1)","Терміново":"var(--p2)","Важливо":"var(--p3)","Планово":"var(--p4)"};
var KIND={task:"Задача",contour:"Контур",direction:"Напрям",company:"Компанія",node:"Вузол",initiative:"Ініціатива",person:"Людина",focus:"Фокус",air:"Без адреси",auto:"Автоматизація",doc:"Документ"};
var IC={
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0"></path><path d="M12 18v3"></path>',
  notion:'<path d="M1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" fill="#fff" stroke="none"></path><path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" fill="#111" stroke="none"></path>',
  target:'<circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="4"></circle><circle cx="12" cy="12" r="1"></circle>',
  doc:'<path d="M6 3h8l4 4v14H6z"></path><path d="M9 12h6"></path><path d="M9 16h6"></path>',
  chat:'<path d="M4 5h16v11H9l-5 4z"></path>',
  ext:'<path d="M14 4h6v6"></path><path d="M20 4l-9 9"></path><path d="M18 14v6H4V6h6"></path>',
  right:'<path d="M5 12h14"></path><path d="M13 6l6 6-6 6"></path>',
  x:'<path d="M6 6l12 12"></path><path d="M18 6L6 18"></path>',
  enter:'<path d="M19 5v8H6"></path><path d="M10 9l-4 4 4 4"></path>',
  person:'<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>',
  clock:'<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
  flag:'<path d="M5 21V4"></path><path d="M5 4h12l-2 4 2 4H5"></path>',
  edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"></path>',
  ok:'<path d="M5 12l5 5 9-10"></path>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"></rect>'
};
var U={feed:true,tab:null,lp:null,lprio:null,llate:false,lmode:"resp",pop:null,modal:null,addr:null,addrName:"",rec:false,voice:false,flash:false,sideOff:false,chat:false,amsg:"",aerr:false,dec:{},fix:{},replan:false,planAt:null,doneSeen:null,forceBox:false};
try{U.sideOff=localStorage.getItem("pult.sideOff")==="1";}catch(e){}
document.body.classList.add("s2");
function themeAuto(){var h=new Date().getHours();return h>=7&&h<16?"light":"dark";}
function themeNext(){var n=new Date(),h=n.getHours();n.setMinutes(0,0,0);if(h<7)n.setHours(7);else if(h<16)n.setHours(16);else{n.setDate(n.getDate()+1);n.setHours(7);}return n.getTime();}
function themeApply(){var t=themeAuto();try{var o=JSON.parse(localStorage.getItem("pult.theme3")||"null");if(o&&o.until>Date.now())t=o.t;}catch(e){}document.body.classList.toggle("lb",t==="light");}
themeApply();setInterval(themeApply,60000);
$("styletog").onclick=function(){var t=document.body.classList.contains("lb")?"dark":"light";try{localStorage.setItem("pult.theme3",JSON.stringify({t:t,until:themeNext()}));}catch(e){}document.body.classList.toggle("lb",t==="light");};

function svg(name,size,w){w=1.9;var x=el("span","ic");x.innerHTML='<svg aria-hidden="true" width="'+(size||15)+'" height="'+(size||15)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.9)+'" stroke-linecap="round" stroke-linejoin="round">'+IC[name]+'</svg>';return x;}
function ibtn(icon,label,fn,cls){var b=el("button","ib"+(cls?" "+cls:""));b.type="button";b.setAttribute("aria-label",label);b.title=label;b.appendChild(svg(icon,icon==="notion"?18:0));b.onclick=function(e){e.stopPropagation();fn(e,b);};return b;}
function ftarget(sz,cls){var x=el("span",cls||"ft");x.title="Це фокус";x.innerHTML='<svg role="img" aria-label="Фокус" width="'+sz+'" height="'+sz+'" viewBox="0 0 280 280"><circle cx="140" cy="140" r="115" fill="none" stroke="currentColor" stroke-width="24"></circle><circle cx="140" cy="140" r="62" fill="none" stroke="currentColor" stroke-width="24"></circle><circle cx="140" cy="140" r="22" fill="currentColor"></circle></svg>';return x;}
function fmark(){var x=el("span","fm");x.title="Це фокус";x.innerHTML='<svg role="img" aria-label="Фокус" width="17" height="17" viewBox="0 0 280 280"><rect width="280" height="280" rx="45" fill="#4fc47f"></rect><circle cx="140" cy="140" r="90" fill="none" stroke="#172526" stroke-width="21"></circle><circle cx="140" cy="140" r="45.5" fill="none" stroke="#172526" stroke-width="21"></circle><circle cx="140" cy="140" r="18" fill="#172526"></circle></svg>';return x;}
function plur(n,a,b,c){var m=n%10,h=n%100;return n+" "+(m===1&&h!==11?a:(m>=2&&m<=4&&(h<12||h>14)?b:c));}
function tkey(t){return t?t.type+"|"+(t.id||""):"";}
function sortDue(list){return list.slice().sort(function(a,b){var fa=F.on(a.id)?0:1,fb=F.on(b.id)?0:1;return fa-fb||(a.due||"9999").localeCompare(b.due||"9999");});}
function shortDate(d){if(!d)return "";var p=String(d).slice(0,10).split("-");return p.length===3?p[2]+"."+p[1]:"";}
function cnum(c){var m=/^\s*(\d)/.exec((c&&c.name)||"");return m?m[1]:null;}
function ccol(cid){var c=S.snap&&S.snap.contours.filter(function(x){return x.id===cid;})[0];return CC[cnum(c)]||"var(--line)";}
function byIdIn(list,id){return (list||[]).filter(function(x){return x.id===id;})[0]||null;}
function initials(name){return String(name||"").split(/\s+/).map(function(w){return w.charAt(0);}).join("").slice(0,2).toUpperCase();}

/* Фокус: тонка прослойка над window.pult */
var F={
  layer:function(){return S.dir||(S.layer!=="company"?S.layer:"company");},
  slots:function(){return S.dir?1:(S.layer==="company"?3:2);},
  list:function(){return window.pult.focuses(F.layer());},
  on:function(id){try{return !!window.pult.inFocus(id);}catch(e){return false;}},
  wait:function(id){try{return !!(window.pult.markPending&&window.pult.markPending(id));}catch(e){return false;}},
  can:function(kind){
    if(!fdBoss()||fdTop())return false;
    if(S.dir)return kind==="task"||kind==="initiative"||kind==="node"||kind==="auto";
    if(S.layer==="company")return kind==="direction"||kind==="contour";
    return kind==="direction"||kind==="initiative"||kind==="node"||kind==="task";
  },
  fail:function(e){msg("Відмітку фокуса не збережено. "+((e&&e.message)||""),true);},
  toggle:function(id,anchor){fcToggle(id,anchor);},
  oldToggle:function(id,anchor){
    if(F.on(id)){
      var mine=window.pult.taskFocus(id);
      var p=mine.length?Promise.all(mine.map(function(f){return window.pult.linkFocus(id,f,false);})):window.pult.mark(id,false);
      p.then(function(){render();},F.fail);return;
    }
    var have=F.list();
    if(!have.length){msg("Спершу задайте фокус цього шару");return;}
    if(have.length===1){window.pult.linkFocus(id,have[0].id,true).then(function(){render();},F.fail);return;}
    openPop(anchor,"До якого фокуса веде",have.map(function(f){return {text:f.text,fn:function(){window.pult.linkFocus(id,f.id,true).then(function(){render();},F.fail);}};}));
  }
};

/* Лінзи */
function norm(x){return String(x||"").toLowerCase().replace(/\s+/g," ").trim();}
function personHit(t,pid){var r=(t.respIds||[]).indexOf(pid)>=0,sb=(t.setByIds||[]).indexOf(pid)>=0;return U.lmode==="set"?sb:(U.lmode==="all"?(r||sb):r);}
function pOwn(ids,field,id){var mem=(ids||[]).indexOf(U.lp)>=0;if(U.lmode==="resp")return mem;var hasSet=!!S.snap&&S.snap.tasks.some(function(t){return (t.setByIds||[]).indexOf(U.lp)>=0&&(t[field]||[]).indexOf(id)>=0;});return U.lmode==="set"?hasSet:(mem||hasSet);}
function owns(ids){return U.lmode==="all"&&!!U.lp&&(ids||[]).indexOf(U.lp)>=0;}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
function late(t){return !!(t&&t.due&&!t.closed&&String(t.due).slice(0,10)<today());}
function lateN(field,id){return S.snap?(U.ltasks||S.snap.tasks).filter(function(t){return late(t)&&(t[field]||[]).indexOf(id)>=0;}).length:0;}
function lensOn(){return !!(U.lp||U.lprio||U.llate||U.lfoc);}
function passL(t){
  if(U.lp&&!personHit(t,U.lp))return false;
  if(U.lprio&&t.prio!==U.lprio)return false;
  if(U.llate&&!late(t))return false;
  if(U.lfoc&&F.on(t.id)!==(U.lfoc==="in"))return false;
  return true;
}
function lens(list){return lensOn()?list.filter(passL):list;}

function scope(ix){
  var s=S.snap,list=ix.top,dirs=s.directions,inis=s.initiatives,nodes=s.nodes;
  var my=fdMy();
  if(my&&S.layer==="company"){
    var ok=function(id){return my.indexOf(id)>=0;};
    list=list.filter(function(t){return my.some(function(c){return inContour(t,c,ix);});});
    dirs=dirs.filter(function(d){return ok(d.contour);});
    inis=inis.filter(function(i){return i.dirs.some(function(d){return ok(ix.dirC[d]);});});
    nodes=nodes.filter(function(n){return n.contours.some(ok)||n.dirs.some(function(d){return ok(ix.dirC[d]);});});
  }
  if(S.layer!=="company"){
    var c=S.layer;
    list=list.filter(function(t){return inContour(t,c,ix);});
    dirs=dirs.filter(function(d){return d.contour===c;});
    inis=inis.filter(function(i){return i.dirs.some(function(d){return ix.dirC[d]===c;});});
    nodes=nodes.filter(function(n){return n.contours.indexOf(c)>=0||n.dirs.some(function(d){return ix.dirC[d]===c;});});
  }
  if(S.dir){
    list=list.filter(function(t){return t.dirs.indexOf(S.dir)>=0;});
    inis=inis.filter(function(i){return i.dirs.indexOf(S.dir)>=0;});
    nodes=nodes.filter(function(n){return n.dirs.indexOf(S.dir)>=0;});
    dirs=[];
  }
  var cnt={};
  list.forEach(function(t){(t.respIds||[]).forEach(function(p){cnt[p]=(cnt[p]||0)+1;});});
  var people=s.people.filter(function(p){return (S.layer==="company"&&!my)||cnt[p.id];}).sort(function(a,b){return (cnt[b.id]||0)-(cnt[a.id]||0);});
  return {tasks:list,dirs:dirs,inis:inis,nodes:nodes,people:people,cnt:cnt};
}

/* Поле команди й диктовка */
function boxState(){
  var txt=$("cmdtxt"),has=!!txt.value.trim(),box=$("cmdbox"),lb=$("cmdlbl");
  box.className="cmdbox"+((U.rec||(has&&U.addr))?" on":"");
  lb.textContent=U.rec?"Вказівка · йде запис":"Вказівка";
  if(U.addr){var b=el("b",null,KIND[U.addr.type]+": "+U.addrName);lb.appendChild(b);}
  var mb=$("cmdmic");mb.className="ib"+(U.rec?" on":"");
  if(mb.getAttribute("data-s")!==(U.rec?"1":"0")){mb.setAttribute("data-s",U.rec?"1":"0");mb.textContent="";mb.appendChild(svg(U.rec?"stop":"mic",17,2.1));mb.title=U.rec?"Зупинити запис. Текст лишиться, можна продовжити.":"Надиктувати";mb.setAttribute("aria-label",mb.title);}
  if(U.rec){txt.scrollTop=txt.scrollHeight;}
  $("cmdgo").disabled=!has&&!U.rec;
  $("cmdx").style.visibility=(has||U.rec||U.addr)?"visible":"hidden";
  if($("ainfo"))drawAgent();
  markSay();
}
function markSay(){
  Array.prototype.forEach.call(document.querySelectorAll(".say"),function(e){e.classList.remove("say");});
  Array.prototype.forEach.call(document.querySelectorAll(".ib.rec"),function(e){e.classList.remove("on","rec");});
  if(!U.addr||!(U.rec||$("cmdtxt").value.trim()))return;
  var k=tkey(U.addr);
  Array.prototype.forEach.call(document.querySelectorAll("[data-t]"),function(e){
    if(e.getAttribute("data-t")!==k)return;
    e.classList.add("say");
    var m=e.querySelector(".micb");if(m&&U.rec){m.classList.add("on","rec");m.title="Зупинити запис";}
  });
}
function toggleDict(){
  if(!window.pult.canDictate()){$("cmdtxt").focus();return;}
  window.pult.dictate($("cmdtxt"),{onState:function(e){
    if(e.state==="listening"){U.rec=true;U.voice=true;}
    if(e.state==="idle")U.rec=false;
    boxState();
  }}).catch(function(e){
    var c=e&&e.code;U.rec=false;boxState();
    if(c==="stopped")return;
    msg("Голос не ввімкнувся"+(c?" ("+c+")":"")+". Можна набрати текст.",true);
  });
}
function clearCmd(){$("cmdtxt").value="";U.addr=null;U.addrName="";U.voice=false;boxState();}
function dropCmd(){clearCmd();setChat(false);}
function sendCmd(){
  var go=function(){
    var v=$("cmdtxt").value.trim();
    if(!v){clearCmd();return;}
    $("cmdgo").disabled=true;
    window.pult.say(U.addr||"air",v,{kind:U.voice?"voice":"text"}).then(function(){clearCmd();fdSent();msg("Вказівку поставлено в чергу");},
      function(e){msg("Вказівку не збережено. "+((e&&e.message)||""),true);boxState();});
  };
  if(U.rec)window.pult.stopDictation().then(function(){setTimeout(go,60);},function(){setTimeout(go,60);});else go();
}
function cancelCmd(){
  if(U.rec)window.pult.stopDictation().then(function(){setTimeout(dropCmd,60);},function(){setTimeout(dropCmd,60);});else dropCmd();
}
/* мікрофон на плашці: адреса команди — ця точка */
function sayTo(target,name){
  if(!fdHas("queue"))return;
  if(U.addr&&tkey(U.addr)===tkey(target)&&(U.rec||$("cmdtxt").value.trim())){setChat(true);toggleDict();return;}
  if(U.rec){msg("Спершу завершіть поточний запис: квадрат зупиняє, стрілка відправляє, хрестик скасовує.");return;}
  if(U.sideOff)setSide(false);
  setChat(true);
  U.addr=target;U.addrName=name||"";boxState();toggleDict();
}
function micBtn(target,name){
  var can=window.pult.canDictate(),slack=target.type==="person";
  var b=ibtn(can?"mic":"edit",slack?(can?"Надиктувати повідомлення в Slack":"Написати повідомлення в Slack"):(can?"Надиктувати вказівку сюди":"Написати вказівку сюди"),function(){sayTo(target,name);},"micb");
  return b;
}
function focBtn(kind,id){
  if(!F.can(kind)||!fcCan(id))return null;
  var on=F.on(id);
  var b=ibtn("target",on?"Зняти відмітку фокуса":"Відмітити: веде до фокуса",function(e,btn){F.toggle(id,btn);});
  b.style.color=on?"var(--green)":"";if(fcWait(id))b.classList.add("fwait");
  return b;
}

/* Виїзний список */
/* Рядок пошуку й список, що прокручується: для людей і будь-якого довгого переліку */
function popFind(box,ph,rows,pinned){
  var q=el("input","popq"),l=el("div","popl"),no=el("div","ehint","Нікого й нічого не знайдено"),cur=-1,vis=[];
  q.type="text";q.placeholder=ph;q.setAttribute("aria-label",ph);q.autocomplete="off";q.spellcheck=false;no.style.display="none";
  var mark=function(i){cur=i;rows.forEach(function(r){r.b.classList.remove("cur");});if(vis[i]){vis[i].b.classList.add("cur");vis[i].b.scrollIntoView({block:"nearest"});}};
  var run=function(){
    var w=norm(q.value).split(" ").filter(Boolean);
    vis=rows.filter(function(r){var n=" "+norm(r.text).replace(/[«»"(),.]/g," ");return w.every(function(x){return n.indexOf(" "+x)>=0;});});
    if(w.length&&!vis.length)vis=rows.filter(function(r){var n=norm(r.text);return w.every(function(x){return n.indexOf(x)>=0;});});
    rows.forEach(function(r){r.b.style.display=vis.indexOf(r)>=0?"":"none";});no.style.display=vis.length?"none":"";l.scrollTop=0;mark(w.length&&vis.length?0:-1);
  };
  q.oninput=run;q.onclick=function(e){e.stopPropagation();};
  q.onkeydown=function(e){
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(vis.length)mark(Math.max(0,Math.min(vis.length-1,cur+(e.key==="ArrowDown"?1:-1))));}
    else if(e.key==="Enter"){e.preventDefault();if(vis[cur])vis[cur].b.click();}
    else if(e.key==="Escape"){e.stopPropagation();closePop();}
  };
  rows.forEach(function(r){l.appendChild(r.b);});l.appendChild(no);box.appendChild(q);box.appendChild(l);run();
  l.style.maxHeight=Math.max(120,Math.min(280,window.innerHeight-(pinned||190)))+"px";
  setTimeout(function(){if(!q.isConnected)return;l.style.height=l.offsetHeight+"px";q.focus();},0);
  return {q:q,clear:function(){if(q.value){q.value="";run();}q.focus();}};
}
/* Вибір людей: обрані чипами, решта у списку з пошуком. o: people, on(id), set(id,так/ні), done(), max, text */
function pplPick(o){
  var w=el("span","ppk"),draw=function(){
    w.textContent="";
    o.people.filter(function(p){return o.on(p.id);}).forEach(function(p){
      var c=el("button","fpp on");c.type="button";c.title="Прибрати";c.setAttribute("aria-label","Прибрати: "+p.name);c.appendChild(el("span",null,p.name));c.appendChild(svg("x",11,2.4));
      c.onclick=function(e){e.stopPropagation();if(o.busy&&o.busy())return;o.set(p.id,false);draw();if(o.done)o.done();};w.appendChild(c);});
    var a=el("button","fpp ppa");a.type="button";a.setAttribute("aria-haspopup","listbox");a.appendChild(svg("plus",12,2.2));a.appendChild(el("span",null,o.text||"Людина"));
    a.onclick=function(e){e.stopPropagation();if(o.busy&&o.busy())return;
      openPop(a,"",[],null,function(box){
        var L=o.people.slice().sort(function(x,y){return (o.on(y.id)?1:0)-(o.on(x.id)?1:0)||(o.rank?o.rank(y.id)-o.rank(x.id):0)||x.name.localeCompare(y.name,"uk");}),fd;
        var rows=L.map(function(p){var b=el("button"),d=function(){b.className=o.on(p.id)?"sel":"";b.setAttribute("aria-pressed",o.on(p.id)?"true":"false");};b.type="button";b.appendChild(el("span",null,p.name));b.appendChild(svg("ok",14,2.2));
          b.onclick=function(ev){ev.stopPropagation();var was=o.on(p.id);if(!was&&o.max&&o.people.filter(function(x){return o.on(x.id);}).length>=o.max){msg("Можна обрати до "+o.max+" людей");return;}
            o.set(p.id,!was);d();draw();if(o.done)o.done();fd.clear();};
          d();return {b:b,text:p.name};});
        box.classList.add("ppp");fd=popFind(box,"Ім'я або прізвище",rows,90);
      });};
    w.appendChild(a);
  };
  draw();return w;
}
function openPop(anchor,title,items,seg,build){
  var p=$("pop");p.textContent="";
  var r=anchor.getBoundingClientRect(),box=el("div","pop");
  if(title)box.appendChild(el("div","lbl",title));
  if(seg){var sg=el("div","seg");seg.forEach(function(x){var sb=el("button",x.sel?"sel":null,x.text);sb.type="button";sb.onclick=function(e){e.stopPropagation();closePop();x.fn();};sg.appendChild(sb);});box.appendChild(sg);}
  var long=items.length>9,rows=[];
  items.forEach(function(it){
    var b=el("button",it.sel?"sel":null);b.type="button";
    var l=el("span");
    if(it.col){var q=el("i","sq");q.style.background=it.col;l.appendChild(q);}
    l.appendChild(document.createTextNode(it.text));b.appendChild(l);
    if(it.sub)b.appendChild(el("small",null,it.sub));
    b.onclick=function(e){e.stopPropagation();closePop();it.fn();};
    if(long)rows.push({b:b,text:it.text});else box.appendChild(b);
  });
  if(long)popFind(box,"Знайти",rows);
  if(build)build(box);if(U.modal||document.querySelector(".fanwin"))box.classList.add("ontop");
  p.appendChild(box);
  var left=r.right+8,top=Math.max(52,r.top-8);
  box.style.left="0px";box.style.top=top+"px";var bw=box.getBoundingClientRect().width;
  if(left+bw>window.innerWidth-8)left=r.left-bw-8;if(left<8)left=Math.max(8,window.innerWidth-8-bw);
  box.style.left=left+"px";
  var h=box.getBoundingClientRect().height;
  if(top+h>window.innerHeight-8)box.style.top=Math.max(8,window.innerHeight-8-h)+"px";
}
function closePop(){$("pop").textContent="";}

function drawRail(sc){
  var rail=$("rail");rail.textContent="";fdRailTop(rail);if(U.feed)return;
  var mk=function(on,inner,cap,label,fn){
    var b=el("button","lens"+(on?" on":""));b.type="button";b.setAttribute("aria-label",label);b.title=label;
    var i=el("i");if(typeof inner==="string")i.textContent=inner;else i.appendChild(inner);
    b.appendChild(i);b.appendChild(el("span",null,cap));
    b.onclick=function(e){e.stopPropagation();fn(b);};rail.appendChild(b);
  };
  var s=S.snap,person=s&&U.lp?byIdIn(s.people,U.lp):null;
  mk(!!person,person?initials(person.name):svg("person",18),person?person.name.split(" ")[0]:"Людина","Лінза: людина",function(b){
    if(!sc)return;
    var items=[{text:"Усі",sel:!U.lp,fn:function(){U.lp=null;U.flash=true;render();}}];
    var cntOf=function(pid){return sc.tasks.filter(function(t){return personHit(t,pid);}).length;};
    var meN=norm(window.pult.me().name),meId=null;try{meId=localStorage.getItem("pult.me");}catch(e){}
    var mine=(meId&&byIdIn(sc.people,meId))||(meN?sc.people.filter(function(p){return norm(p.name)===meN;})[0]:null)||null;
    if(!mine)items.push({text:"Моє",sub:"вказати, хто я",fn:function(){
      openPop($("rail").querySelector(".lens"),"Хто ви в цьому списку",sc.people.map(function(p){return {text:p.name,fn:function(){try{localStorage.setItem("pult.me",p.id);}catch(e){}U.lp=p.id;U.flash=true;render();}};}));
    }});
    if(mine)items.push({text:"Моє",sub:cntOf(mine.id)?plur(cntOf(mine.id),"задача","задачі","задач"):"",sel:U.lp===mine.id,fn:function(){U.lp=mine.id;U.flash=true;render();}});
    sc.people.forEach(function(p){if(mine&&p.id===mine.id)return;var n=cntOf(p.id);items.push({text:p.name,sub:n?plur(n,"задача","задачі","задач"):"",sel:U.lp===p.id,fn:function(){U.lp=p.id;U.flash=true;render();}});});
    var reopen=function(m){return function(){U.lmode=m;U.flash=true;render();var nb=$("rail").querySelector(".lens");if(nb)nb.click();};};
    openPop(b,"",items,[{text:"Виконує",sel:U.lmode==="resp",fn:reopen("resp")},{text:"Поставив",sel:U.lmode==="set",fn:reopen("set")},{text:"Усе",sel:U.lmode==="all",fn:reopen("all")}]);
  });
  var sq=null;if(U.lprio){sq=el("span","sq");sq.style.background=PC[U.lprio];}
  mk(!!U.lprio,sq||svg("flag",18),U.lprio||"Важливість","Лінза: важливість",function(b){
    var items=[{text:"Усі",sel:!U.lprio,fn:function(){U.lprio=null;U.flash=true;render();}}];
    PRIO.forEach(function(p){items.push({text:p,col:PC[p],sel:U.lprio===p,fn:function(){U.lprio=p;U.flash=true;render();}});});
    openPop(b,"",items);
  });
  var t=svg("clock",19,2.2);t.style.color="var(--p1,#f39489)";
  mk(U.llate,t,"Прострочено",U.llate?"Лінза «Прострочено» увімкнена: показано лише прострочене":"Лінза: лише прострочені задачі",function(){U.llate=!U.llate;U.flash=true;render();});
  var ft=svg("target",19,2.2);ft.style.color="#6fdc9a";
  mk(!!U.lfoc,ft,"Фокус",U.lfoc?"Лінза «Фокус» увімкнена: показано лише те, що веде до фокусів":"Лінза: лише задачі у фокусі",function(){U.lfoc=U.lfoc?null:"in";U.flash=true;render();});
}

/* Стопка «Де я стою» */
function go(layer,dir,from){
  var rect=from&&from.getBoundingClientRect?from.getBoundingClientRect():null;
  S.layer=layer;S.dir=dir||null;U.tab=null;closePop();render();
  if(rect)fly(rect);
}
function fly(rect){
  try{if(window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;}catch(e){}
  var to=$("stack").lastElementChild;if(!to)return;
  var r2=to.getBoundingClientRect(),g=el("div","ghost");
  g.style.left=rect.left+"px";g.style.top=rect.top+"px";g.style.width=rect.width+"px";g.style.height=rect.height+"px";
  document.body.appendChild(g);to.style.visibility="hidden";
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    g.style.transform="translate("+(r2.left-rect.left)+"px,"+(r2.top-rect.top)+"px) scale("+(r2.width/rect.width)+","+(r2.height/rect.height)+")";g.style.opacity=".6";
  });});
  setTimeout(function(){g.remove();to.style.visibility="";},400);
}
function dcol(d){
  var c=ccol(d&&d.contour);
  if(CC!==CC2||!d||!S.snap)return "color-mix(in srgb,"+c+" 58%,#ffffff)";
  var sib=S.snap.directions.filter(function(x){return x.contour===d.contour;}).sort(function(a,b){return a.name.localeCompare(b.name,"uk");}),i=0;
  sib.forEach(function(x,k){if(x.id===d.id)i=k;});
  var t=sib.length>1?i/(sib.length-1)*2-1:0;
  var kd=50,kl=55;return t<0?"color-mix(in srgb,"+c+" "+Math.round(100+t*kd)+"%,#000000)":"color-mix(in srgb,"+c+" "+Math.round(100-t*kl)+"%,#ffffff)";
}
function layerCol(){
  var s=S.snap;if(!s)return "var(--data)";
  if(S.dir){var d=byIdIn(s.directions,S.dir);if(d)return dcol(d);}
  if(S.layer!=="company")return ccol(S.layer);
  return "var(--data)";
}
function drawStack(){
  var st=$("stack"),s=S.snap;st.textContent="";
  var items=[{type:"company",id:"company",kind:"Компанія",name:fdCo(),who:"Уся компанія",desc:"",col:"var(--data)",go:function(){go("company",null);}}];
  if(s&&S.layer!=="company"){
    var c=byIdIn(s.contours,S.layer);
    if(c)items.push({type:"contour",id:c.id,kind:"Контур",name:c.name,who:(c.resp.join(", ")||"без відповідального")+", відповідальний"+(c.helper.length?"\n"+c.helper.join(", ")+", помічник":""),desc:c.short||"",col:ccol(c.id),go:function(){go(c.id,null);}});
  }
  if(s&&S.dir){
    var d=byIdIn(s.directions,S.dir);
    if(d)items.push({type:"direction",id:d.id,kind:"Напрям",name:d.name,who:(d.owner.join(", ")||"без власника")+", власник",desc:d.short||"",col:dcol(d),go:function(){}});
  }
  items.forEach(function(it,i){
    if(i<items.length-1){
      var b=el("button","crumb");b.type="button";b.style.setProperty("--c",it.col);b.appendChild(el("span",null,it.name));b.appendChild(el("small",null,it.kind));b.onclick=it.go;st.appendChild(b);return;
    }
    var h=el("div","here");h.style.setProperty("--c",it.col);h.setAttribute("data-t",it.type+"|"+it.id);
    var k=el("div","hk");k.appendChild(el("div","hn",it.name));k.appendChild(micBtn({type:it.type,id:it.id},it.name));h.appendChild(k);
    h.appendChild(el("div","hw",it.kind+" · "+it.who));
    if(it.desc)h.appendChild(el("div","hd",it.desc));
    st.appendChild(h);
  });
}
function setChat(on){
  if(on&&!fdHas("queue"))return;
  if(!on){var ad=agentNow();if(ad&&ad.state==="done")U.doneSeen=ad.at;U.forceBox=false;}
  U.chat=!!on;$("chat").className="chat"+(on?" open":"");fdDrawer(on);
  drawAgent();
  if(on){var q=$("queue");q.scrollTop=q.scrollHeight;}
}

/* Черга команд */
function targetName(t){
  var s=S.snap;if(!t||t.type==="air")return "";
  if(t.type==="company")return fdCo();
  if(!s)return "";
  var src={contour:s.contours,direction:s.directions,node:s.nodes,initiative:s.initiatives,person:s.people,task:s.tasks.concat(S.closed||[]),auto:s.autos}[t.type];
  var x=byIdIn(src,t.id);
  if(x)return x.name||x.title||"";
  if(t.name)return t.name;
  if(t.type==="focus"){var f=null;["company"].concat(s.contours.map(function(c){return c.id;}),s.directions.map(function(d){return d.id;})).some(function(l){f=byIdIn(window.pult.focuses(l),t.id);return !!f;});return f?f.text:"";}
  return "";
}
function targetCol(t){
  var s=S.snap;if(!s||!t)return "var(--mute)";
  if(t.type==="task"){var x=byIdIn(s.tasks.concat(S.closed||[]),t.id);return (x&&PC[x.prio])||"var(--mute)";}
  if(t.type==="contour")return ccol(t.id);
  if(t.type==="direction"){var d=byIdIn(s.directions,t.id);return d?ccol(d.contour):"var(--mute)";}
  if(t.type==="focus")return "var(--green)";
  return "var(--mute)";
}
/* Агент: стан над кнопкою, план навпроти вказівок, звіт */
function agentNow(){var a=null;try{a=window.pult.agentState();}catch(e){}return a;}
function agentBusy(a){return !!(a&&(a.state==="asked"||a.state==="planning"||a.state==="executing")&&Date.now()-(a.at||0)<600000);}
function syncFix(){Array.prototype.forEach.call(document.querySelectorAll(".qfix"),function(f){U.fix[f.getAttribute("data-fix")]=f.value;});}
function sendFix(c,text){
  text=String(text||"").trim();
  if(!text){msg("Напишіть поправку, потім Enter або стрілка");return;}
  U.aerr=false;U.amsg="Відправляю уточнення…";drawAgent();
  window.pult.say(c.target,(c.text||"")+"\nУточнення: "+text,{kind:"text"}).then(function(nid){return window.pult.cancel(c.id).then(function(){return nid;});}).then(function(nid){
    delete U.dec[c.id];delete U.fix[c.id];
    if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
    return (U.wait=true,window.pult).agentRun("plan",{only:[String(nid),String(c.id)]}).then(function(){U.amsg="Уточнення відправлено";drawQueue();$("agent").disabled=true;});
  }).catch(agentFail("Уточнення не відправлено. "));
}
/* Вказівки, яких немає у відкритому плані: агент їх ще не читав */
function unread(a){
  if(!a||a.state!=="plan"||!(a.items||[]).length)return [];
  var m={};a.items.forEach(function(x){m[x.cmd]=1;});
  return window.pult.commands().filter(function(c){return !m[c.id];}).map(function(c){return c.id;});
}
function drawAgent(){
  syncFix();
  var a=agentNow(),st=a&&a.state,box=$("ainfo"),btn=$("agent"),n=window.pult.commands().length,busy=agentBusy(a);
  var plan=st==="plan"&&a.items&&a.items.length;
  if(plan&&U.planAt!==a.at){U.planAt=a.at;var kd={};a.items.forEach(function(x){var d=U.dec[x.cmd];if(d==="yes"&&x.can!==false||d==="no")kd[x.cmd]=d;});U.dec=kd;U.fix={};}
  var cnt={yes:0,no:0,fix:0};if(plan)a.items.forEach(function(x){var d=U.dec[x.cmd];if(d==="fix"&&!(U.fix[x.cmd]||"").trim())return;if(d)cnt[d]++;});
  box.textContent="";box.className="ainfo"+(busy?" work":"");
  var line=function(t){box.appendChild(el("div",null,t));};
  if(U.amsg){line(U.amsg);if(U.aerr)box.className="ainfo err";}
  else if(busy)line(st==="asked"?"Буджу агента…":(st==="planning"?"Агент читає чергу…":"Агент виконує план…"));
  else if(plan){
    fdPlanInfo(box,a);
  }
  else if(st==="error"){line("Агент: "+(a.note||"помилка"));box.className="ainfo err";}
  else if(st==="done"){
    var bad=(a.report||[]).filter(function(r){return !r.ok;});
    line(bad.length?"Готово, крім:":"Готово");fdDoneClose(a,bad.length);
    bad.forEach(function(r){
      var row=el("div","ar");row.appendChild(el("b",null,r.ok?"✓":"✗"));row.appendChild(el("span",null,r.text||""));
      if(r.url&&String(r.url).indexOf("https://")===0){var l=el("a","nl");l.appendChild(svg("notion",18));l.href=r.url;l.target="_blank";l.rel="noopener";l.title="Відкрити в Notion";l.setAttribute("aria-label","Відкрити в Notion");row.appendChild(l);}
      if(!r.ok)row.style.color="var(--p1)";
      box.appendChild(row);
    });
  }
  var review=(busy||plan||(st==="done"&&U.doneSeen!==a.at&&(a.report||[]).length))&&!U.forceBox&&!U.rec&&!U.addr&&!$("cmdtxt").value.trim();
  $("chat").classList.toggle("review",!!review);$("newcmd").style.display=review?"":"none";
  var lab="Агент, дій";
  if(plan){
    var parts=[];if(cnt.yes)parts.push("виконати "+cnt.yes);if(cnt.no)parts.push("відхилити "+cnt.no);if(cnt.fix)parts.push("уточнити "+cnt.fix);
    var un=unread(a).length;lab=parts.length?"Застосувати: "+parts.join(", "):un?"Агент, прочитай нові ("+un+")":"Оберіть рішення по вказівках";
  }
  btn.textContent=busy?(st==="executing"?"Агент виконує…":"Агент читає чергу…"):lab;
  btn.disabled=busy||(plan?!(cnt.yes+cnt.no+cnt.fix+unread(a).length):!n);
}
function agentFail(pre){return function(e){U.amsg=pre+((e&&e.message)||"");U.aerr=true;drawAgent();};}
function agentClick(){
  var a=agentNow(),plan=a&&a.state==="plan"&&a.items&&a.items.length;
  U.aerr=false;
  if(!plan){
    U.amsg="Буджу агента…";drawAgent();$("agent").disabled=true;
    (U.wait=true,window.pult).agentRun("plan").then(function(){U.amsg="Агент працює, зазвичай 1–2 хвилини.";drawAgent();$("agent").disabled=true;},agentFail("Агента не вдалося розбудити. "));
    return;
  }
  syncFix();
  var un=unread(a),any=a.items.some(function(x){var d=U.dec[x.cmd];return d==="yes"||d==="no"||(d==="fix"&&(U.fix[x.cmd]||"").trim());});
  if(!any){
    if(!un.length)return;
    U.amsg="Буджу агента…";drawAgent();$("agent").disabled=true;
    (U.wait=true,window.pult).agentRun("plan",{only:un}).then(function(){U.amsg="Агент читає нові вказівки. План за 1–2 хв.";drawAgent();$("agent").disabled=true;},agentFail("Агента не вдалося розбудити. "));
    return;
  }
  var cmds={};window.pult.commands().forEach(function(c){cmds[c.id]=c;});
  var yes=[],skip=[],jobs=[],redo=[];
  a.items.forEach(function(x){
    var d=U.dec[x.cmd],c=cmds[x.cmd],fx=(U.fix[x.cmd]||"").trim();
    if(d==="yes"&&x.can!==false){yes.push(x.cmd);return;}
    skip.push(x.cmd);
    if(!c)return;
    if(d==="no")jobs.push(window.pult.cancel(c.id));
    else if(d==="fix"&&fx)jobs.push(window.pult.say(c.target,(c.text||"")+"\nУточнення: "+fx,{kind:"text"}).then(function(nid){redo.push(String(nid),String(c.id));return window.pult.cancel(c.id);}));
  });
  var fixes=a.items.some(function(x){return U.dec[x.cmd]==="fix"&&(U.fix[x.cmd]||"").trim();});
  U.amsg="Застосовую ваші рішення…";drawAgent();$("agent").disabled=true;
  Promise.all(jobs).then(function(){
    var keep={};yes.forEach(function(id){keep[id]="yes";});U.dec=keep;U.fix={};
    if(yes.length){U.replan=fixes;return (U.wait=true,window.pult).agentRun("go",skip).then(function(){U.amsg="Агент виконує схвалене…";drawAgent();$("agent").disabled=true;});}
    if(fixes)return (U.wait=true,window.pult).agentRun("plan",redo.length?{only:redo}:undefined).then(function(){U.amsg="Уточнення відправлено";drawAgent();$("agent").disabled=true;});
    U.amsg="Прибрано";drawQueue();
  }).catch(agentFail("Не вдалося застосувати рішення. "));
}
function drawQueue(){
  var q=$("queue"),list=window.pult.commands();
  var ae=document.activeElement;if(ae&&ae.className==="qfix"&&q.contains(ae)){U.qdirty=true;drawAgent();return;}
  var keepTop=q.scrollTop;
  U.qdirty=false;q.textContent="";
  $("qn").textContent=list.length||"";$("qn2").textContent=list.length||"";if($("qfabn"))$("qfabn").textContent=list.length||"";fdQTick(list);
  drawAgent();
  var ag=agentNow(),plans={},showPlan=ag&&(ag.state==="plan"||ag.state==="executing");
  if(showPlan)(ag.items||[]).forEach(function(x){plans[x.cmd]=x;});
  if(!list.length){q.appendChild(el("div","qnone","Черга порожня"));return;}
  list.forEach(function(c){
    var it=el("div","qi"),m=el("div","qm"),a=el("div","qa");
    var i=el("i");i.style.background=targetCol(c.target);a.appendChild(i);
    a.appendChild(document.createTextNode(KIND[c.target&&c.target.type]||"Вказівка"));
    var nm=targetName(c.target);if(nm)a.appendChild(el("b",null,nm));
    m.appendChild(a);
    var text=c.text;
    if(c.kind==="drag"&&c.move)text="Перетягнуто: "+(c.move.to!=null&&c.move.from!=null&&c.move.to<c.move.from?"вище, зробити раніше":"нижче, зробити пізніше");
    m.appendChild(el("div","qt",text||""));
    var pi=plans[c.id];
    if(!pi&&ag&&ag.state==="plan"&&unread(ag).length)m.appendChild(el("div","qnew","Агент ще не читав цю вказівку"));
    if(pi){
      var qp=el("div","qp"+(pi.can===false?" no":""));
      if(pi.understood){qp.appendChild(el("b",null,"Зрозумів: "));qp.appendChild(document.createTextNode(pi.understood));qp.appendChild(el("br"));}
      qp.appendChild(el("b",null,fdAsk(pi)?"Питання: ":(pi.can===false?"Не можу: ":"Зроблю: ")));qp.appendChild(document.createTextNode(pi.action||""));
      m.appendChild(qp);
      if(ag.state==="plan"){
        var d=U.dec[c.id],row=el("div","qd");
        var mk=function(key,label){var b=el("button","d-"+key+(d===key?" on":""),label);b.type="button";b.onclick=function(e){e.stopPropagation();U.dec[c.id]=d===key?null:key;drawQueue();if(U.dec[c.id]==="fix"){var f=$("queue").querySelector('[data-fix="'+c.id+'"]');if(f)f.focus();}};row.appendChild(b);};
        var ask=fdAsk(pi);if(pi.can!==false)mk("yes","Так");if(ask)mk("fix","Відповісти");mk("no",pi.can===false?"Прибрати":"Ні");if(!ask)mk("fix","Змінити");
        m.appendChild(row);
        if(d)it.className="qi "+d;
        if(d==="fix"){
          var fx=el("textarea","qfix");fx.setAttribute("data-fix",c.id);fx.placeholder=fdAsk(pi)?"Ваша відповідь агенту":"Як змінити";fx.value=U.fix[c.id]||"";
          var upd=function(){U.fix[c.id]=fx.value;drawAgent();};
          fx.oninput=upd;fx.onkeyup=upd;fx.onchange=upd;fx.onblur=function(){upd();if(U.qdirty)setTimeout(drawQueue,0);};
          fx.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendFix(c,fx.value);}};
          var fr=el("div","qfr");fr.appendChild(fx);
          var fs=ibtn("enter","Відправити уточнення",function(){sendFix(c,fx.value);});fs.className="ib fsend";fr.appendChild(fs);
          m.appendChild(fr);
        }
      }
    }
    it.appendChild(m);
    if(c.kind!=="drag")it.appendChild(ibtn("edit","Змінити",function(){
      if($("cmdtxt").value.trim()||U.rec){msg("У полі вказівки вже є текст. Відправте або скасуйте його.");return;}
      window.pult.cancel(c.id).then(function(){
        setChat(true);$("cmdtxt").value=c.text||"";U.addr=c.target&&c.target.type!=="air"?c.target:null;U.addrName=nm;U.voice=c.kind==="voice";boxState();$("cmdtxt").focus();
      },function(e){msg("Не вдалося змінити вказівку. "+((e&&e.message)||""),true);});
    }));
    it.appendChild(ibtn("x","Прибрати з черги",function(){window.pult.cancel(c.id).catch(function(e){msg("Не вдалося прибрати вказівку. "+((e&&e.message)||""),true);});}));
    q.appendChild(it);
  });
  if(U.qlen!=null&&list.length>U.qlen)q.scrollTop=q.scrollHeight;else q.scrollTop=keepTop;
  U.qlen=list.length;
}

/* Фокус шару: вузькі зелені мітки в рядку меню, текст і правка у вікні по центру */
function focusName(){return S.dir?"Фокус напряму":(S.layer==="company"?"Фокус компанії":"Фокус контуру");}
function focusChips(){
  if(fdTop())return el("div","fchips");
  var box=el("div","fchips"),slots=F.slots(),have=F.list(),used={},nm=focusName();
  have.forEach(function(f){
    var order=f.order||1;used[order]=true;
    var b=el("button","fchip");b.type="button";b.title=nm+(slots>1?" "+order:"")+": "+f.text;b.setAttribute("aria-label",b.title);b.setAttribute("data-t","focus|"+f.id);
    b.appendChild(svg("target",15,2.2));if(slots>1)b.appendChild(document.createTextNode(order));
    b.onclick=function(){openModal({kind:"focus",order:order,layer:F.layer(),name:nm+(slots>1?" "+order:"")});};box.appendChild(b);
  });
  if(!fcLay(F.layer()))return box;
  var free=0;for(var i=1;i<=slots;i++){if(!used[i]){free=i;break;}}
  if(free){
    var a=el("button","fchip add","+");a.type="button";a.title="Додати: "+nm.toLowerCase();a.setAttribute("aria-label",a.title);a.appendChild(svg("target",15,2.2));
    a.onclick=function(){openModal({kind:"focus",order:free,layer:F.layer(),name:nm+(slots>1?" "+free:""),edit:true});};box.appendChild(a);
  }
  fanBtn(box);
  return box;
}
function noSetBy(){return U.lp&&U.lmode!=="resp"&&S.snap&&!S.snap.tasks.some(function(t){return (t.setByIds||[]).length;});}
function lensBar(shown,total){
  var b=el("div","lensbar"),parts=[];
  if(U.lp){var p=byIdIn(S.snap.people,U.lp);if(p)parts.push(p.name+(U.lmode==="set"?", поставив":(U.lmode==="all"?", усе своє":"")));}
  if(U.lprio)parts.push(U.lprio);
  if(U.llate)parts.push("прострочено");
  if(U.lfoc)parts.push(U.lfoc==="in"?"у фокусі":"поза фокусом");
  b.appendChild(el("b",null,"Лінза: "+parts.join(" · ")));
  if(noSetBy()){var w=el("span",null,"Поле «Хто поставив» ще не завантажено.");w.style.color="var(--p2,#f0a04b)";b.appendChild(w);}
  else b.appendChild(el("span",null,"показано "+shown+" з "+plur(total,"задачі","задач","задач")));
  var x=el("button",null,"Скинути");x.type="button";x.onclick=function(){U.lp=null;U.lprio=null;U.llate=false;U.lfoc=null;U.flash=true;render();};b.appendChild(x);
  return b;
}
/* Текст із Notion: прибираємо службову розмітку, лишаємо читабельні рядки */
function mdView(text){
  var box=el("div","md");
  String(text||"").replace(/<br\s*\/?>/gi,"\n").split("\n").forEach(function(line){
    var l=line.replace(/<[^>]*>/g,"").replace(/\{[a-z-]+="[^"]*"\}/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/\*\*|__|`/g,"").replace(/\s+$/,"").replace(/^\s+/,"");
    if(!l||/^-{3,}$/.test(l))return;
    var m;
    if((m=/^#{1,6}\s+(.*)$/.exec(l))){box.appendChild(el("div","h",m[1]));return;}
    if((m=/^[-*]\s+\[( |x|X)\]\s+(.*)$/.exec(l))){box.appendChild(el("div","li",(m[1]===" "?"☐ ":"☑ ")+m[2]));return;}
    if((m=/^[-*]\s+(.*)$/.exec(l))){box.appendChild(el("div","li","• "+m[1]));return;}
    box.appendChild(el("div",null,l));
  });
  if(!box.firstChild)box.appendChild(el("div",null,"Опису немає"));
  return box;
}
function setSide(off){
  U.sideOff=!!off;try{localStorage.setItem("pult.sideOff",off?"1":"0");}catch(e){}
  $("side").className="side"+(off?" off":"");
  if(S.snap)setTimeout(render,0);
}

/* Меню й плашки */
function tabsFor(sc){
  var t=[];
  if(S.dir)t.push(["tasks","Задачі",lens(sc.tasks).length]);
  if(S.layer==="company"&&!fdMy())t.push(["contours","Контури",S.snap.contours.length]);
  if(!S.dir)t.push(["dirs","Напрями",sc.dirs.length]);
  t.push(["people","Люди",sc.people.length]);
  /* база не підключена й даних немає: вкладку не показуємо */
  if(fdBase("initiative")||S.snap.initiatives.length)t.push(["inis","Ініціативи",sc.inis.length]);
  if(fdBase("node")||S.snap.nodes.length)t.push(["nodes","Вузли",sc.nodes.length]);
  if(!S.dir&&(S.layer!=="company"||U.lp))t.push(["tasks","Задачі",lens(sc.tasks).length]);
  return t;
}
function tabRow(tabs){
  var r=el("div","tabs");
  var sg=el("div","sgm");r.appendChild(sg);
  tabs.forEach(function(t){
    var b=el("button",U.tab===t[0]?"sel":null);b.type="button";b.appendChild(document.createTextNode(t[1]));b.appendChild(el("small",null,t[2]));
    b.onclick=function(){U.tab=t[0];render();};sg.appendChild(b);
  });
  r.appendChild(focusChips());
  return r;
}
function plate(o){
  var fon=F.on(o.id);
  var p=el("div","pl"+(fon?" foc":"")+(o.dim?" dim":"")+(o.sel?" sel":"")+(o.kind==="person"?" person":""));
  p.setAttribute("data-t",o.kind+"|"+o.id);p.tabIndex=0;p.setAttribute("role","button");
  if(o.col){p.style.borderTopColor=o.col;p.style.setProperty("--c",o.col);}
  var top=el("div","plt"),h=el("div","plh"),l=el("div");
  var n=el("div","pn",o.name);if(fon)p.appendChild(ftarget(64,"fbig"));
  l.appendChild(n);if(o.who)l.appendChild(el("div","pw",o.who));h.appendChild(l);
  var bs=el("div","pb"),fb=focBtn(o.kind,o.id);if(fb)bs.appendChild(fb);
  bs.appendChild(micBtn({type:o.kind,id:o.id},o.name));h.appendChild(bs);
  top.appendChild(h);if(o.desc&&o.kind!=="contour"&&o.kind!=="direction")top.appendChild(el("div","pd",o.desc));p.appendChild(top);
  if(o.cnt!=null&&!o.dense){
    var kv=el("div","kv",String(o.cnt));kv.appendChild(el("small",null,tfoot(o.cnt).replace(/^\d+\s*/,"")));
    if(o.late){var lp=el("span","lpill",plur(o.late,"прострочена","прострочені","прострочених"));kv.appendChild(lp);}
    p.appendChild(kv);
  }
  if(o.chart&&!o.dense){
    var bars=el("div","mc"),mx=Math.max.apply(null,o.chart.map(function(c){return c.n;}).concat([1]));
    o.chart.forEach(function(c,k){var bc=el("div","mcc k"+k);bc.title=c.label+": "+c.n;var tr=el("span");if(c.n){tr.appendChild(el("b",null,c.n));var bi=el("i");bi.style.height="calc((100% - 20px)*"+(c.n/mx).toFixed(3)+")";tr.appendChild(bi);}bc.appendChild(tr);bc.appendChild(el("em",null,c.label));bars.appendChild(bc);});
    top.style.flex="0 0 auto";p.appendChild(bars);p.classList.add("big");
  }
  var f=el("div","pf"),fl=el("span",null,o.foot||"");if(o.late){var lb=el("b","lt");lb.title=plur(o.late,"прострочена задача","прострочені задачі","прострочених задач");lb.appendChild(svg("clock",13,2.4));lb.appendChild(document.createTextNode(o.late));fl.appendChild(lb);}f.appendChild(fl);if(o.dense){h.removeChild(bs);f.appendChild(bs);}p.appendChild(f);fdPlateBadge(p,o);
  var act=function(){
    if(U.addr&&tkey(U.addr)===o.kind+"|"+o.id&&(U.rec||$("cmdtxt").value.trim())){sendCmd();return;}
    o.open(p);
  };
  p.onclick=act;p.onkeydown=function(e){if(e.target===p&&(e.key==="Enter"||e.key===" ")){e.preventDefault();act();}};
  return p;
}
function prChart(L){return PRIO.map(function(pr){return {label:pr,n:L.filter(function(t){return t.prio===pr;}).length};});}
function tfoot(n){return n?plur(n,"задача","задачі","задач"):"задач немає";}
function gridOf(sc,ix){
  var s=S.snap,items=[],only=false;U.ltasks=sc.tasks;
  if(U.tab==="contours"){
    s.contours.slice().sort(function(a,b){return a.name.localeCompare(b.name,"uk");}).forEach(function(c){
      var TS=lens(ix.top.filter(function(t){return inContour(t,c.id,ix);})),n=TS.length;
      items.push({late:TS.filter(late).length,chart:prChart(TS),cnt:n,kind:"contour",id:c.id,name:c.name,who:c.resp.join(", ")||"без відповідального",desc:c.short,foot:tfoot(n),col:CC[cnum(c)],dim:lensOn()&&!n&&!owns((c.respIds||[]).concat(c.helperIds||[])),open:function(e){go(c.id,null,e);}});
    });
  }else if(U.tab==="dirs"){
    var ord={};s.contours.forEach(function(c){ord[c.id]=c.name;});
    sc.dirs.slice().sort(function(a,b){return (ord[a.contour]||"я").localeCompare(ord[b.contour]||"я","uk")||a.name.localeCompare(b.name,"uk");}).forEach(function(d){
      var TS=lens(sc.tasks.filter(function(t){return t.dirs.indexOf(d.id)>=0;})),n=TS.length;
      items.push({chart:prChart(TS),cnt:n,kind:"direction",id:d.id,name:d.name,who:d.owner.join(", ")||"без власника",desc:d.short,late:TS.filter(late).length,foot:tfoot(n),col:CC===CC2?dcol(d):ccol(d.contour),dim:lensOn()&&!n&&!(only&&F.on(d.id))&&!owns(d.ownerIds),open:function(e){go(d.contour||"company",d.id,e);}});
    });
  }else if(U.tab==="people"){
    sc.people.forEach(function(p){
      var n=sc.cnt[p.id]||0;
      var mine=lens(sc.tasks.filter(function(t){return (t.respIds||[]).indexOf(p.id)>=0;}));
      var chart=PRIO.map(function(pr){return {label:pr,n:mine.filter(function(t){return t.prio===pr;}).length,col:PC[pr]};});
      var hasStage=sc.tasks.some(function(t){return t.stage;}),work=mine.filter(function(t){return t.stage==="work";}).length;
      items.push({cnt:mine.length,late:mine.filter(late).length,kind:"person",id:p.id,name:p.name,chart:chart,foot:tfoot(mine.length)+(hasStage&&mine.length?" · в роботі "+work:""),sel:U.lp===p.id,open:function(){U.lp=p.id;U.tab="tasks";U.flash=true;render();}});
    });
  }else if(U.tab==="inis"){
    sc.inis.forEach(function(i){
      var dim=(U.llate&&!lateN("initiatives",i.id))||(U.lp&&!pOwn(i.memberIds,"initiatives",i.id));
      items.push({kind:"initiative",id:i.id,name:i.name,who:i.members.join(", "),desc:i.about,late:lateN("initiatives",i.id),foot:i.typ||"",dim:!!dim,open:function(){openModal({kind:"initiative",id:i.id});}});
    });
  }else if(U.tab==="nodes"){
    sc.nodes.forEach(function(n){
      var a=s.autos.filter(function(x){return x.node===n.id;}).length;
      var dim=(U.llate&&!lateN("nodes",n.id))||(U.lp&&!pOwn(n.execIds,"nodes",n.id));
      items.push({kind:"node",id:n.id,name:n.name,who:n.exec.join(", ")||"без виконавця",late:lateN("nodes",n.id),foot:(n.state||"")+(a?" · "+plur(a,"автоматизація","автоматизації","автоматизацій"):""),dim:!!dim,open:function(){openModal({kind:"node",id:n.id});}});
    });
  }
  var g=el("div","grid"),n=items.length;
  if(!n){g.style.display="block";g.appendChild(el("div","empty","Тут порожньо"));return g;}
  var wide=$("main").clientWidth||1000,dense=n>8;
  var cols=dense?(wide>=880?6:(wide>=620?4:3)):(wide>=700?4:(wide>=480?3:2));
  if(dense)g.className="grid dense";
  g.style.gridTemplateColumns="repeat("+cols+",minmax(0,1fr))";
  g.style.gridAutoRows="minmax("+(dense?104:128)+"px,1fr)";
  if(U.tab==="dirs"&&fdTop()){fdGroups(g,items,sc,ix,cols,dense);return g;}
  items.forEach(function(o){o.dense=dense;g.appendChild(plate(o));});
  return g;
}
function strip(sc){
  var list=lens(sc.tasks),can=S.layer!=="company";
  var st=el(can?"button":"div","strip");if(can){st.type="button";st.onclick=function(){U.tab="tasks";render();};}
  var big=el("div","big");big.appendChild(el("b",null,list.length));big.appendChild(el("span",null,list.length===1?"відкрита задача":"відкритих задач"+(lensOn()?" за лінзою":"")));st.appendChild(big);
  var mid=el("div","mid"),bar=el("div","bar"),leg=el("div","leg");
  PRIO.concat([null]).forEach(function(p){
    var n=list.filter(function(t){return p?t.prio===p:PRIO.indexOf(t.prio)<0;}).length;if(!n&&!p)return;
    var col=p?PC[p]:"var(--line)";
    if(n){var seg=el("span");seg.style.flex=n+" 1 0";seg.style.background=col;bar.appendChild(seg);}
    var l=el("span"),i=el("i");i.style.background=col;l.appendChild(i);l.appendChild(document.createTextNode(p||"Без важливості"));l.appendChild(el("b",null,n));leg.appendChild(l);
  });
  mid.appendChild(bar);mid.appendChild(leg);st.appendChild(mid);
  if(can){var o=el("span","open","Відкрити");st.appendChild(o);}
  return st;
}

/* Натискання на саму плашку відкриває задачу. Кнопки, поля й виділений текст не чіпаємо */
function tapOpen(c,e){
  if($("pop").firstChild||Date.now()-(U.sideCut||0)<700)return;/* перше натискання лише згортає відкрите */
  if(e.target.closest("button,a,input,textarea,select,label,[role=button],.adv,.evcm,.arate"))return;
  try{if(String(window.getSelection()).trim())return;}catch(x){}
  if(c._open){e.stopPropagation();c._open();}
}
/* плашка натискається вся; з клавіатури відкриває назва */
function tapOn(c,tt){
  c.classList.add("tap");c.addEventListener("click",function(e){tapOpen(c,e);});
  tt.tabIndex=0;tt.setAttribute("aria-label","Відкрити: "+tt.textContent);tt.onkeydown=function(e){if(e.key==="Enter"&&e.target===tt){e.preventDefault();c._open();}};
}
/* Задачі */
function scrTask(t,ix,nested){
  var k=ix.kids[t.id]||[],frag=document.createDocumentFragment(),open=!!S.open[t.id];
  var tfon=F.on(t.id);
  var a=el("article","tk"+(tfon?" foc":"")+(k.length&&!nested?" mother":"")+(open?" open":""));
  a.style.setProperty("--c",PC[t.prio]||"var(--line)");a.setAttribute("data-t","task|"+t.id);
  var L=el("div","tkl"),sq=el("span","sq");sq.title=t.prio||"Без важливості";if(!U.mine)L.appendChild(sq);else{a.classList.add("my");if(tfon){var fi=ftarget(20,"ft");fi.setAttribute("title","У фокусі");L.appendChild(fi);}}
  if(tfon&&!U.mine&&!fcCan(t.id)){var fs=ftarget(20,"ft");fs.setAttribute("title","У фокусі");L.appendChild(fs);}
  if(!t.closed&&!U.mine&&F.can("task")&&fcCan(t.id)){
    var fb=el("button","fq"+(tfon?" on":"")+(fcWait(t.id)?" wait":""));fb.type="button";
    var fl=tfon?"Зняти відмітку фокуса":"Відмітити: веде до фокуса";fb.title=fl;fb.setAttribute("aria-label",fl);fb.setAttribute("aria-pressed",tfon?"true":"false");
    fb.innerHTML='<svg aria-hidden="true" width="14" height="14" viewBox="0 0 280 280"><circle cx="140" cy="140" r="112" fill="none" stroke="currentColor" stroke-width="28"></circle><circle cx="140" cy="140" r="58" fill="none" stroke="currentColor" stroke-width="28"></circle><circle cx="140" cy="140" r="22" fill="currentColor"></circle></svg>';
    fb.onclick=function(e){e.stopPropagation();F.toggle(t.id,fb);};L.appendChild(fb);
  }
  a.appendChild(L);
  var C=el("div","tkc");
  var tt=el("div","tt",t.title);if(t.closed)tt.appendChild(el("small",null," · закрите"));C.appendChild(tt);
  var m=el("div","tkm");
  if(k.length){
    var kb=el("button","kb");kb.type="button";kb.setAttribute("aria-expanded",open?"true":"false");
    var lab=(open?"Сховати ":"Показати ")+plur(k.length,"підзадачу","підзадачі","підзадач");kb.title=lab;kb.setAttribute("aria-label",lab);
    var ch=el("span","chev");ch.innerHTML='<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';
    kb.appendChild(ch);kb.appendChild(el("span","kn",String(k.length)));
    kb.onclick=function(e){e.stopPropagation();S.open[t.id]=!S.open[t.id];render();};m.appendChild(kb);
  }
  if(U.mine)mnMeta(m,t);
  if(t.tag)m.appendChild(el("span","mtag",t.tag));
  var rs=el("span","tr2",t.sub!=null?t.sub:(t.resp.length?t.resp.join(", "):"без відповідального"));if(t.sub==null&&!t.closed)edOn(rs,t,"resp");m.appendChild(rs);
  C.appendChild(m);a.appendChild(C);
  var R=el("div","tkr");
  var lt=late(t),tdd=el("div","td"+(lt?" lt":"")+(t.due?"":" none"));
  if(lt){tdd.title="Прострочено";tdd.appendChild(svg("clock",18));}
  tdd.appendChild(document.createTextNode(t.due?shortDate(t.due):"без терміну"));if(!t.closed)edOn(tdd,t,"due");R.appendChild(tdd);
  var tb=el("div","tb");
  if(!t.closed)tb.appendChild(micBtn({type:t.auto?"auto":"task",id:t.id},t.title));
  a._open=function(){openModal(t.auto?{kind:"page",id:t.id,name:t.title,label:t.tag}:{kind:"task",id:t.id});};
  if(typeof t.id==="string"&&t.id.indexOf("https://")===0){
    var l=el("a","ib");l.href=t.id;l.target="_blank";l.rel="noopener";l.setAttribute("aria-label","Відкрити в Notion");l.title="Відкрити в Notion";l.appendChild(svg("notion",18));tb.appendChild(l);
  }
  R.appendChild(tb);a.appendChild(R);
  a.onclick=function(e){if(U.addr&&tkey(U.addr)==="task|"+t.id&&(U.rec||$("cmdtxt").value.trim())){sendCmd();e.stopImmediatePropagation();}};tapOn(a,tt);
  frag.appendChild(a);
  if(k.length&&open){var kb2=el("div","kids");sortDue(k).forEach(function(c){kb2.appendChild(scrTask(c,ix,true));});frag.appendChild(kb2);}
  return frag;
}
function taskList(sc,ix){
  var box=el("div","tlist"),list=lens(sc.tasks);
  if(!list.length){box.appendChild(el("div","empty",lensOn()?"За цією лінзою задач немає":"Відкритих задач тут немає"));return box;}
  PRIO.concat([null]).forEach(function(p){
    var g=list.filter(function(t){return p?t.prio===p:PRIO.indexOf(t.prio)<0;});
    if(!g.length)return;
    var h=el("div","grp",(p||"Без важливості")+" · "+g.length);h.style.color=PC[p]||"var(--mute)";box.appendChild(h);
    sortDue(g).forEach(function(t){box.appendChild(scrTask(t,ix));});
  });
  return box;
}

/* Сторінка, що виїжджає справа: задача, документ, проєкт, фокус. Відкрита завжди одна, з неї можна перейти далі й повернутися */
function openModal(m){
  U.modal=m;
  if(m.kind==="task"||m.kind==="page"||m.kind==="initiative"){
    var t=m.kind!=="task"?{id:m.id}:(S.snap.tasks.concat(S.closed||[])).filter(function(x){return x.id===m.id;})[0];
    var cur=S.det[m.id]||(S.det[m.id]={});
    if(t&&!cur.data&&!cur.loading){
      cur.loading=true;cur.error=null;
      loadDetails(t).then(function(x){cur.data=x;},function(e){cur.error=errText(e);}).then(function(){cur.loading=false;drawModal();});
    }
  }
  drawModal();
}
function closeModal(){U.modal=(U.modal&&U.modal.back)||null;drawModal();}
function closeAll(){U.modal=null;drawModal();}
/* Прикріплене: проєкти задачі й документи. Натиснули, відкрилось тут же; «Назад» повертає */
function attRow(m,inis,docs){
  var L=[];
  if(fdBase("initiative"))(inis||[]).forEach(function(i){var x=byIdIn(S.snap.initiatives,i);if(x)L.push(["proj","Проєкт",x.name,{kind:"initiative",id:x.id,back:m}]);});
  var off=function(x){return /архів|скасован|замінен|неактуальн/i.test(x.status||"");};
  (docs||[]).map(function(x,n){return [off(x)?1:0,x.kind==="decision"?1:0,n,x];}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2];}).forEach(function(q){var x=q[3],dc=x.kind==="decision";L.push([dc?"ok":"doc",dc?"Рішення":"Документ",x.title||"Без назви",{kind:"page",doc:true,id:x.id,name:x.title||"Без назви",label:[dc?"Рішення":"Документ",x.status].filter(Boolean).join(" · "),back:m},q[0]?x.status:""]);});
  if(!L.length)return null;
  /* довгий перелік згортаємо: чинні вгорі, недійсні приглушені й у кінці */
  var r=el("div","att"),cut=L.length>5&&!m.att?4:L.length;L.slice(0,cut).forEach(function(a){var b=el("button","atb"+(a[4]?" off":"")),t=el("span");b.type="button";b.appendChild(svg(a[0],17));t.appendChild(el("b",null,a[2]));t.appendChild(el("small",null,a[1]+(a[4]?" · "+a[4].toLowerCase():"")));b.appendChild(t);b.onclick=function(){openModal(a[3]);};r.appendChild(b);});
  if(L.length>5){var mo=el("button","atb more",m.att?"Згорнути":"Показати ще "+(L.length-cut));mo.type="button";mo.setAttribute("aria-expanded",m.att?"true":"false");mo.onclick=function(){m.att=!m.att;drawModal();};r.appendChild(mo);}
  return r;
}
function drawModal(){
  var host=$("modal"),m=U.modal,s=S.snap,ob=host.querySelector(".wb"),had=!!host.querySelector(".sheet");if(ob&&U.mdPrev)U.mdPrev.st=ob.scrollTop;U.mdPrev=m;host.textContent="";
  if(!m||!s)return;
  var sc=el("div","scrim"),w=el("div","win"),h=el("div","wh"),hl=el("div"),b=el("div","wb");
  w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  if(m.doc)w.classList.add("docw");if(m.kind!=="result"){sc.classList.add("sheet");if(!had)sc.classList.add("in");}
  sc.onclick=function(e){if(e.target===sc&&!$("pop").firstChild)closeAll();};
  var all=s.tasks.concat(S.closed||[]);
  var rowT=function(t){var r=el("div","row"),i=el("i");i.style.background=PC[t.prio]||"var(--line)";r.appendChild(i);r.appendChild(el("span",null,t.title));r.appendChild(el("small",null,(t.resp||t.exec||[]).join(", ")));return r;};
  if(m.kind==="focus"){
    var cf=window.pult.focuses(m.layer).filter(function(f){return (f.order||1)===m.order;})[0];
    w.style.borderTopColor="var(--green)";
    var fn=el("div","wn",m.name);fn.style.color="var(--green)";hl.appendChild(fn);
    var saveF=function(text){if(!String(text||"").trim()&&cf&&!m.sure){fcAskRemove(cf,function(){m.sure=true;saveF("");});return;}
      U.modal=null;drawModal();
      window.pult.setFocus(m.layer,m.order,text).then(function(){msg(String(text).trim()?"Фокус збережено":"Фокус знято");render();},function(e){msg("Фокус не збережено. "+((e&&e.message)||""),true);render();});
    };
    var bt=el("div","wbtn");
    if(m.edit||!cf){
      hl.appendChild(el("div","wm","Ціль своїми словами. Enter зберігає, Shift+Enter переносить рядок. Порожнє поле знімає фокус."));
      var ta=el("textarea","foctxt");ta.value=cf?cf.text:"";ta.setAttribute("aria-label",m.name);
      ta.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();saveF(ta.value);}};
      b.appendChild(ta);
      var ok=el("button","go","Зберегти");ok.type="button";ok.onclick=function(){saveF(ta.value);};bt.appendChild(ok);
      if(cf){var no=el("button",null,"Не змінювати");no.type="button";no.onclick=function(){m.edit=false;drawModal();};bt.appendChild(no);}
      setTimeout(function(){try{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);}catch(e){}},0);
    }else{
      var rd=el("div","foctext",cf.text);b.appendChild(rd);
      var ed=el("button",null,"Змінити");ed.type="button";ed.onclick=function(){m.edit=true;drawModal();};bt.appendChild(ed);var rmf=el("button",null,"Зняти фокус");rmf.type="button";rmf.onclick=function(){saveF("");};bt.appendChild(rmf);
    }
    if(fcLay(m.layer))b.appendChild(bt);
    if(cf){
      b.appendChild(fcLinks(cf,m));
    }
  }else if(m.kind==="task"||m.kind==="page"){
    var pg=m.kind==="page",t=pg?{title:m.name}:byIdIn(all,m.id);if(!t){U.modal=null;return;}
    w.style.borderTopColor=PC[t.prio]||"var(--line)";
    hl.appendChild(el("div","wn",t.title));
    var er=edRec(m.id);
    if(er){if(pg)hl.appendChild(el("div","wm",m.label));hl.appendChild(edRow(er));}else if(pg)hl.appendChild(el("div","wm",m.label));else
    hl.appendChild(el("div","wm",[t.resp.join(", ")||"без відповідального",t.prio||"без важливості",fmtDate(t.due),t.status||""].filter(Boolean).join(" · ")));
    var d=S.det[m.id]||{},at=attRow(m,pg?[]:t.initiatives,d.data&&d.data.docs);if(at)b.appendChild(at);
    if(d.loading)b.appendChild(el("div",null,fdN()?"Читаю з Notion…":"Завантажую…"));
    else if(d.error)b.appendChild(el("div",null,d.error));
    else if(d.data){
      var desc=el("div");if(m.doc)desc.appendChild(docView(d.data.text));else{desc.appendChild(el("div","lbl","Опис"));desc.appendChild(mdView(d.data.text));}
      var com=el("div");com.appendChild(el("div","lbl","Коментарі"+(d.data.commentCount>d.data.comments.length?" · останні "+d.data.comments.length+" з "+d.data.commentCount:d.data.comments.length?" · "+d.data.comments.length:"")));
      if(!d.data.comments.length)com.appendChild(el("div",null,"Коментарів немає"));
      d.data.comments.forEach(function(c){var ce=el("div","cm");ce.appendChild(el("b",null,c.who+" · "+fmtDate(c.at)));ce.appendChild(document.createTextNode(c.text));if(c.id&&window.pult.addComment){var rb=el("button","cmre","Відповісти");rb.type="button";rb.onclick=function(){cmReply(m,c);};ce.appendChild(rb);}com.appendChild(ce);});
      if(m.part==="c"){b.appendChild(com);b.appendChild(desc);}else{b.appendChild(desc);b.appendChild(com);}
    }
  }else if(m.kind==="result"){
    rsForm(m,hl,b);
  }else if(m.kind==="initiative"){
    var i=byIdIn(s.initiatives,m.id);if(!i){U.modal=null;return;}
    hl.appendChild(el("div","wn",i.name));
    hl.appendChild(el("div","wm",["Проєкт",i.typ].filter(Boolean).join(" · ")));
    var pd=S.det[m.id]||{},pa=attRow(m,[],pd.data&&pd.data.docs);if(pa)b.appendChild(pa);
    if(i.about)b.appendChild(el("pre",null,i.about));
    if(pd.loading)b.appendChild(el("div","fcn","Завантажую опис…"));else if(pd.data&&String(pd.data.text||"").trim()&&norm(pd.data.text)!==norm(i.about))b.appendChild(docView(pd.data.text));
    var dn=i.dirs.map(function(x){var d=byIdIn(s.directions,x);return d&&d.name;}).filter(Boolean);
    [["Учасники",i.members||[]],["Напрями",dn]].forEach(function(x){if(x[1].length)hl.appendChild(el("div","wm",x[0]+": "+x[1].join(", ")));});
    var it=all.filter(function(t){return (t.initiatives||[]).indexOf(i.id)>=0;});
    var io=sortDue(it.filter(function(t){return !t.closed;})),ic=it.filter(function(t){return t.closed;});
    b.appendChild(el("div","lbl","Відкриті задачі"+(io.length?" · "+io.length:"")));io.forEach(function(t){b.appendChild(taskBtn(t,m));});if(!io.length)b.appendChild(el("div","fcn","Відкритих задач немає"));
    if(ic.length){b.appendChild(el("div","lbl","Закриті · "+ic.length));ic.forEach(function(t){b.appendChild(taskBtn(t,m));});}
  }else if(m.kind==="node"){
    var n=byIdIn(s.nodes,m.id);if(!n){U.modal=null;return;}
    hl.appendChild(el("div","wn",n.name));
    hl.appendChild(el("div","wm",["Вузол",n.state,n.exec.join(", ")||"без виконавця"].filter(Boolean).join(" · ")));
    var au=s.autos.filter(function(x){return x.node===n.id;}).sort(function(a,b){return (a.step||0)-(b.step||0);});
    b.appendChild(el("div","lbl","Автоматизації · "+au.length));au.forEach(function(x){b.appendChild(rowT(x));});
    var nt=all.filter(function(t){return (t.nodes||[]).indexOf(n.id)>=0;});
    b.appendChild(el("div","lbl","Задачі · "+nt.length));nt.forEach(function(t){b.appendChild(rowT(t));});
  }
  if(m.back){var bk=el("button","bk");bk.type="button";bk.appendChild(svg("back",16));bk.appendChild(el("span",null,"Назад "+({task:"до задачі",initiative:"до проєкту",focus:"до фокуса",node:"до вузла"}[m.back.kind]||(m.back.doc?"до документа":"до задачі"))));bk.onclick=closeModal;hl.insertBefore(bk,hl.firstChild);}
  h.appendChild(hl);
  var hb=el("span");hb.style.display="flex";hb.style.gap="6px";
  if(m.id&&String(m.id).indexOf("https://")===0){var l=el("a","ib");l.href=m.id;l.target="_blank";l.rel="noopener";l.setAttribute("aria-label","Відкрити в Notion");l.title="Відкрити в Notion";l.appendChild(svg("notion",18));hb.appendChild(l);}
  var x=ibtn("x","Закрити",closeAll);hb.appendChild(x);h.appendChild(hb);
  w.appendChild(h);w.appendChild(b);if(m.kind==="task"||m.kind==="page")w.appendChild(cmForm(m));sc.appendChild(w);host.appendChild(sc);
  if(m.write){var wf=w.querySelector(".cmf textarea");if(wf){wf.focus();b.scrollTop=b.scrollHeight;return;}}
  if(m.kind==="result")return;
  if(m.st)b.scrollTop=m.st;
  if(m.kind!=="focus"||!(m.edit||!window.pult.focuses(m.layer).some(function(f){return (f.order||1)===m.order;}))){try{x.focus();}catch(e){}}
}

/* Після перемальовування лишаємось на тому самому місці: тримаємось за першу видиму картку */
function viewKey(){return [U.feed?1:0,U.mine?"m"+(typeof U.mine==="string"?U.mine+(U.mine==="docs"?U.dtab||"":U.mine==="proj"?U.ptab||"":""):U.mtab||""):"",U.feed&&!U.mine&&typeof FD!=="undefined"?FD.tab:"",U.feed?"":U.tab,U.feed?"":S.layer,U.feed?"":S.dir||""].join("|");}
function scrollBox(){return $("main").querySelector("#feed,.tlist,.grid");}
function render(){
  var b=scrollBox(),keep=null;
  if(b&&b.scrollTop>0){
    var top=b.getBoundingClientRect().top,ids=[];
    Array.prototype.forEach.call(b.querySelectorAll("[data-k],[data-t]"),function(x){var r=x.getBoundingClientRect();if(r.bottom>top+4&&ids.length<12&&!x.classList.contains("out"))ids.push([x.getAttribute("data-k")||x.getAttribute("data-t"),r.top-top]);});
    keep={key:U.vkey,top:b.scrollTop,ids:ids};
  }
  drawAll();U.vkey=viewKey();
  if(!keep||keep.key!==U.vkey)return;
  b=scrollBox();if(!b)return;b.scrollTop=keep.top;
  var t0=b.getBoundingClientRect().top,els={};
  Array.prototype.forEach.call(b.querySelectorAll("[data-k],[data-t]"),function(x){els[x.getAttribute("data-k")||x.getAttribute("data-t")]=x;});
  keep.ids.some(function(i){var x=els[i[0]];if(!x)return false;b.scrollTop+=x.getBoundingClientRect().top-t0-i[1];return true;});
}
function drawAll(){
  var s=S.snap,main=$("main");
  main.textContent="";
  if(!s){
    drawStack();drawRail(null);drawQueue();boxState();
    main.appendChild(el("div","empty","Копії даних ще немає. Натисніть кнопку «Оновити з Notion» вгорі праворуч."));return;
  }
  ["people","initiatives","nodes","autos"].forEach(function(k){if(!s[k])s[k]=[];});
  if(S.layer!=="company"&&!byIdIn(s.contours,S.layer)){S.layer="company";S.dir=null;}
  if(S.dir&&!byIdIn(s.directions,S.dir))S.dir=null;
  var my=fdMy();if(my&&(S.layer==="company"?my.length===1:my.indexOf(S.layer)<0)){S.layer=my.length===1?my[0]:"company";S.dir=null;}
  if(U.lp&&!byIdIn(s.people,U.lp))U.lp=null;
  var ix=index(),sc=scope(ix),tabs=tabsFor(sc);
  if(!tabs.some(function(t){return t[0]===U.tab;}))U.tab=tabs[0][0];
  if(!fdBoss()&&!U.feed){U.feed=true;U.mine=false;}
  drawStack();drawRail(sc);drawQueue();fdMe();
  if(U.feed){main.className="main feedm";main.style.background="";main.style.borderTopColor="";drawFeed(main);boxState();return;}
  main.className="main"+(U.flash?" flash":"");U.flash=false;
  var lc=layerCol();main.style.background="color-mix(in srgb,"+lc+" 20%,var(--bg))";main.style.borderTopColor=lc;
  main.appendChild(fdCrumbs());main.appendChild(tabRow(tabs));
  if(lensOn())main.appendChild(lensBar(lens(sc.tasks).length,sc.tasks.length));
  if(U.tab==="tasks")main.appendChild(taskList(sc,ix));
  else{main.appendChild(gridOf(sc,ix));main.appendChild(strip(sc));}
  boxState();
  if(U.modal&&!(U.modal.kind==="focus"&&U.modal.edit))drawModal();
}

/* Постійні кнопки правої колонки */
(function(){
  $("cmdx").appendChild(svg("x",15,2));$("cmdgo").appendChild(svg("enter",17,2.4));
  $("cmdmic").onclick=function(){toggleDict();};
  $("cmdx").onclick=cancelCmd;$("cmdgo").onclick=sendCmd;
  $("cmdtxt").addEventListener("input",boxState);
  $("agent").onclick=agentClick;
  $("newcmd").appendChild(svg("edit",15,2));$("newcmd").onclick=function(){U.forceBox=true;drawAgent();$("cmdtxt").focus();};
  document.addEventListener("click",function(e){if($("pop").firstChild&&!$("pop").contains(e.target))closePop();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"){if($("pop").firstChild)closePop();else if(U.modal)closeModal();}});
  if(!window.pult.canDictate())$("cmdmic").style.visibility="hidden";
  fdMe();fdDrawerInit();
  $("sidetog").onclick=function(e){if(e)e.stopPropagation();setChat(!$("side").classList.contains("dopen"));};
  $("chatup").onclick=function(){setChat(true);};$("chatdown").onclick=function(){setChat(false);};
  if(U.sideOff)$("side").className="side off";
  var tip=function(){var w=$("mWhen").textContent;$("sync").title="Оновити з Notion"+(w&&w!=="—"?" · оновлено "+w:"");};
  $("sync").addEventListener("mouseenter",tip);$("sync").addEventListener("focus",tip);
  var mt=null;
  try{new MutationObserver(function(){
    var m=$("msg");clearTimeout(mt);
    if(/^(Агент|План агента|Буджу агента)/.test(m.textContent)){if(m.className!=="msg")m.className="msg";return;}
    $("sync").classList.toggle("busy",m.textContent.indexOf("Читаю Notion")===0);
    if(m.className.indexOf("on")>=0&&m.textContent.indexOf("Читаю Notion")!==0)mt=setTimeout(function(){m.className="msg";},m.className.indexOf("err")>=0?12000:5000);
  }).observe($("msg"),{attributes:true,childList:true,characterData:true,subtree:true});}catch(e){}
  var rz=null;window.addEventListener("resize",function(){clearTimeout(rz);rz=setTimeout(function(){closePop();if(S.snap)softRender();},150);});
})();


/* ===== СТРІЧКА ПОДІЙ (версія 2, зона дизайну) =====
   Дані бере лише через window.pult: feed(), feedDay(), feedDone(id), feedTrash(id), feedLater(id),
   feedBack(id), feedOpened(id), advise(id), advice(id), toQueue({text,task_ids,feed_id,source}), signOut().
   Подія приходить у onChange("feed") та onChange("advice"). */
var FG=[["new","Нові задачі"],["comment","Коментарі"],["due","Терміни"],["resp","Відповідальні"],["status","Статуси"],["other","Інші зміни"]];
var FL={due:"Термін",resp:"Відповідальний",status:"Статус",prio:"Пріоритет",title:"Назва",parent:"Батьківська задача",dirs:"Напрям",initiative:"Ініціатива",content:"Опис"};
var FD={tab:"new",gone:{},seen:{},known:null,fresh:{},folded:{},sent:{}};
IC.bell='<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"></path><path d="M10 21h4"></path>';
IC.grid='<rect x="4" y="4" width="7" height="7"></rect><rect x="13" y="4" width="7" height="7"></rect><rect x="4" y="13" width="7" height="7"></rect><rect x="13" y="13" width="7" height="7"></rect>';
IC.later='<circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l3 2"></path><path d="M9 2h6"></path>';
IC.back='<path d="M9 14l-5-5 5-5"></path><path d="M4 9h10a6 6 0 0 1 0 12h-3"></path>';
IC.bin='<path d="M4 7h16"></path><path d="M9 7V4h6v3"></path><path d="M6 7l1 13h10l1-13"></path>';
IC.spark='<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"></path>';

function fdRows(){try{return window.pult.feed()||[];}catch(e){return [];}}
function fdKey(id){var x=String(id||"").split(/[?#]/)[0].replace(/-/g,""),m=x.match(/[0-9a-f]{32}(?=[^0-9a-f]*$)/i);return m?m[0].toLowerCase():x.slice(-32);}
function fdTask(ev){
  if(!S.snap)return null;var k=fdKey(ev.page_id);
  return S.snap.tasks.filter(function(t){return fdKey(t.id)===k;})[0]||null;
}
function fdCol(ev){
  var t=fdTask(ev);if(!t||!S.snap)return "var(--line)";
  var d=byIdIn(S.snap.directions,(t.dirs||[])[0]);return d?ccol(d.contour):"var(--line)";
}
/* Подія не по задачі: документ, ініціатива, вузол, автоматизація, напрям, контур */
function fdNT(ev){return !!(ev.kind&&ev.kind!=="task"&&KIND[ev.kind]);}
function fdTarget(ev){
  if(!fdNT(ev)){var tk=fdTask(ev);return tk?{type:"task",id:tk.id}:{type:"task",id:"https://app.notion.com/p/"+fdKey(ev.page_id),name:ev.title||""};}
  return {type:ev.kind,id:"https://app.notion.com/p/"+fdKey(ev.page_id),name:ev.title||""};
}
function fdWhere(ev){
  if(fdNT(ev))return [KIND[ev.kind]];
  var t=fdTask(ev);if(!t||!S.snap)return [];
  var d=byIdIn(S.snap.directions,(t.dirs||[])[0]),c=d&&byIdIn(S.snap.contours,d.contour);
  return [c&&c.name,d&&d.name].filter(Boolean);
}
function fdTime(s){
  if(!s)return "";var d=new Date(s);if(isNaN(d))return "";
  var hm=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);
  var t=new Date();t.setHours(0,0,0,0);var y=new Date(t.getTime()-864e5);
  if(d>=t)return hm;if(d>=y)return "вчора, "+hm;
  return ("0"+d.getDate()).slice(-2)+"."+("0"+(d.getMonth()+1)).slice(-2)+", "+hm;
}
function fdVal(f,v){if(v==null||v==="")return f==="due"?"без терміну":"порожньо";if(f==="due")return shortDate(v)||String(v);return String(v);}
function fdChange(c){
  if(c.field==="content")return el("span",null,"Опис змінено");
  var x=el("span",null,(FL[c.field]||c.field)+": ");var b=el("em",null,fdVal(c.field,c.old)+" → "+fdVal(c.field,c.new));x.appendChild(b);return x;
}
function fdHead(ev){
  var ch=ev.changes||[];
  if(ev.event==="created")return "Нова задача для вас";
  if(ev.event==="comment")return "Новий коментар";
  if(ev.event==="deleted")return "Задачу видалено";
  if(ev.event==="restored")return "Задачу відновлено";
  if(ev.event==="moved")return "Задачу переміщено";
  if(ev.event==="content"&&!ch.length)return "Опис змінено";
  if(ch.length===1)return null;
  return "Задачу змінено";
}
var FK={new:"Нова задача",comment:"Коментар",due:"Термін",resp:"Відповідальний",status:"Статус",other:"Зміна"};
function fdChip(kind,label,val){var x=el("span","chip k-"+kind);x.appendChild(el("b",null,label));if(val)x.appendChild(el("span",null,val));return x;}
function fdChips(ev){
  var ch=ev.changes||[],out=[];
  if(ev.event==="created")return [fdChip("new",fdNT(ev)?"Новий запис":"Нова задача")];
  if(ev.event==="comment"){
    var cm=fdComments(ev);if(!cm.length)return [fdChip("comment","Новий коментар")];
    var cb=el("button","chip k-comment cmt"+(FD.cm&&FD.cm[ev.id]?" open":""));cb.type="button";cb.setAttribute("aria-expanded",FD.cm&&FD.cm[ev.id]?"true":"false");
    cb.appendChild(el("b",null,cm.length>1?plur(cm.length,"новий коментар","нові коментарі","нових коментарів"):"Новий коментар"));
    var chv=el("span","chev");chv.innerHTML='<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';cb.appendChild(chv);
    cb.title=FD.cm&&FD.cm[ev.id]?"Сховати коментар":"Прочитати коментар";
    cb.onclick=function(e){e.stopPropagation();FD.cm=FD.cm||{};FD.cm[ev.id]=!FD.cm[ev.id];render();};
    return [cb];
  }
  if(ev.event==="deleted")return [fdChip("other","Видалено")];
  if(ev.event==="restored")return [fdChip("other","Відновлено")];
  if(ev.event==="moved")return [fdChip("other","Переміщено")];
  ch.forEach(function(c){
    var k=c.field==="due"?"due":c.field==="resp"?"resp":c.field==="status"?"status":"other";
    if(c.field==="content")out.push(fdChip("other","Опис змінено"));
    else out.push(fdChip(k,FL[c.field]||c.field,fdVal(c.field,c.old)+" → "+fdVal(c.field,c.new)));
  });
  if(!out.length)out.push(fdChip("other","Змінено"));
  return out;
}
function fdComments(ev){
  var l=ev.comments||(ev.comment?[typeof ev.comment==="string"?{text:ev.comment,who:ev.author_name,at:ev.last_at}:ev.comment]:[]);
  return (l||[]).filter(function(c){return c&&(c.text||"").trim();});
}
function fdAdvice(ev){try{return window.pult.advice(ev.id)||null;}catch(e){return null;}}
function fdLeave(node,fn,side){
  node.classList.add("out");if(side)node.classList.add("down");
  setTimeout(function(){fn();},420);
}
function fdAct(fn,ev,node,side){
  return function(){FD.gone[ev.id]=1;fdLeave(node,function(){
    Promise.resolve().then(function(){return fn(ev.id);}).catch(function(e){delete FD.gone[ev.id];say2("Не вийшло: "+((e&&e.message)||"помилка"));}).then(function(){render();});
    render();
  },side);};
}
function say2(t){var m=$("msg");m.textContent=t;m.className="msg on err";}
function fdCard(ev){
  var foc=!!ev.focus,c=el("div","ev"+(foc?" foc":"")+(FD.tab==="trash"?" trash":"")+(FD.fresh[ev.id]?" in glow":""));
  c.setAttribute("data-k","ev|"+ev.id);c.style.setProperty("--c",fdCol(ev));
  var l=el("div","l"),sq=el("span","sq");l.appendChild(sq);if(foc)l.appendChild(ftarget(20,"ft"));c.appendChild(l);
  var m=el("div","evm"),V="b";
  var tt=el("div","what",ev.title||"Без назви"),chips=fdChips(ev);
  if(V==="b"){var tr=el("div","trow");tr.appendChild(tt);var cb=el("div","chips");chips.forEach(function(x){cb.appendChild(x);});tr.appendChild(cb);m.appendChild(tr);}
  else if(V==="c"){var cb2=el("div","chips top");chips.forEach(function(x){cb2.appendChild(x);});m.appendChild(cb2);m.appendChild(tt);}
  else m.appendChild(tt);
  var meta=el("div","meta");
  if(V==="a")chips.forEach(function(x){meta.appendChild(x);});
  if(ev.author_name)meta.appendChild(el("span","au",ev.author_name));
  fdWhere(ev).concat([fdTime(ev.last_at)]).forEach(function(x){if(x)meta.appendChild(el("span",null,x));});
  var foot=el("div","foot");foot.appendChild(meta);m.appendChild(foot);c.appendChild(m);
  var a=el("div","acts"),adv=fdAdvice(ev),ast=adv&&adv.state;
  var openN=function(){window.open("https://app.notion.com/p/"+fdKey(ev.page_id),"_blank");FD.seen[ev.id]=1;try{window.pult.feedOpened(ev.id);}catch(e){}nb.classList.add("seen");nb.title="Ви вже відкривали в Notion";};
  var nb=ibtn("notion",(ev.opened_at||FD.seen[ev.id])?"Ви вже відкривали в Notion":"Відкрити в Notion",openN,(ev.opened_at||FD.seen[ev.id])?"seen":"");
  if(FD.tab==="trash"){
    a.appendChild(nb);
    var rb=el("button","btn");rb.type="button";rb.appendChild(svg("back",14));rb.appendChild(document.createTextNode(" Повернути"));
    rb.onclick=fdAct(function(id){return window.pult.feedBack(id);},ev,c);a.appendChild(rb);
  }else{
    var busy=ast==="waiting"||ast==="thinking",ready=ast==="ready",err=ast==="error";
    var ab=el("button","btn"+(busy?" busy":ready?" has":err?" err":""));ab.type="button";
    if(busy){ab.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';ab.appendChild(document.createTextNode(" Радник думає"));}
    else{ab.appendChild(svg("spark",14));ab.appendChild(document.createTextNode(ready?" Порада":err?" Спробувати ще":" Розібрати"));}
    ab.onclick=function(){
      if(busy)return;
      if(ready){FD.folded[ev.id]=!FD.folded[ev.id];render();return;}
      Promise.resolve().then(function(){return window.pult.advise(ev.id);}).catch(function(e){say2("Радника не розбуджено. "+((e&&e.message)||""));}).then(render);
    };
    if(fdHas("advisor")||ready&&fdR("agents")!==false)a.appendChild(ab);
    a.appendChild(micBtn(fdTarget(ev),ev.title));
    c._open=function(){if(fdNT(ev)){openModal({kind:"page",id:fdTarget(ev).id,name:ev.title||"Без назви",label:KIND[ev.kind],feed:ev.id});return;}var t=fdTask(ev);if(t)openModal({kind:"task",id:t.id,feed:ev.id});else openModal({kind:"page",id:"https://app.notion.com/p/"+fdKey(ev.page_id),name:ev.title||"Без назви",label:"Задача",tt:"task",feed:ev.id});};
    a.appendChild(nb);
    if(FD.tab==="new")a.appendChild(ibtn("later","Відкласти",fdAct(function(id){return window.pult.feedLater(id);},ev,c)));
    else a.appendChild(ibtn("back","Повернути в нові",fdAct(function(id){return window.pult.feedBack(id);},ev,c)));
    a.appendChild(ibtn("ok","Розібрано: прибрати зі стрічки",fdAct(function(id){return window.pult.feedDone(id);},ev,c),"okb"));
    a.appendChild(ibtn("bin","У кошик",fdAct(function(id){return window.pult.feedTrash(id);},ev,c,true),"binb"));
  }
  foot.appendChild(a);if(FD.tab!=="trash"){tapOn(c,tt);}
  if(FD.cm&&FD.cm[ev.id]&&ev.event==="comment"){
    var cw=el("div","evcm");cw.onclick=function(){FD.cm[ev.id]=false;render();};cw.title="Натисніть, щоб згорнути";
    fdComments(ev).forEach(function(cm){var r=el("div","cmr");r.appendChild(el("b",null,[cm.who||cm.author_name||"",cm.at?fdTime(cm.at):""].filter(Boolean).join(" · ")));
      String(cm.text).split(/\n+/).forEach(function(x){if(x.trim())r.appendChild(el("p",null,x));});cw.appendChild(r);});
    c.appendChild(cw);
  }
  if(FD.tab!=="trash"&&(ast==="waiting"||ast==="thinking")){
    var t=el("div","adv think");t.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';t.appendChild(el("span",null,""+(fdNT(ev)?"Радник читає запис і коментарі.":"Радник читає задачу й історію.")+" Зазвичай 1–3 хвилини, можна працювати далі."));c.appendChild(t);
  }
  if(FD.tab!=="trash"&&ast==="error"&&fdHas("advisor")){c.appendChild(el("div","adv errb","Радник не відповів. Натисніть «Спробувати ще»."));}
  if(FD.tab!=="trash"&&ast==="ready"&&!FD.folded[ev.id]){
    var p=el("div","adv"),hh=el("div","h");hh.appendChild(svg("spark",13));hh.appendChild(document.createTextNode(" Порада радника"));p.appendChild(hh);
    String(adv.text||"").split(/\n+/).forEach(function(s){if(s.trim())p.appendChild(el("p",null,s));});
    p.appendChild(fdProps((adv.proposals||[]).slice(0,3),{key:"adv|"+ev.id,source:"advice",feed_id:ev.id,page:fdTarget(ev).id,context:(fdNT(ev)?"Порада, "+KIND[ev.kind].toLowerCase()+" «":"Порада по задачі «")+(ev.title||"")+"»",ownPh:fdNT(ev)?"Ваше рішення: голосом або текстом":"Ваше рішення по цій задачі: голосом або текстом",redraw:render}));
    var ar=el("div","ar"),fb=el("button",null,"Згорнути");fb.type="button";fb.onclick=function(){FD.folded[ev.id]=1;render();};ar.appendChild(fb);p.appendChild(ar);
    c.appendChild(p);
  }
  return c;
}
function fdDone(main,later){
  var d=el("div","fdone"),big=el("div","big");big.appendChild(svg("ok",36));d.appendChild(big);
  if(FD.tab==="new"){
    d.appendChild(el("h2",null,"Усе розібрано"));d.appendChild(el("p",null,"Нових подій немає. Нові з'являться тут самі."));
    if(later.length){
      var wb=el("div","waitbox");wb.appendChild(el("b",null,"У відкладених ще "+plur(later.length,"подія","події","подій")));
      var r=el("div"),b1=el("button",null,"Показати відкладені"),b2=el("button","g","Перенести сюди");b1.type=b2.type="button";
      b1.onclick=function(){FD.tab="later";render();};
      b2.onclick=function(){later.forEach(function(e){FD.gone[e.id]=1;});Promise.all(later.map(function(e){return window.pult.feedBack(e.id);})).catch(function(){}).then(function(){FD.gone={};render();});render();};
      r.appendChild(b1);r.appendChild(b2);wb.appendChild(r);d.appendChild(wb);
    }
  }else d.appendChild(el("h2",null,FD.tab==="later"?"Відкладених немає":"Кошик порожній"));
  main.appendChild(d);
}
/* Мої задачі: усе, де виконавець сам, хто увійшов. Задачі й автоматизації Технодрому. */
IC.mine='<path d="M4 6l1.5 1.5L8 5"></path><path d="M4 12.5L5.5 14 8 11.5"></path><path d="M4 19l1.5 1.5L8 18"></path><path d="M12 6h8"></path><path d="M12 12.5h8"></path><path d="M12 19h8"></path>';
function mnId(){
  var P=S.snap.people||[],me={};try{me=window.pult.me()||{};}catch(e){}
  var h=byIdIn(P,me.id)||P.filter(function(p){return me.name&&norm(p.name)===norm(me.name);})[0];
  return h?h.id:null;
}
function mnDay(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
function mnList(pid){
  var s=S.snap,has=function(a){return (a||[]).indexOf(pid)>=0;};
  var L=s.tasks.filter(function(t){return has(t.respIds);}).map(function(t){
    var by=has(t.setByIds)?[]:(t.setBy||[]),w=fdWhere({page_id:t.id});
    return Object.assign({},t,{sub:w.concat(by.length?["від: "+by.join(", ")]:[]).join(" · ")});
  });
  (s.autos||[]).forEach(function(a){if(!has(a.execIds))return;var n=byIdIn(s.nodes,a.node);
    L.push({id:a.id,title:a.title,prio:a.prio,due:a.due,resp:a.exec||[],auto:true,tag:"Автоматизація",status:a.status||a.stage||a.state||"",respIds:a.execIds||[],sub:n?n.name:""});});
  return L;
}
/* відкриті задачі, які я поставив іншим: прострочені вгорі, без терміну внизу */
function mnSet(pid){
  return S.snap.tasks.filter(function(t){return (t.setByIds||[]).indexOf(pid)>=0&&(t.respIds||[]).indexOf(pid)<0;})
    .sort(function(a,b){return String(a.due||"9").localeCompare(String(b.due||"9"));});
}
function mnGroups(L){
  var t0=mnDay(0),t3=mnDay(3),t7=mnDay(7),G=[["late","Прострочено"],["today","Сьогодні"],["d3","Наступні 3 дні"],["d7","Протягом тижня"],["none","Без терміну"],["far","Пізніше"]].map(function(g){return {k:g[0],name:g[1],list:[]};});
  L.forEach(function(t){var d=t.due?String(t.due).slice(0,10):"";G[!d?4:d<t0?0:d===t0?1:d<=t3?2:d<=t7?3:5].list.push(t);});
  var pr=function(t){var i=PRIO.indexOf(t.prio);return i<0?9:i;};
  G.forEach(function(g){g.list.sort(function(a,b){return (F.on(b.id)?1:0)-(F.on(a.id)?1:0)||String(a.due||"").localeCompare(String(b.due||""))||pr(a)-pr(b)||(a.auto?1:0)-(b.auto?1:0);});});
  return G;
}
/* рядок під назвою: важливість словом і статус */
var PK={"Критично":"p1","Терміново":"p2","Важливо":"p3","Планово":"p4"};
function mnMeta(m,t){
  var p=edChip(t,"prio");if(p)m.appendChild(p);
  var s=edChip(t,"status");if(s)m.appendChild(s);
}
/* ===== Правка задачі прямо з екрана: статус, важливість, термін, відповідальний =====
   Пише скрипт: pult.setStatus, pult.editTask. Що дозволено людині, каже pult.canEdit */
var EDN={due:"Крайній термін",prio:"Важливість",resp:"Відповідальний",status:"Статус"};
function edRec(id){
  var s=S.snap,t=byIdIn(s.tasks,id);if(t)return t;
  var a=byIdIn(s.autos,id);
  return a?{id:a.id,title:a.title,prio:a.prio,due:a.due,resp:a.exec||[],respIds:a.execIds||[],auto:true,status:a.status||a.stage||a.state||""}:null;
}
function edCan(t,k){
  if(fdR("change_scope")==="none")return false;
  if(k==="status"){if(!window.pult.setStatus||!window.pult.statuses)return false;if(U.mine!=="foc"||!window.pult.canEdit)return true;try{var ce=window.pult.canEdit(t.id)||{};return !!(ce.due||ce.resp);}catch(e){return false;}}
  if(!window.pult.editTask||!window.pult.canEdit)return false;
  try{return !!(window.pult.canEdit(t.id)||{})[k];}catch(e){return false;}
}
/* робить елемент натискуваним, якщо поле можна міняти */
function edOn(x,t,k){
  if(!edCan(t,k))return x;
  x.classList.add("ed");x.tabIndex=0;x.setAttribute("role","button");
  var tip=k==="due"?"Змінити термін":k==="prio"?"Змінити важливість":k==="resp"?"Змінити відповідального":"Змінити статус";
  x.title=(x.title?x.title+". ":"")+tip;x.setAttribute("aria-label",tip+": "+x.textContent);
  if(x.classList.contains("tr2")){var w=el("span","tx");while(x.firstChild)w.appendChild(x.firstChild);x.appendChild(w);}
  var ch=el("span","edc");ch.innerHTML='<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';x.appendChild(ch);
  x.onclick=function(e){e.stopPropagation();edOpen(x,t,k);};
  x.onkeydown=function(e){if(e.target===x&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.stopPropagation();edOpen(x,t,k);}};
  return x;
}
function edChip(t,k){
  var can=edCan(t,k),x;
  if(k==="prio"){if(!PK[t.prio]&&!can)return null;x=el("span","mprio "+(PK[t.prio]||"none"),PK[t.prio]?t.prio:"Без важливості");}
  else if(k==="status"){if(!t.status)return null;x=el("span","mst",t.status);}
  else if(k==="due"){x=el("span","mst"+(late(t)?" lt":""),t.due?fmtDate(t.due):"Без терміну");}
  else x=el("span","mst",(t.resp||[]).join(", ")||"Без відповідального");
  return edOn(x,t,k);
}
function edRow(t){
  var r=el("div","edrow");["resp","prio","due","status"].forEach(function(k){var c=edChip(t,k);if(!c)return;var w=el("span","edf");w.appendChild(el("small",null,EDN[k]));w.appendChild(c);r.appendChild(w);});
  return r;
}
function edSave(x,run,done){
  x.classList.add("wait");
  return Promise.resolve().then(run).then(function(){msg(done);},function(er){
    if(er&&er.code==="need_result")throw er;
    msg("Не збережено. "+((er&&er.message)||""),true);
  }).then(function(){render();if(U.modal&&(U.modal.kind==="task"||U.modal.kind==="page"))drawModal();});
}
function edOpen(x,t,k){
  if(x.classList.contains("wait"))return;
  if(k==="status"){
    Promise.resolve(window.pult.statuses(t.auto?"auto":"task")).then(function(L){
      openPop(x,"Статус",(L||[]).map(function(v){return {text:v,sel:v===t.status,fn:function(){
        if(v===t.status)return;
        edSave(x,function(){return window.pult.setStatus(t.id,v);},"Статус змінено: «"+v+"»").catch(function(){x.classList.remove("wait");openModal({kind:"result",id:t.id,name:t.title,status:v});});
      }};}));
    }).catch(function(er){msg("Статуси не завантажились. "+((er&&er.message)||""),true);});
    return;
  }
  if(k==="prio"){
    var P=window.pult.priorities?window.pult.priorities():PRIO;
    openPop(x,"Важливість",P.map(function(v){return {text:v,sel:v===t.prio,col:PC[v],fn:function(){if(v!==t.prio)edSave(x,function(){return window.pult.editTask(t.id,{prio:v});},"Важливість змінено: «"+v+"»");}};}));
    return;
  }
  if(k==="due"){
    var cur=t.due?String(t.due).slice(0,10):"",put=function(v){if((v||"")===cur)return;edSave(x,function(){return window.pult.editTask(t.id,{due:v||null});},v?"Термін змінено: "+fmtDate(v):"Термін знято");};
    var it=[["Сьогодні",0],["Завтра",1],["Через 3 дні",3],["Через тиждень",7]].map(function(q){var v=mnDay(q[1]);return {text:q[0],sub:shortDate(v),sel:v===cur,fn:function(){put(v);}};});
    if(cur)it.push({text:"Без терміну",fn:function(){put(null);}});
    openPop(x,"Крайній термін",it,null,function(box){
      var f=el("div","edate"),i=el("input"),go=el("button","go","Зберегти");i.type="date";i.value=cur;i.setAttribute("aria-label","Інша дата");go.type="button";
      var ok=function(){return /^20\d\d-\d\d-\d\d$/.test(i.value)&&i.value!==cur;},upd=function(){go.disabled=!ok();};
      var send=function(){if(!ok())return;var v=i.value;closePop();put(v);};
      i.oninput=upd;i.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();send();}};go.onclick=function(e){e.stopPropagation();send();};
      f.appendChild(i);f.appendChild(go);box.appendChild(f);box.classList.add("edp");upd();
      if(t.start&&cur&&String(t.start).slice(0,10)!==cur)box.appendChild(el("div","ehint","Початок: "+fmtDate(t.start)));
    });
    return;
  }
  /* відповідальний: можна кількох, коментар за бажанням */
  var was=(t.respIds||[]).slice(),sel=was.slice(),me=mnId();
  openPop(x,"Відповідальний",[],null,function(box){
    box.classList.add("edp");
    var go=el("button","go","Зберегти"),ta=el("textarea","foctxt");
    var upd=function(){var same=sel.length===was.length&&sel.every(function(i){return was.indexOf(i)>=0;});go.disabled=same||!sel.length;};
    var rows=S.snap.people.slice().sort(function(a,b){return (was.indexOf(b.id)>=0?1:0)-(was.indexOf(a.id)>=0?1:0)||a.name.localeCompare(b.name,"uk");}).map(function(p){
      var b=el("button");b.type="button";var draw=function(){var on=sel.indexOf(p.id)>=0;b.className=on?"sel":"";b.setAttribute("aria-pressed",on?"true":"false");};
      b.appendChild(el("span",null,p.name+(p.id===me?" (я)":"")));b.onclick=function(e){e.stopPropagation();
        var i=sel.indexOf(p.id);if(e.ctrlKey||e.metaKey||e.shiftKey){if(i>=0)sel.splice(i,1);else sel.push(p.id);}else sel=[p.id];
        Array.prototype.forEach.call(box.querySelectorAll("button"),function(q){if(q.__d)q.__d();});upd();};
      b.__d=draw;draw();return {b:b,text:p.name};
    });
    popFind(box,"Ім'я або прізвище",rows,270);
    box.appendChild(el("div","ehint","Кількох людей: Ctrl і клік"));
    ta.placeholder="Коментар до передачі, за бажанням";ta.setAttribute("aria-label","Коментар до передачі");ta.rows=2;
    go.type="button";go.onclick=function(e){e.stopPropagation();
      var ch={resp:sel.slice()},n=ta.value.trim();if(n)ch.note=n;closePop();
      var nm=sel.map(function(i){return (byIdIn(S.snap.people,i)||{}).name;}).filter(Boolean).join(", ");
      edSave(x,function(){return window.pult.editTask(t.id,ch);},"Відповідальний тепер: "+nm);};
    var f=el("div","edate col");f.appendChild(ta);f.appendChild(go);box.appendChild(f);upd();
  });
}
/* Закрити задачу можна лише з коротким результатом */
function rsForm(m,hl,b){
  hl.appendChild(el("div","wn",m.name));hl.appendChild(el("div","wm","Статус «"+m.status+"». Напишіть коротко, що вийшло: без цього задачу не закрити."));
  var ta=el("textarea","foctxt"),row=el("div","wbtn"),go=el("button","go","Зберегти");ta.setAttribute("aria-label","Результат коротко");ta.placeholder="Результат (коротко)";ta.value=m.text||"";
  var upd=function(){m.text=ta.value;go.disabled=!!m.busy||!ta.value.trim();};
  var send=function(){if(m.busy||!ta.value.trim())return;m.busy=true;upd();
    Promise.resolve().then(function(){return window.pult.setStatus(m.id,m.status,ta.value.trim());}).then(function(){msg("Статус змінено: «"+m.status+"»");if(U.modal===m)closeModal();render();},function(er){m.busy=false;upd();msg("Статус не змінено. "+((er&&er.message)||""),true);});};
  ta.oninput=upd;ta.onkeydown=function(e){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();send();}};
  go.type="button";go.onclick=send;row.appendChild(go);b.appendChild(ta);b.appendChild(row);upd();setTimeout(function(){ta.focus();},0);
}
function cmReply(m,c){
  var d=U.cm[m.id];d.re={id:c.id,who:c.who||""};if(c.person&&c.person!==mnId()&&byIdIn(S.snap.people,c.person))d.to[c.person]=1;
  m.write=true;drawModal();
}
/* Коментар із вікна задачі. Є функція addComment: пише скрипт одразу. Немає: іде вказівкою в чергу */
function cmForm(m){
  U.cm=U.cm||{};var d=U.cm[m.id];
  if(!d){d=U.cm[m.id]={text:"",to:{}};
    var t=byIdIn(S.snap.tasks,m.id),me=mnId();
    if(t){var c=(t.setByIds||[]).filter(function(x){return x!==me;});if(!c.length)c=(t.respIds||[]).filter(function(x){return x!==me;});c.forEach(function(x){if(byIdIn(S.snap.people,x))d.to[x]=1;});}
  }
  var script=!!window.pult.addComment,f=el("div","cmf"),ta=el("textarea","foctxt"),who=el("div","cmw"),row=el("div","wbtn"),go=el("button","go",script?"Надіслати":"У чергу агенту");
  ta.placeholder="Новий коментар";ta.setAttribute("aria-label","Новий коментар");ta.value=d.text;ta.rows=2;
  var upd=function(){d.text=ta.value;go.disabled=!!d.busy||!ta.value.trim();ta.style.height="auto";ta.style.height=Math.min(180,ta.scrollHeight)+"px";};
  who.appendChild(el("span",null,"Тегнути:"));
  who.appendChild(pplPick({people:S.snap.people.filter(function(p){return p.id!==mnId();}),on:function(i){return !!d.to[i];},set:function(i,v){if(v)d.to[i]=1;else delete d.to[i];},busy:function(){return d.busy;}}));
  var send=function(){
    var tx=ta.value.trim();if(!tx||d.busy)return;d.busy=true;upd();
    var ids=Object.keys(d.to),names=ids.map(function(i){return (byIdIn(S.snap.people,i)||{}).name;}).filter(Boolean),tk=byIdIn(S.snap.tasks,m.id);
    Promise.resolve().then(function(){
      if(script)return window.pult.addComment(m.id,tx,ids,d.re?{replyTo:d.re.id}:m.feed?{feed:m.feed}:{});
      return window.pult.say(tk?{type:"task",id:m.id}:{type:m.tt||"auto",id:m.id,name:m.name||""},"Додай коментар, текст дослівно: «"+tx+"»"+(names.length?". Тегни: "+names.join(", "):""),{kind:"text"});
    }).then(function(){
      delete U.cm[m.id];msg(script?"Коментар надіслано":"Коментар поставлено в чергу агенту");
      if(U.modal!==m)return;
      if(script){delete S.det[m.id];m.write=true;openModal(m);}else closeModal();
    },function(er){d.busy=false;upd();msg("Коментар не надіслано. "+((er&&er.message)||""),true);});
  };
  ta.oninput=upd;ta.onkeydown=function(e){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();send();}};
  /* поки не пишемо, видно лише один рядок: люди й кнопка з'являються, коли поле натиснули */
  var opn=function(){m.cmo=true;f.classList.add("op");};if(m.cmo||d.text||d.re||m.write)opn();ta.onfocus=opn;
  go.type="button";go.onclick=send;row.appendChild(go);
  if(d.re){var rr=el("div","cmrr");rr.appendChild(el("span",null,"Відповідь: "+d.re.who));var rx=ibtn("x","Не відповідати на цей коментар",function(){d.re=null;m.write=true;drawModal();});rr.appendChild(rx);f.appendChild(rr);}
  f.appendChild(ta);var bt=el("div","cmb");bt.appendChild(who);bt.appendChild(row);f.appendChild(bt);
  setTimeout(upd,0);return f;
}
/* Фокуси: читає вся компанія. Рівні згори вниз, під кожним фокусом задачі, що до нього ведуть */
function drawFocs(main){
  var s=S.snap,hd=el("div","fh"),f=el("div","feed mine focs"),ix={kids:{}},seen={},any=false;
  hd.appendChild(el("span","live","Фокуси"));main.appendChild(hd);f.id="feed";main.appendChild(f);
  var by=function(a,b){return a.name.localeCompare(b.name,"uk");},lv=[["company","Компанія","var(--data)"]];
  s.contours.slice().sort(by).forEach(function(c){lv.push([c.id,c.name,ccol(c.id)]);
    s.directions.filter(function(d){return d.contour===c.id;}).sort(by).forEach(function(d){lv.push([d.id,c.name+" › "+d.name,ccol(c.id)]);});});
  var row=function(t){return Object.assign({},t,{sub:[t.resp.join(", ")||"без відповідального"].concat(fdWhere({page_id:t.id})).join(" · ")});};
  lv.forEach(function(l){
    var L=[];try{L=window.pult.focuses(l[0])||[];}catch(e){}if(!L.length)return;any=true;
    var h=el("div","focl");h.style.setProperty("--c",l[2]);h.appendChild(el("i"));h.appendChild(el("span",null,l[1]));f.appendChild(h);
    L.forEach(function(x){
      var b=el("div","focb"),ids=[];try{ids=window.pult.focusItems(x.id)||[];}catch(e){}
      b.setAttribute("data-k","foc|"+x.id);b.appendChild(ftarget(22,"ft"));b.appendChild(el("b",null,x.text));f.appendChild(b);
      var T=ids.map(function(i){return byIdIn(s.tasks,i);}).filter(Boolean),o=ids.filter(function(i){return !byIdIn(s.tasks,i);}).map(fcName).filter(Boolean);
      if(o.length)f.appendChild(el("div","focn","Сюди також ведуть: "+o.join(", ")));
      sortDue(T).forEach(function(t){seen[t.id]=1;f.appendChild(scrTask(row(t),ix));});
      if(!T.length&&!o.length)f.appendChild(el("div","focn","Задач до цього фокуса ще не прив'язано"));
    });
  });
  var R=s.tasks.filter(function(t){return !seen[t.id]&&F.on(t.id);});
  if(R.length){var g=el("div","grp",(any?"Інші задачі у фокусі":"Задачі у фокусі")+" ");g.appendChild(el("small",null,String(R.length)));f.appendChild(g);sortDue(R).forEach(function(t){f.appendChild(scrTask(row(t),ix));});}
  if(!any&&!R.length)f.appendChild(el("div","empty","Фокусів ще не поставлено"));
}
function drawMine(main){
  var pid=mnId(),hd=el("div","fh"),live=el("span","live","Мої задачі"),sg=el("div","sgm");hd.appendChild(live);hd.appendChild(sg);main.appendChild(hd);
  var f=el("div","feed mine");f.id="feed";main.appendChild(f);
  if(!pid){f.appendChild(el("div","empty","Вас немає серед людей пульта, тому задачі не показати"));return;}
  var G={},ix={kids:{}};mnGroups(mnList(pid)).forEach(function(g){G[g.k]=g;});
  var T=[["now","Зараз",["late","today"]],["d3","3 дні",["d3"]],["d7","Тиждень",["d3","d7"]],["none","Без терміну",["none"]]];
  /* без «Пульта» далекі й поставлені задачі більше ніде не видно, тому вони закладками тут */
  var boss=fdBoss();
  if(!boss){T.push(["far","Пізніше",["far"]],["set","Я поставив",["set"]]);G.set={k:"set",name:"Я поставив",list:mnSet(pid)};}
  if(!T.some(function(t){return t[0]===U.mtab;}))U.mtab="now";
  var cur=null;
  T.forEach(function(t){
    var n=t[2].reduce(function(a,k){return a+G[k].list.length;},0),on=U.mtab===t[0],b=el("button","t"+(on?" sel":""),t[1]);if(on)cur=t;
    b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",on?"true":"false");
    if(t[0]==="now"&&G.late.list.length){var h=el("span","hot",String(n));h.title="Прострочено: "+G.late.list.length;b.appendChild(h);}else b.appendChild(el("small",null,String(n)));
    b.onclick=function(){U.mtab=t[0];render();};sg.appendChild(b);
  });
  sg.setAttribute("role","tablist");
  var list=cur[2].reduce(function(a,k){return a.concat(G[k].list);},[]);
  if(cur[0]==="now")cur[2].forEach(function(k){
    var g=G[k];if(!g.list.length)return;
    var gh=el("div","grp"+(k==="late"?" late":""),g.name+" ");gh.appendChild(el("small",null,String(g.list.length)));f.appendChild(gh);
    g.list.forEach(function(t){f.appendChild(scrTask(t,ix));});
  });
  else list.forEach(function(t){f.appendChild(scrTask(t,ix));});
  if(!list.length)f.appendChild(el("div","empty",{now:"Прострочених і сьогоднішніх задач немає",d3:"На наступні 3 дні задач немає",d7:"На тиждень задач немає",none:"Задач без терміну немає",far:"Задач з терміном пізніше ніж за тиждень немає",set:"Відкритих задач, які ви поставили іншим, немає"}[cur[0]]));
  var far=G.far.list.length;
  if(far&&boss&&cur[0]==="d7")f.appendChild(el("div","binnote","Ще "+plur(far,"задача","задачі","задач")+" з терміном пізніше ніж за тиждень. Їх видно в «Пульті»."));
}
function drawFeed(main){
  if(U.mine==="foc"){drawFocs(main);return;}
  if(U.mine){drawMine(main);return;}
  var rows=fdRows().filter(function(e){return !FD.gone[e.id];});
  if(FD.known){rows.forEach(function(e){if(!FD.known[e.id]&&e.state==="new")FD.fresh[e.id]=1;});}
  FD.known={};rows.forEach(function(e){FD.known[e.id]=1;});
  var by=function(s){return rows.filter(function(e){return e.state===s;});};
  var nw=by("new"),lt=by("later"),tr=by("trash"),list=FD.tab==="new"?nw:FD.tab==="later"?lt:tr;
  var al=faRows();if(al===null&&FD.tab==="alarm")FD.tab="new";
  var hd=el("div","fh"),live=el("span","live");live.appendChild(el("span","dot"));live.appendChild(document.createTextNode("Стрічка"));live.title="Стрічка подій: оновлюється сама";hd.appendChild(live);var sg=el("div","sgm");hd.appendChild(sg);
  [["new","Нові",nw.length,0],["later","Відкладені",lt.length,1],["trash","Кошик",tr.length,0]].forEach(function(t){
    var b=el("button","t"+(FD.tab===t[0]?" sel":""));b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",FD.tab===t[0]?"true":"false");b.appendChild(document.createTextNode(t[1]));
    if(t[3]){if(t[2]){var ho=el("span","hot",String(t[2]));ho.setAttribute("aria-label",plur(t[2],"відкладена подія","відкладені події","відкладених подій"));b.appendChild(ho);}}else b.appendChild(el("small",null,String(t[2])));
    b.onclick=function(){FD.tab=t[0];render();};sg.appendChild(b);
  });
  if(al!==null){var ab=el("button","t alarm"+(FD.tab==="alarm"?" sel":""));ab.type="button";ab.setAttribute("role","tab");ab.setAttribute("aria-selected",FD.tab==="alarm"?"true":"false");ab.appendChild(document.createTextNode("Тривоги"));
    if(al.length){var ah=el("span","hot",String(al.length));ah.setAttribute("aria-label",plur(al.length,"тривога","тривоги","тривог"));ab.appendChild(ah);}else ab.appendChild(el("small",null,"0"));
    ab.onclick=function(){FD.tab="alarm";render();};sg.appendChild(ab);}
  var n=0;try{n=window.pult.feedDay()||0;}catch(e){}
  var pg=el("span","prog","Розібрано "+n+" з "+(n+nw.length)),bar=el("i"),fill=el("b");fill.style.width=(n/Math.max(1,n+nw.length)*100)+"%";bar.appendChild(fill);pg.appendChild(bar);hd.appendChild(pg);
  hd.setAttribute("role","tablist");hd.setAttribute("aria-label","Стрічка подій");
  main.appendChild(hd);
  var f=el("div","feed");f.id="feed";main.appendChild(f);
  var ready=true;try{if(window.pult.feedReady)ready=!!window.pult.feedReady();}catch(e){}
  if(!ready){var ld=el("div","fload");ld.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';ld.appendChild(document.createTextNode("Завантажую події"));f.appendChild(ld);return;}
  if(FD.tab==="alarm"){faDraw(f,al||[]);return;}
  if(!list.length){fdDone(f,lt);FD.fresh={};return;}
  if(FD.tab==="trash")f.appendChild(el("div","binnote","Події в кошику самі зникають через 3 дні. У Notion вони лишаються."));
  FG.forEach(function(g){
    var part=list.filter(function(e){return (e.grp||"other")===g[0];});if(!part.length)return;
    part.sort(function(a,b){return (b.focus?1:0)-(a.focus?1:0)||String(b.last_at||"").localeCompare(String(a.last_at||""));});
    var gh=el("div","grp",g[1]+" ");gh.appendChild(el("small",null,String(part.length)));f.appendChild(gh);
    part.forEach(function(e){f.appendChild(fdCard(e));});
  });
  FD.fresh={};
  setTimeout(function(){Array.prototype.forEach.call(document.querySelectorAll(".ev.glow"),function(x){x.classList.remove("glow");});},2500);
}
/* червоні кружечки: скільки нерозібраних подій */
function fdNew(){return fdRows().filter(function(ev){return !ev.state||ev.state==="new";});}
function fdCounts(){
  var m={};if(!S.snap)return m;
  fdNew().forEach(function(ev){var t=fdTask(ev);if(!t)return;var seen={};
    (t.dirs||[]).forEach(function(id){var d=byIdIn(S.snap.directions,id);if(!d)return;
      if(!seen[d.id]){seen[d.id]=1;m[d.id]=(m[d.id]||0)+1;}
      if(d.contour&&!seen[d.contour]){seen[d.contour]=1;m[d.contour]=(m[d.contour]||0)+1;}});});
  return m;
}
function fdBadge(n,label){var b=el("b","rdot",n>99?"99+":String(n));b.title=label;b.setAttribute("aria-label",label);return b;}
function fdPlateFocus(p,o){
  if(!U.lfoc||(o.kind!=="contour"&&o.kind!=="direction"))return;
  var fs=[];try{fs=(window.pult.focuses(o.id)||[]).slice().sort(function(a,b){return (a.order||1)-(b.order||1);});}catch(e){}
  var w=el("div","plfoc"),slots=o.kind==="contour"?2:1;
  fs.forEach(function(f){var r=el("div","pff");r.appendChild(ftarget(14));r.appendChild(el("span",null,f.text));w.appendChild(r);});
  if(fs.length<slots){var m=el("div","pff none");m.appendChild(ftarget(14));m.appendChild(el("span",null,fs.length?"Фокус "+(fs.length+1)+" не задано":"Фокус не задано"));w.appendChild(m);}
  var pf=p.querySelector(".pf");p.insertBefore(w,pf||null);
}
function fdPlateBadge(p,o){
  fdPlateFocus(p,o);
  if(o.kind!=="contour"&&o.kind!=="direction")return;
  var n=(FD.cnt||{})[o.id];if(!n)return;
  var b=fdBadge(n,plur(n,"нерозібрана подія","нерозібрані події","нерозібраних подій")+" у стрічці. Відкрити стрічку");
  b.setAttribute("role","button");b.tabIndex=0;
  b.onclick=function(e){e.stopPropagation();U.feed=true;U.mine=false;render();};
  var pb=p.querySelector(".pb");if(pb)pb.insertBefore(b,pb.firstChild);else p.appendChild(b);
}
function fdRailTop(rail){
  var mk=function(on,icon,cap,label,fn){var b=el("button","lens"+(on?" on":""));b.type="button";b.title=label;b.setAttribute("aria-label",label);var i=el("i");i.appendChild(svg(icon,18));b.appendChild(i);b.appendChild(el("span",null,cap));b.onclick=function(e){e.stopPropagation();fn();};rail.appendChild(b);return b;};
  if(U.mine==="foc"&&fdBoss()&&!fdMy()&&!fdSwitch())U.mine=false;
  FD.cnt=fdCounts();fdAgents();document.body.classList.toggle("lfoc",!!U.lfoc);
  var eb=mk(!!U.feed&&!U.mine,"bell","Стрічка","Стрічка подій",function(){U.feed=true;U.mine=false;render();});eb.id="evb";
  var nn=fdNew().length;fdFav(nn);if(nn){eb.firstChild.appendChild(fdBadge(nn,plur(nn,"нерозібрана подія","нерозібрані події","нерозібраних подій")));eb.setAttribute("aria-label","Стрічка подій, нерозібраних: "+nn);}
  if(FD.ping){eb.classList.add("ping");FD.ping=false;}
  mk(U.mine===true,"mine","Мої задачі","Мої задачі: ті, де виконавець я",function(){U.feed=true;U.mine=true;render();}).id="mnb";
  if(!fdBoss()||fdMy()||fdSwitch())mk(U.mine==="foc","target","Фокуси","Фокуси компанії й контурів і задачі, які до них ведуть",function(){U.feed=true;U.mine="foc";render();}).id="fcb"
  if(fdBoss())mk(!U.feed,"grid","Пульт","Пульт: контури, напрями, задачі",function(){U.feed=false;U.mine=false;render();});
  if(U.mine==="docs")U.mine=false;
  if(U.mine==="proj")U.mine=false;
  document.body.classList.toggle("nontn",!fdN());
  if(!U.feed)rail.appendChild(el("div","sep"));
  var sd=$("side");if(sd)sd.classList.toggle("feedside",!!U.feed);
}
/* компанії людини. Одна: нічого не показуємо. Дві й більше: перемикач під своїм іменем */
function fdCos(){try{return (window.pult.companies&&window.pult.companies())||[];}catch(e){return [];}}
function fdCo(){var c=fdCos(),n=c.filter(function(x){return x.now;})[0]||(c.length===1?c[0]:null);return n&&n.name||"Lumpurini";}
function fdCoGo(c){if(c.now)return;msg("Відкриваю «"+c.name+"»…");Promise.resolve().then(function(){return window.pult.switchCompany(c.id);}).catch(function(e){msg("Не вдалося перейти. "+((e&&e.message)||""),true);});}
function fdMe(){
  var box=document.querySelector(".rail .rb");if(!box)return;
  var me={};try{me=window.pult.me()||{};}catch(e){}
  var b=$("mebtn");
  if(!b){b=el("button","me");b.id="mebtn";b.type="button";b.appendChild(el("span","av"));b.appendChild(el("span","nm"));box.appendChild(b);
    b.onclick=function(e){e.stopPropagation();var m={};try{m=window.pult.me()||{};}catch(x){}openPop(b,"",[fdR("agents")===false?null:{text:"Підключити своїх агентів",sub:"ключі агентів",fn:function(){window.open("connect.html","_blank");}},{text:"Вийти",sub:m.name||"",fn:function(){try{window.pult.signOut();}catch(x){}}}].filter(Boolean),fdCos().length>1?fdCos().map(function(c){return {text:c.name,sel:!!c.now,fn:function(){fdCoGo(c);}};}):null);};}
  var cc=b.querySelector(".cmpn");if(fdCos().length>1){if(!cc){cc=el("span","cmpn");b.insertBefore(cc,b.lastChild);}cc.textContent=fdCo();}else if(cc)b.removeChild(cc);
  b.title=(me.name||"")+(fdCos().length>1?" · "+fdCo()+" · змінити компанію":"")+" · вийти";b.firstChild.textContent=initials(me.name)||"?";b.lastChild.textContent=String(me.name||"").split(/\s+/).slice(0,2).join(" ");
  drawView();drawNotes();
}

/* ===== Шари вгорі пульта (замість колонки «Де я стою») ===== */
function fdCrumbs(){
  var s=S.snap,V=FD.cv||window.__CV||"a";
  var items=[{type:"company",id:"company",kind:"Компанія",name:fdCo(),who:"Уся компанія",col:"var(--data)",go:function(){go("company",null);}}],my=fdMy(),top=fdTop();
  if(my){if(my.length>1){items[0].kind=top?plur(my.length,"контур","контури","контурів"):"Рівень";items[0].name=fdSwitch()&&!vwSame(my,vwPre(vwList()))?"Вибрані контури":"Мої контури";items[0].who="";}else items=[];}
  if(s&&S.layer!=="company"){var c=byIdIn(s.contours,S.layer);if(c)items.push({type:"contour",id:c.id,kind:"Контур",name:c.name,who:(c.resp.join(", ")||"без відповідального")+(c.helper.length?" · помічник "+c.helper.join(", "):""),col:ccol(c.id),go:function(){go(c.id,null);}});}
  if(s&&S.dir){var d=byIdIn(s.directions,S.dir);if(d)items.push({type:"direction",id:d.id,kind:"Напрям",name:d.name,who:(d.owner.join(", ")||"без власника"),col:dcol(d),go:function(){}});}
  var w=el("nav","ctop v-"+V);w.setAttribute("aria-label","Де я стою");
  var row=el("div","crow");
  items.forEach(function(it,i){
    var last=i===items.length-1;
    if(!last){var b=el("button","cchip");b.type="button";b.style.setProperty("--c",it.col);b.appendChild(el("span",null,it.name));b.title=it.kind+": перейти";b.onclick=it.go;row.appendChild(b);row.appendChild(el("span","csep","›"));return;}
    if(V==="a"){
      var h=el("div","chere");h.style.setProperty("--c",it.col);h.setAttribute("data-t",it.type+"|"+it.id);
      h.appendChild(el("b",null,it.name));h.appendChild(el("span",null,[it.kind,it.who].filter(Boolean).join(" · ")));h.appendChild(micBtn({type:it.type,id:it.id},it.name));row.appendChild(h);
    }else{
      if(items.length>1)row.lastChild&&row.removeChild(row.lastChild);
      var band=el("div","cband");band.style.setProperty("--c",it.col);band.setAttribute("data-t",it.type+"|"+it.id);
      var tx=el("div","ctx");tx.appendChild(el("b",null,it.name));tx.appendChild(el("span",null,[it.kind,it.who].filter(Boolean).join(" · ")));band.appendChild(tx);band.appendChild(micBtn({type:it.type,id:it.id},it.name));
      w.appendChild(row);w.appendChild(band);
    }
  });
  if(V==="a")w.appendChild(row);
  if(V!=="a"&&!row.parentNode)w.appendChild(row);
  return w;
}
/* ===== Права колонка виїжджає ===== */
function fdDrawer(open){
  var sd=$("side");if(!sd)return;
  var was=sd.classList.contains("dopen");
  sd.classList.toggle("dopen",!!open);
  if(open&&!was)fjSetTab("say");else fjSetTab(fj().tab);
  if(open)setTimeout(function(){var ch=$("chat");if(ch&&ch.classList.contains("review"))fjSetTab("queue");},0);
}
/* після відправки: колонка лишається, нова вказівка спалахує */
function fdSent(){
  fjSetTab("queue");
  var q=$("queue");if(!q)return;
  q.scrollTop=q.scrollHeight;
  var it=q.querySelectorAll(".qi"),last=it[it.length-1];
  if(last){last.classList.remove("qnew");void last.offsetWidth;last.classList.add("qnew");}
}
function fdDrawerInit(){
  var sd=$("side");if(!sd||$("qfab"))return;
  sd.classList.add("drawer");sd.classList.remove("off");U.sideOff=false;
  setSide=function(off){U.sideOff=false;if(off)setChat(false);};
  var tg=$("sidetog");if(tg){tg.setAttribute("aria-label","Відкрити вказівки");tg.title="Відкрити вказівки";}
  var fb=el("button","qfab");fb.id="qfab";fb.type="button";fb.setAttribute("aria-label","Відкрити вказівки");fb.title="Вказівки";
  fb.appendChild(svg(window.pult.canDictate()?"mic":"edit",16));var n=el("b");n.id="qfabn";fb.appendChild(n);
  n.textContent=window.pult.commands().length||"";
  fb.onclick=function(e){e.stopPropagation();setChat(true);fjSetTab("say");if(window.pult.canDictate()&&!U.rec)toggleDict();else{var t=$("cmdtxt");if(t)t.focus();}};sd.appendChild(fb);
  fjInit();
  document.addEventListener("mousedown",function(e){
    if(!sd.classList.contains("dopen"))return;
    var t=e.target;
    if(sd.contains(t)||t.closest(".micb,.pop,.win,.modal,#pop"))return;
    if(U.rec)return;
    U.sideCut=Date.now();setChat(false);
  });
}

/* ===== Журнал вказівок за 24 години ===== */
var FJ;
var JST={queued:["В черзі","q"],working:["Виконується","w"],done:["Виконано","ok"],partial:["Частково","part"],failed:["Не виконано","bad"],cancelled:["Скасовано","off"]};
function fjRows(){try{return (window.pult.journal&&window.pult.journal())||[];}catch(e){return [];}}
function fjTime(s){
  var d=new Date(s);if(isNaN(d))return "";
  var hm=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);
  var t=new Date();return d.toDateString()===t.toDateString()?hm:"вчора, "+hm;
}
function fj(){return FJ||(FJ={tab:"say"});}
function fjSetTab(t){
  if(t==="journal"&&!$("journal"))t="queue";
  fj().tab=t;var ch=$("chat");if(!ch)return;
  ch.classList.remove("t-say","t-queue","t-journal","jmode");ch.classList.add("t-"+t);
  ["say","queue","journal"].forEach(function(k){var b=$("tab-"+k);if(b){b.classList.toggle("on",k===t);b.setAttribute("aria-selected",k===t?"true":"false");}});
  if(t==="journal")drawJournal();
  if(t==="queue"){var q=$("queue");if(q)q.scrollTop=q.scrollHeight;}
}
function fjInit(){
  if($("tab-say"))return;
  var qh=document.querySelector("#chat .qh");if(!qh)return;
  var tabs=el("div","jtabs");tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Вказівки");
  var mk=function(k,label){var b=el("button","jtab");b.id="tab-"+k;b.type="button";b.setAttribute("role","tab");b.appendChild(document.createTextNode(label+" "));b.onclick=function(e){e.stopPropagation();fjSetTab(k);if(k==="say"){var t=$("cmdtxt");if(t)t.focus();}};tabs.appendChild(b);return b;};
  mk("say","Вказівка");
  var tq=mk("queue","Черга");var qn=$("qn");if(qn)tq.appendChild(qn);
  if(window.pult.journal){var tj=mk("journal","Журнал");var jn=el("span");jn.id="jn";tj.appendChild(jn);
    var j=el("div","journal");j.id="journal";j.setAttribute("role","tabpanel");
    $("queue").parentNode.insertBefore(j,$("queue").nextSibling);}
  qh.parentNode.replaceChild(tabs,qh);
  fjSetTab(fj().tab);drawJournal();
}
function drawJournal(){
  var j=$("journal");if(!j)return;
  var list=fjRows(),bad=list.filter(function(c){return c.state==="failed"||c.state==="partial";}).length;
  var jn=$("jn");if(jn){jn.textContent=list.length||"";jn.className=bad?"bad":"";jn.title=bad?plur(bad,"вказівка не виконана","вказівки не виконані","вказівок не виконано")+" повністю":"";}
  if(fj().tab!=="journal")return;
  j.textContent="";
  j.appendChild(el("div","jnote","Усі ваші вказівки за останні 24 години. Старші зникають самі."));
  if(!list.length){j.appendChild(el("div","qnone","За добу вказівок не було"));return;}
  list.forEach(function(c){
    var st=JST[c.state]||JST.queued,it=el("div","ji s-"+st[1]);
    if(!c.target||typeof c.target!=="object"||!c.target.type||c.target.type==="air")c=Object.assign({},c,{target:null});
    var top=el("div","jt");
    top.appendChild(el("span","jtime",fjTime(c.created_at)));
    var a=el("span","jaddr"),i=el("i");i.style.background=targetCol(c.target);a.appendChild(i);
    var nm=c.target&&c.target.type!=="air"?targetName(c.target):"";
    a.appendChild(document.createTextNode(nm||(c.target&&c.target.type!=="air"?KIND[c.target.type]||"":"Без адреси")));if(nm)a.title=(KIND[c.target.type]||"")+": "+nm;
    top.appendChild(a);
    if(c.kind==="voice"){var v=el("span","jv");v.title="Надиктовано";v.appendChild(svg("mic",12));top.appendChild(v);}
    top.appendChild(el("span","jst",st[0]));
    it.appendChild(top);
    it.appendChild(el("div","jtext",c.text||""));
    if(c.result||c.page_id){
      var r=el("div","jres");
      if(c.result)r.appendChild(el("span",null,c.result));
      if(c.page_id){var nb=ibtn("notion","Відкрити в Notion те, що змінив агент",function(){window.open("https://app.notion.com/p/"+fdKey(c.page_id),"_blank");});r.appendChild(nb);}
      it.appendChild(r);
    }
    j.appendChild(it);
  });
}

/* значок вкладки: червона крапка й число в назві, коли є нерозібрані */
var FAVSVG="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"14\" fill=\"#14b86a\"/><g fill=\"#fff\"><rect x=\"12\" y=\"12\" width=\"17\" height=\"17\" rx=\"3.5\"/><rect x=\"35\" y=\"12\" width=\"17\" height=\"17\" rx=\"3.5\"/><rect x=\"12\" y=\"35\" width=\"17\" height=\"17\" rx=\"3.5\"/><rect x=\"35\" y=\"35\" width=\"17\" height=\"17\" rx=\"3.5\" fill=\"#172526\"/></g></svg>";
function fdFav(n){
  if(fdFav.n===n)return;fdFav.n=n;
  document.title=(n?"("+(n>99?"99+":n)+") ":"")+"Пульт управління";
  var src=n?FAVSVG.replace("</svg>",'<circle cx="50" cy="14" r="13" fill="#e5242b" stroke="#fff" stroke-width="4"/></svg>'):FAVSVG;
  var put=function(href,type){
    /* Chrome не перечитує змінений href: прибираємо старі значки й додаємо новий */
    Array.prototype.forEach.call(document.querySelectorAll('link[rel~="icon"]'),function(l){l.parentNode.removeChild(l);});
    var l=document.createElement("link");l.id="favlink";l.rel="icon";l.type=type;l.href=href;document.head.appendChild(l);
  };
  var svgUrl="data:image/svg+xml,"+encodeURIComponent(src);
  var img=new Image();
  img.onload=function(){
    try{var c=document.createElement("canvas");c.width=c.height=64;c.getContext("2d").drawImage(img,0,0,64,64);
      if(fdFav.n===n)put(c.toDataURL("image/png"),"image/png");}
    catch(e){put(svgUrl,"image/svg+xml");}
  };
  img.onerror=function(){put(svgUrl,"image/svg+xml");};
  img.src=svgUrl;
}

/* ===== Аналіз фокусів шару ===== */
var FAN={open:null,mode:"summary_focus",people:[]};
var FANM={summary_focus:"Зведення по фокусах",summary:"Зведення по фокусах",summary_all:"Загальне зведення",agenda:"Порядок денний загальної наради",meeting:"Питання для наради"};
function fanScope(){return S.dir?{type:"direction",id:S.dir}:(S.layer!=="company"?{type:"contour",id:S.layer}:{type:"company",id:"company"});}
function fanName(sc){if(sc.type==="company")return fdCo();var x=byIdIn(sc.type==="contour"?S.snap.contours:S.snap.directions,sc.id);return x?x.name:"";}
function fanOpts(){return FAN.mode==="meeting"?{mode:FAN.mode,people:FAN.people.slice()}:{mode:FAN.mode};}
function fanState(sc,opts){try{var st=(window.pult.focusAnalysisState&&(opts===false?window.pult.focusAnalysisState(sc):window.pult.focusAnalysisState(sc,opts||fanOpts())))||null;
  /* якщо сервер віддає останній результат шару — показуємо лише той, що відповідає вибраному режиму */
  if(st&&opts!==false&&st.mode&&(st.mode==="summary"?"summary_focus":st.mode)!==FAN.mode&&st.state!=="thinking")return null;
  if(st&&FAN.mode==="meeting"&&st.people&&st.state!=="thinking"&&st.people.slice().sort().join()!==FAN.people.slice().sort().join())return null;
  return st;}catch(e){return null;}}
function fanBtn(box){
  if(!window.pult.focusAnalysis||!fdHas("analyst")||fdTop()||(S.layer==="company"&&fdSwitch()))return;
  var b=el("button","fchip fan");b.type="button";b.title="Аналіз цього шару";b.setAttribute("aria-label",b.title);
  b.appendChild(svg("spark",15,2.2));b.appendChild(document.createTextNode("Аналіз"));
  var st=fanState(fanScope(),false);if(st&&st.state==="thinking")b.classList.add("busy");
  b.onclick=function(e){e.stopPropagation();FAN.open=fanScope();
    if(U.lp){FAN.mode="meeting";FAN.people=[U.lp];}
    else if(U.lfoc)FAN.mode="summary_focus";
    FAN.sig=null;drawFan();};
  box.appendChild(b);
}
function fanPeople(sc){
  var m={},ix=S.snap;
  var take=function(ids){(ids||[]).forEach(function(id){m[id]=1;});};
  ix.tasks.forEach(function(t){var inS=sc.type==="company"||(sc.type==="direction"?(t.dirs||[]).indexOf(sc.id)>=0:(t.dirs||[]).some(function(d){var x=byIdIn(ix.directions,d);return x&&x.contour===sc.id;}));
    if(inS){take(t.respIds);take(t.setByIds);}});
  return m;
}
function fanText(t){
  var w=el("div","fantext");
  String(t||"").split(/\n/).forEach(function(line){
    var l=line.trim();if(!l)return;
    if(/^#{1,3} /.test(l))w.appendChild(el("h4",null,l.replace(/^#+ /,"")));
    else if(/^[-•] /.test(l))w.appendChild(el("div","li",l.slice(2)));
    else w.appendChild(el("p",null,l));
  });
  return w;
}
function drawFan(){
  var host=$("fanhost");if(!host){host=el("div");host.id="fanhost";document.body.appendChild(host);}
  var sc=FAN.open;if(!sc||!S.snap){host.textContent="";FAN.key=null;return;}
  var st=fanState(sc),key=sc.type+"|"+sc.id;
  /* оновлюємо вміст на місці, без нового затемнення: інакше екран блимає */
  var sig=key+"|"+FAN.mode+"|"+FAN.people.join()+"|"+JSON.stringify(st||null);
  if(FAN.key===key&&FAN.sig===sig&&host.firstChild)return;
  var oldB=FAN.key===key&&host.querySelector(".fanwin .wb"),keepTop=oldB?oldB.scrollTop:0,reuse=!!oldB;
  FAN.key=key;FAN.sig=sig;
  var scr=reuse?host.firstChild:el("div","scrim"),w=el("div","win fanwin"),h=el("div","wh"),hl=el("div"),b=el("div","wb");
  if(reuse)scr.textContent="";else host.textContent="";
  w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","Аналіз");
  scr.onclick=function(e){if(e.target===scr){FAN.open=null;drawFan();}};
  var kind={company:"Компанія",contour:"Контур",direction:"Напрям"}[sc.type];
  var gen={company:"компанії",contour:"контуру",direction:"напряму"}[sc.type],nm=sc.type==="company"?"":" «"+fanName(sc)+"»";
  hl.appendChild(el("div","wn","Аналіз: "+(sc.type==="company"?"уся компанія":kind.toLowerCase()+" «"+fanName(sc)+"»")));
  h.appendChild(hl);h.appendChild(ibtn("x","Закрити",function(){FAN.open=null;drawFan();}));w.appendChild(h);
  var modes=el("div","fanmodes");modes.setAttribute("role","radiogroup");
  [["summary_focus","Зведення по фокусах "+gen+nm,"що з кожним фокусом, де відставання"],
   ["summary_all","Загальне зведення "+gen+nm,"усі задачі, не лише фокуси"],
   ["agenda","Порядок денний загальної наради "+gen+nm,"що обговорити й у якому порядку"],
   ["meeting","Перелік питань для наради з…","оберіть від 1 до 3 людей"]].forEach(function(m){
    var o=el("button","fanmode"+(FAN.mode===m[0]?" on":""));o.type="button";o.setAttribute("role","radio");o.setAttribute("aria-checked",FAN.mode===m[0]?"true":"false");
    o.appendChild(el("b",null,m[1]));o.appendChild(el("span",null,m[2]));
    o.onclick=function(){FAN.mode=m[0];FAN.sig=null;drawFan();};modes.appendChild(o);
  });
  b.appendChild(modes);
  if(FAN.mode==="meeting"){
    var pw2=el("div","fanpeople");pw2.appendChild(el("div","fpl","З ким нарада"+(FAN.people.length?" · "+FAN.people.length+" з 3":"")));
    var inScope=fanPeople(sc),row=el("div","fprow");
    row.appendChild(pplPick({people:S.snap.people,max:3,rank:function(i){return inScope[i]?1:0;},on:function(i){return FAN.people.indexOf(i)>=0;},set:function(i,v){var k=FAN.people.indexOf(i);if(v&&k<0)FAN.people.push(i);else if(!v&&k>=0)FAN.people.splice(k,1);},done:function(){FAN.sig=null;drawFan();}}));
    pw2.appendChild(row);b.appendChild(pw2);
  }
  var thinking=(st&&st.state==="thinking")||FAN.starting===key;
  var run=el("button","go",thinking?"Аналізую…":(st&&st.state==="ready"&&st.mode===FAN.mode?"Оновити аналіз":"Почати аналіз"));run.type="button";run.disabled=thinking;
  run.onclick=function(){if(FAN.starting)return;FAN.starting=key;run.disabled=true;run.textContent="Аналізую…";Promise.resolve().then(function(){return window.pult.focusAnalysis(sc,FAN.mode,FAN.mode==="meeting"?{people:FAN.people.slice()}:{});}).then(function(){FAN.starting=null;FAN.sig=null;drawFan();},function(e){FAN.starting=null;FAN.sig=null;msg(e&&e.code==="no_agent"?"Агент-аналітик ще не підключений.":"Аналіз не запущено. "+((e&&e.message)||""),true);drawFan();});};
  if(FAN.mode==="meeting"&&!FAN.people.length&&!thinking){run.disabled=true;run.title="Спершу оберіть людей";}
  var bt=el("div","wbtn");bt.appendChild(run);b.appendChild(bt);
  if(thinking)b.appendChild(el("div","fanwait","Аналітик читає фокуси, задачі й останні повідомлення в Slack. Зазвичай 1–3 хвилини, вікно можна закрити."));
  else if(st&&st.state==="error")b.appendChild(el("div","fanerr","Не вийшло: "+(st.error||"невідома помилка")));
  else if(st&&st.state==="ready"){
    if(st.at)b.appendChild(el("div","fanat",(FANM[st.mode]||"Аналіз")+(st.mode==="meeting"&&st.people?": "+st.people.map(function(id){var x=byIdIn(S.snap.people,id);return x?x.name:"";}).filter(Boolean).join(", "):"")+" · "+fdTime(st.at)));
    if(st.questions&&st.questions.length){b.appendChild(fanQuestions(st,key,sc));}
    else b.appendChild(fanText(st.text));
    var pw=el("div","fanprops");if((st.proposals||[]).length)pw.appendChild(el("h4",null,"Пропозиції"));
    pw.appendChild(fdProps((st.proposals||[]).slice(0,5),{key:"an|"+key+"|"+(st.at||""),source:"analysis",context:(FANM[st.mode]||"Аналіз")+" · "+kind+" «"+fanName(sc)+"»",ownPh:"Ваше рішення по цьому аналізу: голосом або текстом",redraw:function(){FAN.sig=null;drawFan();}}));
    b.appendChild(pw);
  }
  w.appendChild(b);scr.appendChild(w);if(!reuse)host.appendChild(scr);
  if(reuse)b.scrollTop=keepTop;
}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&FAN.open){FAN.open=null;drawFan();}});

/* які агенти підключені в людини. Немає ключа: його кнопок не видно, підключити можна в меню під іменем */
/* ознаки людини з сервера. Немає ознаки: працює як раніше */
function fdR(k){try{var r=window.pult.rights&&window.pult.rights();return r?r[k]:undefined;}catch(e){return undefined;}}
function fdN(){return fdR("notion_button")!==false;}
function fdBase(k){var b=fdR("bases");return Array.isArray(b)?b.indexOf(k)>=0:true;}
function fdHas(role){if(fdR("agents")===false)return false;try{return window.pult.hasAgent?!!window.pult.hasAgent(role):true;}catch(e){return true;}}
function fdAgents(){document.body.classList.toggle("noqa",!fdHas("queue"));}
/* кому показувати плитки, фокуси й аналіз. Права тримає сервер, тут лише вигляд */
function fdBoss(){if(fdR("pult_section")===false)return false;try{if(!window.pult.myScope)return true;var m=window.pult.myScope();return m==="contour"?!!fdMy():m!=="none";}catch(e){return true;}}
/* людина сама обирає, які контури бачити в пульті: керівники контурів і напрямів. Вибір і права тримає сервер */
function fdSwitch(){try{return !!(window.pult.canSetView&&window.pult.viewContours&&window.pult.canSetView());}catch(e){return false;}}
/* контури людини, які бачить зараз: null означає всю компанію */
function fdMy(){
  try{if(!window.pult.myScope||window.pult.myScope()!=="contour"||!S.snap)return null;
    var L=(window.pult.myContours()||[]).filter(function(id){return byIdIn(S.snap.contours,id);});return L.length?L:null;}catch(e){return null;}
}
/* спільний екран кількох своїх контурів: рівня компанії в людини немає */
function fdGroups(g,items,sc,ix,cols,dense){
  var s=S.snap,my=fdMy(),rows=[],wide=$("main").clientWidth||1000;g.classList.add("bycon");
  /* більше двох рядів плиток не вміщається: беремо щільні */
  if(!dense&&my.reduce(function(a,id){return a+Math.ceil(items.filter(function(o){return (byIdIn(s.directions,o.id)||{}).contour===id;}).length/cols);},0)>(innerHeight<720?1:2)){dense=true;cols=wide>=880?6:(wide>=620?4:3);g.className="grid dense bycon";g.style.gridTemplateColumns="repeat("+cols+",minmax(0,1fr))";}
  s.contours.filter(function(c){return my.indexOf(c.id)>=0;}).sort(function(a,b){return a.name.localeCompare(b.name,"uk");}).forEach(function(c){
    var L=items.filter(function(o){var d=byIdIn(s.directions,o.id);return d&&d.contour===c.id;}),T=lens(ix.top.filter(function(t){return inContour(t,c.id,ix);})),nl=T.filter(late).length;
    var h=el("button","cgh");h.type="button";h.title="Відкрити контур";h.style.setProperty("--c",ccol(c.id));h.appendChild(el("i"));h.appendChild(el("b",null,c.name));
    h.appendChild(el("span",null,T.length?plur(T.length,"задача","задачі","задач"):"задач немає"));if(nl)h.appendChild(el("span","lt",plur(nl,"прострочена","прострочені","прострочених")));
    var ar=svg("right",15);h.appendChild(ar);h.onclick=function(){go(c.id,null,h);};g.appendChild(h);rows.push("max-content");
    L.forEach(function(o){o.dense=dense;g.appendChild(plate(o));});for(var i=0;i<Math.ceil(L.length/cols);i++)rows.push("minmax(max-content,1fr)");
  });
  g.style.gridTemplateRows=rows.join(" ");
}
function fdTop(){return S.layer==="company"&&!S.dir&&!!fdMy();}

/* ===== Пропозиції агента: однаково в черзі, пораді й аналізі — Так / Ні / Змінити + своє рішення ===== */
var FP={};
function fpQ(o){return Promise.resolve().then(function(){return window.pult.toQueue(o);});}
function fpMic(ta){
  if(!window.pult.canDictate())return null;
  var b=ibtn("mic","Надиктувати",function(){
    if(U.rec){window.pult.stopDictation();return;}
    window.pult.dictate(ta,{onState:function(e){U.rec=e.state==="listening";b.classList.toggle("on",U.rec);}}).catch(function(e){U.rec=false;b.classList.remove("on");if(!(e&&e.code==="stopped"))msg("Голос не ввімкнувся. Можна набрати текст.",true);});
  });return b;
}
function fpEditor(val,ph,onSend){
  var w=el("div","fped"),ta=el("textarea");ta.value=val||"";ta.placeholder=ph;ta.setAttribute("aria-label",ph);
  var go=function(){var v=ta.value.trim();if(!v){ta.focus();return;}if(U.rec){Promise.resolve(window.pult.stopDictation()).then(function(){onSend(ta.value.trim()||v,ta);});return;}onSend(v,ta);};
  ta.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();go();}};
  w.appendChild(ta);var r=el("div","fpr");var m=fpMic(ta);if(m)r.appendChild(m);
  var sb=ibtn("enter","Відправити в чергу",go);sb.className="ib fsend";r.appendChild(sb);w.appendChild(r);
  w._ta=ta;if(ta.value)setTimeout(function(){fdGrow(ta);},0);return w;
}
/* Готова відповідь із поради: людина бачить увесь текст, може поправити й сама надсилає коментар */
function rpDone(k,v){
  var m={};try{m=JSON.parse(localStorage.getItem("pult.replies")||"{}")||{};}catch(e){}
  if(v===undefined)return m[k]||null;
  m[k]=v;var ks=Object.keys(m);if(ks.length>100)ks.sort(function(a,b){return (m[a].at||0)-(m[b].at||0);}).slice(0,ks.length-100).forEach(function(x){delete m[x];});
  try{localStorage.setItem("pult.replies",JSON.stringify(m));}catch(e){}
}
function rpRow(pr,i,st,ctx){
  var key=ctx.key+"|"+i,R=st.rp||(st.rp={}),P=S.snap.people,r=R[i];
  if(!r){r=R[i]={text:String(pr.reply),to:{},no:false,busy:false};(pr.people||[]).forEach(function(id){P.forEach(function(p){if(fdKey(p.id)===fdKey(id))r.to[p.id]=1;});});}
  var row=el("div","fprop rp"+(r.no?" no":"")),done=rpDone(key);
  row.appendChild(el("div","fpt",pr.text||"Відповісти коментарем"));
  if(done){
    row.classList.add("sent");var q=el("div","rpsent");String(done.text).split(/\n+/).forEach(function(x){if(x.trim())q.appendChild(el("p",null,x));});row.appendChild(q);
    var ok=el("div","fpok");ok.appendChild(svg("ok",13));ok.appendChild(document.createTextNode(" Коментар надіслано"+(done.who?", тегнуто: "+done.who:"")));row.appendChild(ok);return row;
  }
  var qd=el("div","qd"),no=el("button","d-no"+(r.no?" on":""),"Ні");no.type="button";no.onclick=function(e){e.stopPropagation();r.no=!r.no;ctx.redraw();};
  if(r.no){qd.appendChild(no);row.appendChild(qd);return row;}
  var ta=el("textarea","foctxt rpt"),go=el("button","d-yes rpgo","Надіслати коментар");
  ta.value=r.text;ta.maxLength=2000;ta.setAttribute("aria-label","Текст коментаря");
  var fit=function(){ta.style.height="auto";ta.style.height=Math.max(58,ta.scrollHeight)+"px";},upd=function(){r.text=ta.value;go.disabled=r.busy||!ta.value.trim();ta.disabled=r.busy;};
  ta.oninput=function(){upd();fit();};
  var who=el("div","cmw");who.appendChild(el("span",null,"Тегнути:"));
  who.appendChild(pplPick({people:P.filter(function(p){return p.id!==mnId();}),on:function(i){return !!r.to[i];},set:function(i,v){if(v)r.to[i]=1;else delete r.to[i];},busy:function(){return r.busy;}}));
  go.type="button";go.title="Коментар одразу з'явиться в Notion";
  go.onclick=function(e){e.stopPropagation();var tx=ta.value.trim();if(!tx||r.busy)return;r.busy=true;upd();go.textContent="Надсилаю…";
    var ids=Object.keys(r.to),nm=ids.map(function(x){return (byIdIn(P,x)||{}).name;}).filter(Boolean).join(", ");
    Promise.resolve().then(function(){return window.pult.addComment(ctx.page,tx,ids,{feed:ctx.feed_id});}).then(function(a){if(a&&a.ok===false)throw a;r.busy=false;rpDone(key,{text:tx,who:nm,at:Date.now()});msg("Коментар надіслано");ctx.redraw();},function(er){throw er;}).catch(function(er){r.busy=false;msg("Коментар не надіслано. "+((er&&er.message)||""),true);if(ta.isConnected){upd();go.textContent="Надіслати коментар";}else ctx.redraw();});};
  if(r.busy)go.textContent="Надсилаю…";
  qd.appendChild(go);qd.appendChild(no);qd.appendChild(el("span","rphint",fdN()?"Одразу з'явиться в Notion":"Надішлемо одразу"));
  row.appendChild(ta);row.appendChild(who);row.appendChild(qd);upd();setTimeout(fit,0);return row;
}
function fdProps(list,ctx){
  var st=FP[ctx.key]||(FP[ctx.key]={dec:{},fix:{},own:""}),box=el("div","fprops"),qa=fdHas("queue");
  var base={task_ids:[],source:ctx.source};if(ctx.feed_id)base.feed_id=ctx.feed_id;if(ctx.context)base.context=ctx.context;
  var send=function(text,ids,i){return fpQ(Object.assign({},base,{text:text,task_ids:ids||[]})).then(function(){if(i!=null)st.dec[i]="sent";else st.own="";msg("Вказівку поставлено в чергу");ctx.redraw();},function(e){msg("Не додано в чергу. "+((e&&e.message)||""),true);});};
  list.forEach(function(pr,i){
    if(pr.reply&&ctx.page&&window.pult.addComment){box.appendChild(rpRow(pr,i,st,ctx));return;}
    var d=st.dec[i],row=el("div","fprop"+(d?" "+d:""));
    row.appendChild(el("div","fpt",d==="sent"&&st.fix[i]?st.fix[i]:pr.text));
    if(d==="sent"){var ok=el("div","fpok");ok.appendChild(svg("ok",13));ok.appendChild(document.createTextNode(" У черзі"));row.appendChild(ok);box.appendChild(row);return;}
    if(!qa){box.appendChild(row);return;}
    var qd=el("div","qd");
    var mk=function(key,label,fn){var b=el("button","d-"+key+(d===key?" on":""),label);b.type="button";b.onclick=function(e){e.stopPropagation();fn(b);};qd.appendChild(b);};
    mk("yes","Так",function(b){b.disabled=true;send(pr.text,pr.task_ids,i);});
    mk("no","Ні",function(){st.dec[i]=d==="no"?null:"no";ctx.redraw();});
    mk("fix","Змінити",function(){st.dec[i]=d==="fix"?null:"fix";if(st.dec[i]==="fix"&&st.fix[i]==null)st.fix[i]=pr.text;ctx.redraw();if(st.dec[i]==="fix")setTimeout(function(){var t=box.querySelector('[data-fp="'+i+'"] textarea');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}},0);});
    row.appendChild(qd);
    if(d==="fix"){var ed=fpEditor(st.fix[i],"Як змінити",function(v){st.fix[i]=v;send(v,pr.task_ids,i);});ed.setAttribute("data-fp",i);ed._ta.oninput=function(){st.fix[i]=ed._ta.value;};row.appendChild(ed);}
    box.appendChild(row);
  });
  if(!qa)return box;
  var own=el("div","fpown");own.appendChild(el("div","fpl","Ваше рішення"));
  var oe=fpEditor(st.own,ctx.ownPh||"Своя вказівка по цьому: голосом або текстом",function(v){send(v,[],null);});
  oe._ta.oninput=function(){st.own=oe._ta.value;};own.appendChild(oe);box.appendChild(own);
  return box;
}

/* ===== Фокус: прив'язка, видимий результат, каскад ===== */
var FCB={};
function fdToast(text,isErr){
  msg(text,isErr);clearTimeout(fdToast.t);
  if(!isErr)fdToast.t=setTimeout(function(){var m=$("msg");if(m&&m.textContent===text)msg("");},5000);
}
function fcRec(id){
  var s=window.pult.snapshot();if(!s)return null;
  var all=[].concat(s.tasks||[],s.directions||[],s.initiatives||[],s.nodes||[],s.autos||[],s.contours||[]);
  for(var i=0;i<all.length;i++)if(all[i].id===id)return all[i];return null;
}
function fcName(id){var r=fcRec(id);return r?(r.title||r.name||""):"";}
function fcLayerName(layer){
  if(layer==="company")return "компанії";
  var s=window.pult.snapshot()||{},c=byIdIn(s.contours,layer);if(c)return "контуру «"+c.name+"»";
  var d=byIdIn(s.directions,layer);return d?"напряму «"+d.name+"»":"";
}
function fcWait(id){return !!FCB[id]||F.wait(id);}
/* до яких фокусів запис може вести тут: фокуси цього рівня, а для задачі в контурі ще й фокус її напряму */
function fcOptions(id){
  if(window.pult.focusTargets){
    var tg=[];try{tg=window.pult.focusTargets(id)||[];}catch(e){}
    var cnt={};tg.forEach(function(t){if(!t.missing)cnt[t.layer]=(cnt[t.layer]||0)+1;});
    return tg.map(function(t){
      var ln=fcLayerName(t.layer)||(t.type==="company"?"компанії":(t.type==="contour"?"контуру «":"напряму «")+(t.layer_name||"")+"»");
      return {f:{id:t.id,text:t.text,order:t.order},layer:t.layer,ln:ln,missing:!!t.missing,on:!!t.linked,label:"Фокус "+ln+(cnt[t.layer]>1?" "+t.order:"")};
    });
  }
  var lay=F.layer(),mine=[];try{mine=window.pult.taskFocus(id)||[];}catch(e){}
  var out=[],layers=[lay],r=fcRec(id),s=window.pult.snapshot()||{};
  if(!S.dir&&S.layer!=="company"&&r&&r.dirs)r.dirs.forEach(function(d){var dd=byIdIn(s.directions,d);if(dd&&dd.contour===S.layer&&layers.indexOf(d)<0)layers.push(d);});
  layers.forEach(function(L){
    var fs=window.pult.focuses(L)||[];
    if(!fs.length)out.push({f:{id:null},layer:L,ln:fcLayerName(L),missing:true});
    fs.forEach(function(f){out.push({f:f,layer:L,ln:fcLayerName(L),label:"Фокус "+fcLayerName(L)+(fs.length>1?" "+f.order:""),on:mine.indexOf(f.id)>=0});});
  });
  return out;
}
/* хто може міняти фокус: каже pult.canManage (запис) і pult.canFocusLayer (рівень) */
function fcCan(id){try{return !window.pult.canManage||!!window.pult.canManage(id);}catch(e){return true;}}
function fcLay(layer){try{return !window.pult.canFocusLayer||!!window.pult.canFocusLayer(layer);}catch(e){return true;}}
function fcSetFocus(layer,ln){
  var s=window.pult.snapshot()||{},kind=layer==="company"?"компанії":(byIdIn(s.contours,layer)?"контуру":"напряму");
  var nm=layer==="company"?"Фокус компанії":(kind==="контуру"?"Фокус контуру":"Фокус напряму"),slots=layer==="company"?3:(kind==="контуру"?2:1);
  openModal({kind:"focus",order:1,layer:layer,name:nm+(slots>1?" 1":""),edit:true});
}
function fcRun(id,fn,okText){
  FCB[id]=true;render();
  Promise.resolve().then(fn).then(function(r){
    delete FCB[id];
    if(r&&r.ok===false){F.fail({message:r.why||""});render();return;}
    fdToast(F.wait(id)?"Додано в чергу: позначку «Фокус» у Notion змінить агент черги":okText);render();
  },function(e){delete FCB[id];F.fail(e);render();});
}
function fcToggle(id,anchor){
  if(FCB[id]||!fcCan(id))return;
  var nm=fcName(id);
  if(F.wait(id)){fdToast("Позначка ще записується в Notion, зачекайте");return;}
  var all=fcOptions(id),opts=all.filter(function(o){return !o.missing;}),miss=all.filter(function(o){return o.missing&&fcLay(o.layer);});
  if(!opts.length&&!miss.length&&!F.on(id)){fdToast("Фокуса цього рівня ще немає, його задає керівник");return;}
  var go=function(o){
    var on=!o.on;
    fcRun(id,function(){return window.pult.linkFocus(id,o.f.id,on);},(on?"Фокус поставлено: «":"Фокус знято: «")+nm+"»");
  };
  var linked=opts.filter(function(o){return o.on;});
  if(!opts.length&&F.on(id)){fcRun(id,function(){return window.pult.mark(id,false);},"Фокус знято: «"+nm+"»");return;}
  if(opts.length===1&&!miss.length){
    if(!opts[0].on&&F.on(id)){fcRun(id,function(){return window.pult.mark(id,false);},"Фокус знято: «"+nm+"»");return;}
    go(opts[0]);return;
  }
  var items=opts.map(function(o){return {text:(o.on?"✓ ":"")+o.label,sub:o.f.text,sel:o.on,fn:function(){go(o);}};});
  miss.forEach(function(o){items.push({text:"У "+o.ln+" ще немає фокуса. Задати?",fn:function(){fcSetFocus(o.layer,o.ln);}});});
  if(F.on(id)&&!linked.length&&opts.length)items.push({text:"Зняти позначку «Фокус»",fn:function(){fcRun(id,function(){return window.pult.mark(id,false);},"Фокус знято: «"+nm+"»");}});
  openPop(anchor,opts.length?"До якого фокуса веде":"Фокуса ще немає",items);
}
/* рядок задачі у вікні: натиснули, відкрилась задача; закрили, повернулись сюди */
function taskBtn(t,m){
  var b=el("button","fcht"),i=el("i");b.type="button";i.style.background=PC[t.prio]||"var(--line)";b.appendChild(i);b.appendChild(el("span",null,t.title||t.name));
  b.appendChild(el("small",null,(t.resp||t.exec||[]).join(", ")||"без відповідального"));b.appendChild(el("small",late(t)?"lt":"",t.due?fmtDate(t.due):"без терміну"));
  b.onclick=function(){openModal({kind:"task",id:t.id,back:m});};return b;
}
/* вікно фокуса: що до нього веде, прив'язати й відв'язати */
IC.plus='<path d="M12 5v14"></path><path d="M5 12h14"></path>';
var FCK=[["direction","Напрям"],["contour","Контур"],["initiative","Ініціатива"],["node","Вузол"],["task","Задача"],["auto","Автоматизація"]];
function fcKind(k){for(var i=0;i<FCK.length;i++)if(FCK[i][0]===k)return i;return FCK.length;}
function fcKindOf(id){var s=window.pult.snapshot()||{},k=[["direction",s.directions],["contour",s.contours],["initiative",s.initiatives],["node",s.nodes],["auto",s.autos]].filter(function(x){return byIdIn(x[1]||[],id);})[0];return k?k[0]:"task";}
function fcLinks(cf,m){
  var box=el("div","fcl"),busy=m.lbusy||(m.lbusy={});
  var draw=function(){
    var keep=box.querySelector(".fcp"),top=keep?keep.scrollTop:(m.ltop||0),had=document.activeElement&&box.contains(document.activeElement);
    var C=[];try{C=window.pult.focusCandidates?window.pult.focusCandidates(cf.id)||[]:[];}catch(e){}
    var ids=[];try{ids=window.pult.focusItems(cf.id)||[];}catch(e){}
    var can={};C.forEach(function(c){can[c.id]=1;});
    var L=ids.map(function(id){return {id:id,name:fcName(id),kind:fcKindOf(id)};}).filter(function(x){return x.name;}),byK=function(a,b){return fcKind(a.kind)-fcKind(b.kind)||a.name.localeCompare(b.name,"uk",{numeric:true});};
    box.textContent="";
    var h=el("div","fclh");h.appendChild(el("div","lbl","До цього фокуса веде"+(L.length?" · "+L.length:"")));
    var free=C.filter(function(c){return ids.indexOf(c.id)<0;}).sort(byK);
    if(free.length){var ab=el("button","fcadd",m.link?"Готово":"Прив'язати");ab.type="button";if(!m.link)ab.insertBefore(svg("plus",14,2.2),ab.firstChild);ab.setAttribute("aria-expanded",m.link?"true":"false");ab.onclick=function(){m.link=!m.link;m.lq="";m.ltop=0;draw();var q=box.querySelector("input");if(q)q.focus();};h.appendChild(ab);}else m.link=false;
    box.appendChild(h);
    var run=function(x,on){
      if(busy[x.id])return;busy[x.id]=1;m.lerr="";draw();
      Promise.resolve().then(function(){return window.pult.linkFocus(x.id,cf.id,on);}).then(function(r){if(r&&r.ok===false)throw {message:r.why};},function(e){throw e;})
        .catch(function(e){m.lerr="Не збережено: «"+x.name+"». "+((e&&e.message)||"Спробуйте ще раз.");})
        .then(function(){delete busy[x.id];if(U.modal!==m)return;if(box.isConnected)draw();else drawModal();});
    };
    var row=function(x,act){var r=el("div","row"+(busy[x.id]?" busy":""));r.appendChild(el("span",null,x.name));r.appendChild(el("small",null,(FCK[fcKind(x.kind)]||["",""])[1]));if(act)r.appendChild(act);return r;};
    if(!L.length)box.appendChild(el("div","fcn","Ще нічого не прив'язано"));
    /* ланцюжок: напрям або контур, його фокус, його задачі у фокусі. Поки людина прив'язує, згорнутий */
    var H={};if(!m.link&&window.pult.focusChain)try{(window.pult.focusChain(cf.id)||[]).forEach(function(c){H[c.id]=c;});}catch(e){}
    var chain=function(c){
      var w=el("div","fch"),T=sortDue((c.tasks||[]).filter(function(i){return ids.indexOf(i)<0;}).map(fcRec).filter(Boolean));
      (c.focuses||[]).forEach(function(x){var f=el("div","fchf");f.appendChild(svg("target",14,2.2));f.appendChild(el("span",null,x));w.appendChild(f);});
      if(!(c.focuses||[]).length)w.appendChild(el("div","fcn",c.kind==="contour"?"Фокуса контуру ще немає":"Фокуса напряму ще немає"));
      T.forEach(function(t){w.appendChild(tbtn(t));});
      if(!T.length)w.appendChild(el("div","fcn","Задач у фокусі ще немає"));
      return w;
    };
    var tbtn=function(t){return taskBtn(t,m);};
    L.sort(byK).forEach(function(x){var d=null;if(can[x.id]){d=ibtn("x","Відв'язати: "+x.name,function(){run(x,false);});d.disabled=!!busy[x.id];}var r=row(x,d);r.insertBefore(fmark(),r.firstChild);box.appendChild(r);if(H[x.id])box.appendChild(chain(H[x.id]));});
    if(m.lerr){var er=el("div","nte",m.lerr);er.setAttribute("role","alert");box.appendChild(er);}
    if(!m.link)return;
    var q=el("input","fcq");q.type="text";q.placeholder="Знайти за назвою";q.setAttribute("aria-label",q.placeholder);q.value=m.lq||"";q.autocomplete="off";
    var P=el("div","fcp");P.onscroll=function(){m.ltop=P.scrollTop;};
    var list=function(){
      P.textContent="";var v=norm(m.lq||""),R=free.filter(function(c){return !v||norm(c.name).indexOf(v)>=0;});
      R.slice(0,60).forEach(function(c){var b=el("button","fco"+(busy[c.id]?" busy":""));b.type="button";b.disabled=!!busy[c.id];b.appendChild(svg("plus",14,2.2));b.appendChild(el("span",null,c.name));b.appendChild(el("small",null,(FCK[fcKind(c.kind)]||["",""])[1]));b.onclick=function(){run(c,true);};P.appendChild(b);});
      if(R.length>60)P.appendChild(el("div","fcn","Ще "+(R.length-60)+". Уточніть пошук."));
      if(!R.length)P.appendChild(el("div","fcn","Нічого не знайдено"));
    };
    q.oninput=function(){m.lq=q.value;m.ltop=0;list();P.scrollTop=0;};
    q.onkeydown=function(e){if(e.key==="Escape"){e.stopPropagation();m.link=false;draw();}};
    box.appendChild(q);box.appendChild(P);list();P.scrollTop=top;
    if(had)q.focus();
  };
  draw();setTimeout(function(){var p=box.querySelector(".fcp");if(p&&m.ltop)p.scrollTop=m.ltop;},0);return box;
}
/* зняти фокус рівня: спершу питаємо, що відв'яжеться */
function fcAskRemove(cf,doit){
  var ids=[];try{ids=window.pult.focusItems(cf.id)||[];}catch(e){}
  var names=ids.map(fcName).filter(Boolean),n=names.length;
  try{if(window.pult.focusUnlinkCount){var uc=window.pult.focusUnlinkCount(cf.id);if(uc&&uc.links!=null)n=uc.links;}}catch(e){}
  var anchor=document.activeElement&&document.activeElement.getBoundingClientRect?document.activeElement:document.body;
  var title=n?"Зняти фокус? До нього веде "+n+": "+names.slice(0,3).join(", ")+(n>3?" та ще "+(n-3):""):"Зняти фокус?";
  setTimeout(function(){openPop(anchor,title,[{text:n?"Так, зняти фокус і відв'язати "+n:"Так, зняти фокус",fn:doit},{text:"Ні, залишити",fn:function(){}}]);var pb=document.querySelector("#pop .pop");if(pb)pb.classList.add("ontop");},0);
}
/* будь-що потрапило в чергу при закритій колонці: повідомлення й спалах квадрата */
function fdQTick(list){
  var n=list.length,was=U.qlenT;U.qlenT=n;
  /* при відкритті пульта: є невідправлене в черзі, колонка виїжджає сама */
  if(!U.qHint&&list.some(function(c){return c.at&&c.at<FD_T0;})&&Date.now()-FD_T0<15000){U.qHint=true;setTimeout(function(){setChat(true);fjSetTab("queue");},900);return;}
  if(n>0)U.qHint=true;
  if(was==null||n<=was)return;
  var sd=$("side");if(sd&&sd.classList.contains("dopen"))return;
  var last=list[list.length-1]||{},t=String(last.text||"").split("\n")[0];
  if(t.length>70)t=t.slice(0,68)+"…";
  fdToast("Додано в чергу: «"+t+"»");
  var fb=$("qfab");if(fb){fb.classList.remove("qpulse");void fb.offsetWidth;fb.classList.add("qpulse");}
}

var FD_T0=Date.now();
/* закриваєте вкладку, а в черзі щось лишилось: браузер перепитає */
window.addEventListener("beforeunload",function(e){
  var n=0;try{n=window.pult.commands().length;}catch(x){}
  if(n>0){e.preventDefault();e.returnValue="У черзі "+n+" не розібраних вказівок";return e.returnValue;}
});
/* агент усе виконав без помилок: колонка сама від'їжджає */
var FD_DONE=null;
function fdDoneClose(a,bad){
  if(bad||FD_DONE===a.at)return;
  var first=FD_DONE===null;FD_DONE=a.at;
  if(first&&Date.now()-FD_T0<5000)return; /* старий результат при відкритті */
  setTimeout(function(){if(U.rec)return;var t=$("cmdtxt");if(t&&t.value.trim())return;setChat(false);var n=(a.report||[]).length;fdToast(n?"Агент черги: зроблено "+n+". Деталі в журналі":"Агент черги: готово");},1800);
}

/* ===== Тривоги: агент знаходить тривожні задачі, людина ставить 1–3 зірки або «Не тривога» ===== */
var FA={gone:{},hover:{}};
function faRows(){if(!window.pult.alarms)return null;try{if(window.pult.canAlarms&&!window.pult.canAlarms())return null;}catch(e){return null;}try{var r=window.pult.alarms();return r==null?null:r.filter(function(a){return !FA.gone[a.id];});}catch(e){return null;}}
var FASTAR='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/></svg>';
var FALAB=["Не тривога","Тримати в полі зору","Розібратися цього тижня","Розібратися зараз"];
function faCard(a){
  var ids=a.task_ids||(a.tasks||[]).map(function(x){return x.id;}),tn={};(a.tasks||[]).forEach(function(x){tn[fdKey(x.id)]=x.title?(x.title+(x.closed?" (закрита)":"")):"";});
  var tasks=ids.map(function(id){return {id:id,t:fdTask({page_id:id}),title:tn[fdKey(id)]};});
  var t0=tasks[0]&&tasks[0].t,c=el("div","ev alarm");
  c.style.setProperty("--c",a.agent_stars>=3?"var(--p1)":a.agent_stars===2?"#f0a040":"var(--line)");
  var l=el("div","l"),sq=el("span","sq");l.appendChild(sq);c.appendChild(l);
  var m=el("div","evm"),tr=el("div","trow");tr.appendChild(el("div","what",a.title||"Без назви"));
  if(a.agent_stars!=null){var ag=el("span","agst");ag.title="Оцінка агента, підказка";ag.appendChild(document.createTextNode("агент "));for(var i=1;i<=3;i++)ag.appendChild(el("i",i<=a.agent_stars?"on":null,"★"));if(!a.agent_stars)ag.textContent="агент: не тривога";tr.appendChild(ag);}
  m.appendChild(tr);
  if(a.reason||a.what){var w=el("div","awhy");String(a.reason||a.what).split(/\n+/).forEach(function(x){if(x.trim())w.appendChild(el("p",null,x));});m.appendChild(w);}
  var meta=el("div","meta");
  if(a.postponed)meta.appendChild(el("span","again","є відкладені задачі"));
  if(a.times>1)meta.appendChild(el("span","again","знову, "+plur(a.times,"день","дні","днів")));
  if(meta.children.length)m.appendChild(meta);
  /* задачі тривоги: кожна з описом і Notion */
  var tl=el("div","atasks");
  tasks.forEach(function(x){
    var t=x.t,r=el("div","atk"),nm=el("span","atn",t?t.title:(x.title||"Задача (закрита або поза пультом)"));r.appendChild(nm);
    var mt=[];if(t){mt.push(t.resp.join(", ")||"без відповідального");var wh=fdWhere({page_id:x.id});if(wh.length)mt.push(wh[wh.length-1]);if(t.due)mt.push("термін "+shortDate(t.due));}
    if(mt.length)r.appendChild(el("span","atm",mt.join(" · ")));
    var bx=el("div","acts");
    r._open=function(){if(t)openModal({kind:"task",id:t.id});};
    bx.appendChild(ibtn("notion","Відкрити задачу в Notion",function(){window.open("https://app.notion.com/p/"+fdKey(x.id),"_blank");}));
    r.appendChild(bx);if(t)tapOn(r,nm);tl.appendChild(r);
  });
  m.appendChild(tl);
  var rate=el("div","arate"),stars=el("div","stars");stars.setAttribute("role","group");stars.setAttribute("aria-label","Наскільки це тривожно");
  var mt0=a.task_id?fdTask({page_id:a.task_id}):t0;rate.appendChild(micBtn({type:"task",id:(mt0&&mt0.id)||a.task_id||ids[0]||"air"},"Тривога: "+(a.title||"")));
  var paint=function(n){Array.prototype.forEach.call(stars.children,function(b,i){b.classList.toggle("on",i<n);});};
  var send=function(n){
    FA.gone[a.id]=1;
    fdLeave(c,function(){
      Promise.resolve().then(function(){return window.pult.rateAlarm(a.id,n);}).then(function(){fdToast("Оцінку збережено: "+FALAB[n].toLowerCase());},function(e){delete FA.gone[a.id];say2("Оцінку не збережено. "+((e&&e.message)||""));}).then(function(){render();});
      render();
    });
  };
  [1,2,3].forEach(function(n){
    var b=el("button","st");b.type="button";b.innerHTML=FASTAR;b.title=FALAB[n];b.setAttribute("aria-label",FALAB[n]+": "+plur(n,"зірка","зірки","зірок"));
    b.onmouseenter=function(){paint(n);};b.onfocus=function(){paint(n);};b.onclick=function(){send(n);};stars.appendChild(b);
  });
  stars.onmouseleave=function(){paint(0);};
  rate.appendChild(stars);
  rate.appendChild(el("span","sth","1 у полі зору · 2 цього тижня · 3 зараз"));
  var no=el("button","btn notal","Не тривога");no.type="button";no.onclick=function(){send(0);};rate.appendChild(no);
  m.appendChild(rate);
  c.appendChild(m);
  return c;
}
function faDraw(f,list){
  if(!list.length){
    var d=el("div","fdone"),big=el("div","big");big.appendChild(svg("ok",36));d.appendChild(big);
    d.appendChild(el("h2",null,"Тривог немає"));d.appendChild(el("p",null,"Усі тривоги оцінено. Нові з'являться тут після наступного розбору агента."));f.appendChild(d);return;
  }
  f.appendChild(el("div","binnote","Агент переглянув відкриті задачі й вибрав те, що загрожує компанії. Оцініть кожну тривогу зірками або «Не тривога». Оцінена тривога зникає. Якщо задача не закрита й загроза триває, вона повернеться завтра."));
  list.slice().sort(function(x,y){return (y.agent_stars||0)-(x.agent_stars||0);}).forEach(function(a){f.appendChild(faCard(a));});
}

/* питання для зустрічі: кожне можна прибрати, решту агент запише в базу зустрічей */
var FQ={};
function fanQuestions(st,key,sc){
  var k=key+"|"+(st.at||""),dz=FQ[k]||(FQ[k]={del:{},sent:false});
  var box=el("div","fanq2"),ol=el("ol","fql");
  var left=st.questions.map(function(q,i){return {q:q,i:i};}).filter(function(x){return !dz.del[x.i];});
  left.forEach(function(x){
    var q=typeof x.q==="string"?{text:x.q}:x.q,li=el("li");
    var tx=el("div","fqt"),pn=(st.people||[]).length>1&&q.person?q.person:"";tx.appendChild(el("span",null,(pn?pn+": ":"")+(q.text||"")));if(q.why)tx.appendChild(el("small",null,q.why));li.appendChild(tx);
    if(!dz.sent){var rm=ibtn("x","Прибрати питання",function(){dz.del[x.i]=1;FAN.sig=null;drawFan();});rm.classList.add("fqx");li.appendChild(rm);}
    ol.appendChild(li);
  });
  box.appendChild(ol);
  var gone=st.questions.length-left.length;
  var bar=el("div","fqbar wbtn");
  if(gone&&!dz.sent){var bk=el("button",null,"Повернути прибрані ("+gone+")");bk.type="button";bk.onclick=function(){dz.del={};FAN.sig=null;drawFan();};bar.appendChild(bk);}
  var names=(st.people||[]).map(function(id){var x=byIdIn(S.snap.people,id);return x?x.name:"";}).filter(Boolean);
  if(!dz.sent){
    var wh=el("label","fqwhen","Коли");
    var di=el("input");di.type="date";di.value=dz.date||"";di.setAttribute("aria-label","Дата зустрічі");di.onchange=function(){dz.date=di.value;};
    var ti=el("input");ti.type="time";ti.value=dz.time||"";ti.setAttribute("aria-label","Час зустрічі");ti.onchange=function(){dz.time=ti.value;};
    wh.appendChild(di);wh.appendChild(ti);bar.appendChild(wh);
  }
  var go=el("button","go",dz.sent?"Передано агенту черги":"Створити зустріч");go.type="button";go.disabled=dz.sent||!left.length;
  go.onclick=function(){
    var when=dz.date?" "+dz.date.split("-").reverse().join(".")+(dz.time?", "+dz.time:""):"";
    var text="Створи зустріч"+(names.length?" з "+names.join(", "):"")+when+", порядок денний:\n"+left.map(function(x,n){var q=typeof x.q==="string"?{text:x.q}:x.q;return (n+1)+". "+((st.people||[]).length>1&&q.person?q.person+": ":"")+q.text;}).join("\n");
    fpQ({text:text,source:"analysis",context:"Питання для наради"+(names.length?": "+names.join(", "):"")}).then(function(){dz.sent=true;fdToast("Передано агенту черги: створити зустріч");FAN.sig=null;drawFan();},function(e){msg("Не додано в чергу. "+((e&&e.message)||""),true);});
  };
  bar.appendChild(go);box.appendChild(bar);
  return box;
}
/* поле вказівки росте разом з текстом */
function fdGrow(ta){if(!ta||ta.tagName!=="TEXTAREA")return;ta.style.height="auto";var mx=Math.round(window.innerHeight*0.45);ta.style.height=Math.min(mx,Math.max(ta.scrollHeight,64))+"px";ta.style.overflowY=ta.scrollHeight>mx?"auto":"hidden";}
document.addEventListener("input",function(e){var t=e.target;if(t&&t.tagName==="TEXTAREA"&&t.closest(".fped"))fdGrow(t);},true);

/* план агента: зверху вже зроблене в цьому запуску, нижче рядки, що чекають рішення */
function fdRepRow(r){
  var row=el("div","ar"+(r.ok?" okr":""));row.appendChild(el("b",null,r.ok?"✓":"✗"));row.appendChild(el("span",null,r.text||""));
  if(r.url&&String(r.url).indexOf("https://")===0){var l=el("a","nl");l.appendChild(svg("notion",18));l.href=r.url;l.target="_blank";l.rel="noopener";l.title="Відкрити в Notion";l.setAttribute("aria-label","Відкрити в Notion");row.appendChild(l);}
  if(!r.ok)row.style.color="var(--p1)";return row;
}
function fdPlanInfo(box,a){
  var rep=a.report||[],n=(a.items||[]).length;
  if(!rep.length){box.appendChild(el("div",null,"План готовий"));return;}
  box.classList.add("donerep");
  var ok=rep.filter(function(r){return r.ok;}),bad=rep.filter(function(r){return !r.ok;});
  if(ok.length){box.appendChild(el("div","reph","Зроблено · "+ok.length));ok.forEach(function(r){box.appendChild(fdRepRow(r));});}
  if(bad.length){box.appendChild(el("div","reph bad","Не вийшло · "+bad.length));bad.forEach(function(r){box.appendChild(fdRepRow(r));});}
  box.appendChild(el("div","repq","Потрібне ваше рішення · "+n));
}
/* рядок плану, де агент питає, а не пропонує дію */
function fdAsk(pi){return !!pi&&/\?\s*$/.test(String(pi.action||""));}

/* ===== Зауваження до самого пульта: кнопка на кожному екрані, місце записується саме. Надіслали, побачили подяку, і все (рішення Ігоря, 31.12: без журналу й відповідей) */
IC.note='<path d="M4 5h16v11H11l-4.5 4v-4H4z"></path><path d="M12 8v3.6"></path><path d="M12 13.6v.2"></path>';
IC.clip='<rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 17"></path><circle cx="15.5" cy="9.5" r="1.2"></circle>';
var NT={open:false,d:null,busy:false,err:"",sent:"",t:null};
function ntOn(){if(!window.pult.noteCreate)return false;try{return !!(window.pult.me()||{}).name;}catch(e){return false;}}
function ntKey(){
  if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
  var b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;
  return Array.prototype.map.call(b,function(x){return ("0"+x.toString(16)).slice(-2);}).join("").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,"$1-$2-$3-$4-$5");
}
var NTE={empty:"Напишіть текст зауваження.",too_long:"Текст задовгий: до 4000 знаків.",too_many_shots:"Можна додати до 3 скриншотів.",bad_image:"Скриншот не підійшов: потрібен PNG, JPEG або WebP.",image_too_big:"Скриншот завеликий: до 3 МБ.",not_saved:"Сервер не зберіг, спробуйте ще раз."};
/* де людина зараз: рядок для неї й дані для того, хто виправляє */
function ntPlace(){
  var p=[],m=U.modal,s=S.snap||{},c={screen:U.feed?(U.mine==="foc"?"focus":typeof U.mine==="string"?U.mine:U.mine?"mine":"feed"):"pult",width:innerWidth,height:innerHeight,theme:document.body.classList.contains("lb")?"light":"dark",url:location.origin+location.pathname};
  if(U.feed&&!U.mine){p.push("Стрічка");c.tab=FD.tab;p.push({new:"Нові",later:"Відкладені",trash:"Кошик",alarm:"Тривоги"}[FD.tab]);}
  else if(U.mine==="foc")p.push("Фокуси");
  else if(U.feed){p.push("Мої задачі");c.tab=U.mtab||"now";p.push({now:"Зараз",d3:"3 дні",d7:"Тиждень",none:"Без терміну",far:"Пізніше",set:"Я поставив"}[c.tab]);}
  else{p.push("Пульт");c.tab=U.tab;c.layer=S.layer;c.dir=S.dir||null;var l=byIdIn(s.contours,S.layer),d=S.dir&&byIdIn(s.directions,S.dir);if(l)p.push(l.name);if(d)p.push(d.name);
    p.push({tasks:"Задачі",contours:"Контури",dirs:"Напрями",people:"Люди",inis:"Ініціативи",nodes:"Вузли"}[U.tab]);}
  if($("side").classList.contains("dopen")){p.push("Вказівки");c.window="commands";}
  if(FAN.open){p.push("Аналіз");c.window="analysis";}
  if(m){var r=m.id&&fcRec(m.id),n=m.name||(r&&(r.title||r.name))||"";p.push("вікно"+(n?" «"+n+"»":""));c.window=m.kind;c.item=m.id||null;}
  return {place:p.filter(Boolean).join(" › "),context:c};
}
function ntDraft(){
  if(NT.d)return NT.d;
  var d=null;try{d=JSON.parse(localStorage.getItem("pult.note")||"null");}catch(e){}
  NT.d=d&&d.key?d:{key:ntKey(),text:"",shots:[],at:null};if(!NT.d.shots)NT.d.shots=[];return NT.d;
}
function ntKeep(){
  var d=NT.d;if(!d)return;
  try{if(!d.text&&!d.shots.length){localStorage.removeItem("pult.note");return;}
    try{localStorage.setItem("pult.note",JSON.stringify(d));}catch(e){localStorage.setItem("pult.note",JSON.stringify({key:d.key,text:d.text,at:d.at,shots:[]}));}}catch(e){}
}
/* місце запам'ятовуємо, коли людина почала писати */
function ntMark(d){if(!d.text.trim()&&!d.shots.length)d.at=null;else if(!d.at)d.at=ntPlace();}
/* скриншот стискаємо в браузері */
function ntShrink(file){
  return new Promise(function(ok,no){
    if(!file||!/^image\//.test(file.type)||/svg/.test(file.type)){no({message:"Можна додати лише зображення."});return;}
    var u=URL.createObjectURL(file),im=new Image();
    im.onerror=function(){URL.revokeObjectURL(u);no({message:"Зображення не відкрилося."});};
    im.onload=function(){
      var k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
      var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
      ok({name:String(file.name||"screenshot").replace(/\.\w+$/,"")+".jpg",type:"image/jpeg",data:c.toDataURL("image/jpeg",.85)});
    };im.src=u;
  });
}
function ntAdd(files,o,after){
  var L=Array.prototype.slice.call(files||[]);if(!L.length)return;
  NT.err="";
  L.reduce(function(p,f){return p.then(function(){if(o.shots.length>=3)throw {message:"Можна додати до 3 скриншотів."};return ntShrink(f).then(function(x){if(o.shots.length<3)o.shots.push(x);});});},Promise.resolve())
    .catch(function(e){NT.err=(e&&e.message)||"Скриншот не додано.";}).then(after);
}
/* поле з мікрофоном і скриншотами */
function ntField(o,ph,btn,change,send){
  var w=el("div","ntf"),ta=el("textarea","foctxt"),row=el("div","ntb"),go=el("button","go",btn);
  ta.placeholder=ph;ta.setAttribute("aria-label",ph);ta.maxLength=4000;ta.value=o.text||"";
  var upd=function(){go.disabled=NT.busy||!ta.value.trim();ta.style.height="auto";ta.style.height=Math.max(66,Math.min(220,ta.scrollHeight))+"px";};
  ta.oninput=function(){o.text=ta.value;change();upd();};
  ta.onkeydown=function(e){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&!go.disabled){e.preventDefault();send();}};
  var again=function(){change();drawNotes(true);};
  ta.onpaste=function(e){var f=Array.prototype.filter.call((e.clipboardData||{}).files||[],function(x){return /^image\//.test(x.type);});if(f.length){e.preventDefault();ntAdd(f,o,again);}};
  w.appendChild(ta);
  if(o.shots.length){var th=el("div","nts");o.shots.forEach(function(x,i){var b=el("div","ntt"),im=el("img");im.src=x.data;im.alt="Скриншот "+(i+1);b.appendChild(im);b.appendChild(ibtn("x","Прибрати скриншот",function(){o.shots.splice(i,1);again();}));th.appendChild(b);});w.appendChild(th);}
  var fi=el("input");fi.type="file";fi.accept="image/*";fi.multiple=true;fi.hidden=true;fi.onchange=function(){ntAdd(fi.files,o,again);};w.appendChild(fi);
  var sb=el("button","ntsb");sb.type="button";sb.appendChild(svg("clip",15));sb.appendChild(document.createTextNode("Скриншот"));sb.title="Вибрати файл. Або вставте з буфера: Ctrl+V";sb.disabled=o.shots.length>=3;sb.onclick=function(){fi.click();};
  var mc=fpMic(ta);if(mc)row.appendChild(mc);row.appendChild(sb);
  go.type="button";go.onclick=function(){var run=function(){o.text=ta.value;if(ta.value.trim())send();};if(U.rec)Promise.resolve(window.pult.stopDictation()).then(run);else run();};
  row.appendChild(el("span","sp"));row.appendChild(go);w.appendChild(row);w._ta=ta;setTimeout(upd,0);return w;
}
function ntDo(fn,done){
  NT.busy=true;NT.err="";drawNotes(true);
  Promise.resolve().then(fn).then(function(r){if(r&&r.ok===false)throw {code:r.code,message:r.why||r.message};NT.busy=false;done(r||{});drawNotes(true);},function(e){throw e;})
    .catch(function(e){NT.busy=false;NT.err="Не надіслано, текст збережено. "+(NTE[e&&(e.code||e.message)]||(e&&e.message)||"");drawNotes(true);});
}
function ntSend(){
  var d=ntDraft();if(NT.busy||!d.text.trim())return;ntMark(d);
  ntDo(function(){return window.pult.noteCreate({key:d.key,text:d.text.trim(),place:d.at.place,context:d.at.context,shots:d.shots});},function(r){
    NT.d=null;try{localStorage.removeItem("pult.note");}catch(e){}
    NT.sent="Дякуємо! Ми обов'язково розглянемо ваше зауваження. Якщо архітектор розробки його прийме, зробимо це в пульті."+(r.shots_lost?" Скриншот не зберігся, надішліть його ще раз.":"");
    clearTimeout(NT.t);NT.t=setTimeout(function(){if(NT.open&&NT.sent&&!ntDraft().text&&!ntDraft().shots.length)ntClose();},r.shots_lost?15000:7000);});
}
function ntClose(){NT.open=false;NT.sent="";drawNotes(true);}
/* кнопка: завжди на тому самому місці, поверх вікон */
function ntButton(){
  var b=$("ntbtn"),rb=document.querySelector(".rail .rb");if(!rb)return;
  if(!ntOn()){if(b)b.remove();var o=$("ntgap");if(o)o.remove();return;}
  var gap=$("ntgap");if(!gap){gap=el("div");gap.id="ntgap";rb.insertBefore(gap,rb.firstChild);}
  if(!b){b=el("button");b.id="ntbtn";b.type="button";var i=el("i");i.appendChild(svg("note",18));b.appendChild(i);b.appendChild(el("span",null,"Зауваження"));document.body.appendChild(b);
    b.title="Зауваження до пульта: що заважає або що покращити";b.onmousedown=function(e){e.stopPropagation();};
    b.onclick=function(e){e.stopPropagation();NT.open=!NT.open;if(NT.open)vwClose();NT.sent="";NT.err="";drawNotes(true);};
    window.addEventListener("resize",ntPos);}
  ntPos();b.className=NT.open?"on":"";
  b.setAttribute("aria-label","Зауваження до пульта");
}
function ntPos(){var g=$("ntgap"),b=$("ntbtn");if(!g||!b)return;var r=g.getBoundingClientRect();b.style.left=r.left+"px";b.style.top=r.top+"px";}
function drawNotes(force){
  if(!NT)return; /* перший виклик іде до оголошення NT */
  ntButton();
  var w=$("notes");
  if(!NT.open||!ntOn()){if(w)w.remove();return;}
  if(w&&!force)return; /* не збивати людину, поки вона пише */
  if(!w){w=el("section");w.id="notes";w.setAttribute("role","dialog");w.setAttribute("aria-label","Зауваження до пульта");w.addEventListener("mousedown",function(e){e.stopPropagation();});w.addEventListener("click",function(e){e.stopPropagation();});document.body.appendChild(w);}
  w.textContent="";
  var h=el("div","ntw");h.appendChild(el("b",null,"Зауваження до пульта"));h.appendChild(ibtn("x","Закрити",ntClose));w.appendChild(h);
  if(NT.sent){var ok=el("div","ntok");ok.setAttribute("role","status");ok.appendChild(svg("ok",16));ok.appendChild(el("span",null,NT.sent));w.appendChild(ok);}
  var d=ntDraft(),f=ntField(d,"Що заважає або що покращити?",NT.busy?"Надсилаю…":"Надіслати",function(){ntMark(d);ntKeep();NT.sent="";var k=w.querySelector(".ntok");if(k)k.remove();},ntSend);
  w.appendChild(f);
  if(NT.err){var e=el("div","nte",NT.err);e.setAttribute("role","alert");w.appendChild(e);}
  setTimeout(function(){if(!f.isConnected)return;f._ta.focus();f._ta.setSelectionRange(f._ta.value.length,f._ta.value.length);},0);
}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&NT.open){ntClose();e.stopImmediatePropagation();}},true);

/* ===== Налаштування: які контури показувати в пульті ===== */
var VW={open:false,sel:null,busy:false,err:""};
IC.gear='<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z"></path>';
function vwList(){var L=[];try{L=window.pult.viewContours()||[];}catch(e){}return L.slice().sort(function(a,b){return a.name.localeCompare(b.name,"uk");});}
function vwOn(L){return VW.sel||L.filter(function(c){return c.on;}).map(function(c){return c.id;});}
function vwPre(L){return L.filter(function(c){return c.preset;}).map(function(c){return c.id;});}
function vwSame(a,b){return a.slice().sort().join()===b.slice().sort().join();}
function vwClose(){if(!VW||!VW.open)return;VW.open=false;VW.err="";drawView();}
/* галочка видна одразу; якщо натиснули кілька поспіль, на сервер іде останній вибір */
function vwSet(ids){
  VW.sel=ids;VW.err="";drawView();if(VW.busy)return;VW.busy=true;
  var L=vwList(),pre=vwPre(L),std=pre.length&&vwSame(ids,pre);
  Promise.resolve().then(function(){return window.pult.setViewContours(std?null:ids);}).then(function(){
    VW.busy=false;if(VW.sel&&!vwSame(VW.sel,ids)){vwSet(VW.sel);return;}
    VW.sel=null;U.feed=false;U.mine=false;go("company",null);
  }).catch(function(){VW.busy=false;VW.sel=null;VW.err="Не збережено. Спробуйте ще раз.";drawView();});
}
function drawView(){
  if(!VW)return;
  var b=$("vwbtn"),w=$("vwbox"),tg=$("styletog"),sw=fdSwitch(),adm=fdR("access_admin")===true,can=sw||adm;
  if(!can){VW.open=false;if(b)b.remove();if(w)w.remove();return;}
  if(!b&&tg){
    var r=$("vwrow");if(!r){r=el("div");r.id="vwrow";tg.parentNode.insertBefore(r,tg);r.appendChild(tg);}
    b=el("button");b.id="vwbtn";b.type="button";b.title="Налаштування";b.setAttribute("aria-label",b.title);
    var i=el("i");i.appendChild(svg("gear",17));b.appendChild(i);b.appendChild(el("span",null,"Налаштування"));
    b.onclick=function(e){e.stopPropagation();closePop();VW.open=!VW.open;VW.err="";if(VW.open&&NT&&NT.open)ntClose();drawView();var c=VW.open&&document.querySelector("#vwbox input:not(:disabled)");if(c)c.focus();};r.appendChild(b);
  }
  if(b){b.className=VW.open?"on":"";b.setAttribute("aria-expanded",VW.open?"true":"false");}
  if(!VW.open){if(w)w.remove();return;}
  var L=vwList(),on=vwOn(L),pre=vwPre(L),fid=w&&document.activeElement&&w.contains(document.activeElement)?document.activeElement.value:null;
  if(!w){w=el("section");w.id="vwbox";w.setAttribute("role","dialog");w.setAttribute("aria-label","Налаштування");w.addEventListener("click",function(e){e.stopPropagation();});document.body.appendChild(w);}
  w.textContent="";
  var h=el("div","vwh");h.appendChild(el("b",null,"Налаштування"));h.appendChild(ibtn("x","Закрити",vwClose));w.appendChild(h);
  if(adm){var ac=el("a","vwa");ac.href="dostupy.html";ac.appendChild(svg("users",16));var at=el("span");at.appendChild(el("b",null,"Доступи"));at.appendChild(el("small",null,"Хто що бачить і змінює"));ac.appendChild(at);ac.appendChild(svg("right",15));w.appendChild(ac);}
  if(!sw)return;
  w.appendChild(el("div","lbl","Що показувати в пульті"));
  var g=el("div","vwl");
  L.forEach(function(c){
    var y=on.indexOf(c.id)>=0,l=el("label","vwc"),x=el("input");x.type="checkbox";x.value=c.id;x.checked=y;x.disabled=y&&on.length===1;
    if(x.disabled)l.title="Має лишитися хоча б один контур";
    x.onchange=function(){vwSet(y?on.filter(function(i){return i!==c.id;}):on.concat([c.id]));};
    l.style.setProperty("--c",ccol(c.id));l.appendChild(x);l.appendChild(el("i"));l.appendChild(el("span",null,c.name));if(c.preset)l.appendChild(el("small",null,"ваш"));g.appendChild(l);
  });
  w.appendChild(g);
  var f=el("div","vwf"),mk=function(t,ids,off){var q=el("button",null,t);q.type="button";q.disabled=off;q.onclick=function(){vwSet(ids);};f.appendChild(q);};
  if(pre.length)mk("Стандартний набір",pre,vwSame(on,pre));
  mk("Уся компанія",L.map(function(c){return c.id;}),on.length===L.length);w.appendChild(f);
  if(VW.err){var e=el("div","nte",VW.err);e.setAttribute("role","alert");w.appendChild(e);}
  if(fid){var k=Array.prototype.filter.call(w.querySelectorAll("input"),function(z){return z.value===fid;})[0];if(k&&!k.disabled)k.focus();}
}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&VW.open){vwClose();e.stopImmediatePropagation();}},true);
document.addEventListener("click",function(){vwClose();});

/* ===== Документи, рішення, проєкти: лише перегляд і коментарі ===== */
IC.proj='<path d="M4 7l8-4 8 4-8 4z"></path><path d="M4 12l8 4 8-4"></path><path d="M4 17l8 4 8-4"></path>';
IC.find='<circle cx="11" cy="11" r="6"></circle><path d="M20 20l-4.5-4.5"></path>';
IC.users='<circle cx="9" cy="8" r="3.5"></circle><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"></path><path d="M16 5a3.5 3.5 0 0 1 0 6.5"></path><path d="M18 14.5c1.9 1 3 3 3 5.5"></path>';
/* текст документа. Посилання в Notion лишаються текстом, якщо людині кнопки Notion не показуємо */
function docInl(box,s){
  s=s.replace(/<(?!\/?(?:b|strong|i|em|code)\b)[^>]*>/gi,"").replace(/\{[a-z-]+="[^"]*"\}/g,"").replace(/<\/?(?:b|strong)>/gi,"**").replace(/<\/?(?:i|em)>/gi,"").replace(/<\/?code>/gi,"`").replace(/\\([*_`~\[\]#>|$-])/g,"$1");
  var re=/!?\[([^\]]*)\]\(([^)\s]*)[^)]*\)|\*\*(.+?)\*\*|`([^`]+)`|(https?:\/\/[^\s<>()]+)/g,p=0,m;
  while((m=re.exec(s))){
    if(m.index>p)box.appendChild(document.createTextNode(s.slice(p,m.index)));p=re.lastIndex;
    if(m[0][0]==="!"){box.appendChild(el("span","dimg","Зображення"+(m[1]?": "+m[1]:"")));continue;}
    if(m[3]){var b=el("b");docInl(b,m[3]);box.appendChild(b);continue;}
    if(m[4]){box.appendChild(el("code",null,m[4]));continue;}
    var u=m[5]||m[2]||"",t=m[5]||m[1]||u,nt=/^https?:\/\/([^\/]*\.)?notion\.(so|com|site)(\/|$)/i.test(u);
    if(/^https?:\/\//i.test(u)&&(!nt||fdN())){var a=el("a",null,t);a.href=u;a.target="_blank";a.rel="noopener noreferrer";box.appendChild(a);}else box.appendChild(document.createTextNode(nt&&m[5]?"сторінка в Notion":t));
  }
  if(p<s.length)box.appendChild(document.createTextNode(s.slice(p)));
}
function docView(text){
  var box=el("div","md doc"),L=String(text||"").replace(/\r/g,"").replace(/<br\s*\/?>/gi,"\n").replace(/<tr[^>]*>\s*/gi,"\u0001").replace(/\s*<\/tr>/gi,"\u0003").replace(/<\/t[dh]>\s*/gi,"\u0002").replace(/<t[dh]\b[^>]*>\s*/gi,"").replace(/\u0001/g,"\n\u0001").replace(/\u0003/g,"\n").split("\n"),tb=null,code=null;
  var row=function(c){if(!tb){tb=el("table");var w=el("div","dtab");w.appendChild(tb);box.appendChild(w);}var r=el("tr"),hd=!tb.firstChild;c.forEach(function(x){var d=el(hd?"th":"td");docInl(d,x.trim());r.appendChild(d);});tb.appendChild(r);};
  L.forEach(function(raw){
    var l=raw.replace(/\s+$/,""),m;
    if(/^\s*```/.test(l)){if(code)code=null;else{code=el("pre");box.appendChild(code);}tb=null;return;}
    if(code){code.appendChild(document.createTextNode(raw+"\n"));return;}
    if(l[0]==="\u0001"){row(l.slice(1).replace(/\u0002$/,"").split("\u0002"));return;}
    l=l.replace(/\u0002/g," ");
    if(/^\s*\|.*\|$/.test(l)){if(!/^[\s|:-]+$/.test(l))row(l.trim().slice(1,-1).split("|"));return;}
    var ind=Math.min(4,(/^\t*/.exec(l)[0].length)||Math.floor(/^ */.exec(l)[0].length/2)),s=l.trim();
    if(!s||!s.replace(/<[^>]*>/g,"").trim())return;tb=null;
    if(/^-{3,}$/.test(s)){box.appendChild(el("hr"));return;}
    var d;if((m=/^(#{1,6})\s+(.*)$/.exec(s))){d=el("div","h h"+Math.min(3,m[1].length));docInl(d,m[2]);}
    else if((m=/^[-*]\s+\[( |x|X)\]\s+(.*)$/.exec(s))){d=el("div","li");d.appendChild(el("i",null,m[1]===" "?"☐":"☑"));var q=el("span");docInl(q,m[2]);d.appendChild(q);}
    else if((m=/^([-*]|\d+[.)])\s+(.*)$/.exec(s))){d=el("div","li");d.appendChild(el("i",null,/\d/.test(m[1])?m[1]:"•"));var z=el("span");docInl(z,m[2]);d.appendChild(z);}
    else if((m=/^>\s?(.*)$/.exec(s))){d=el("div","qt");docInl(d,m[1]);}
    else{d=el("p");docInl(d,s);}
    if(ind)d.style.marginLeft=ind*20+"px";box.appendChild(d);
  });
  if(!box.firstChild)box.appendChild(el("div","fcn","У документі ще немає тексту"));return box;
}

function fdPoke(what){if(what==="feed")FD.ping=!U.feed||!!U.mine;if(what==="analysis"){if(FAN.open)drawFan();var fb=document.querySelector(".fchip.fan");if(fb){var st=fanState(fanScope());fb.classList.toggle("busy",!!(st&&st.state==="thinking"));}return;}if(S.snap)softRender();}
window.__fdpoke=fdPoke;
window.pult.onChange(function(what){
  if(what==="feed"||what==="advice"||what==="agents"){fdPoke(what);return;}
  if(what==="journal"){drawJournal();return;}
  if(what==="analysis"){fdPoke(what);return;}
  if(what==="alarms"){if(U.feed&&S.snap)softRender();return;}
  if(what==="commands"){drawQueue();if(S.snap)softRender();return;}
  if(what==="agent"){U.amsg="";U.aerr=false;drawQueue();var ag=agentNow(),again=false;if(ag&&ag.state==="done"&&U.replan){U.replan=false;if(window.pult.commands().length){again=true;U.amsg="Агент читає уточнення…";drawAgent();window.pult.agentRun("plan").catch(agentFail("Новий план не запущено. "));}}if(ag&&(ag.state==="plan"||ag.state==="done"||ag.state==="error")&&U.wait&&U.popAt!==ag.state+ag.at){U.popAt=ag.state+ag.at;U.wait=again;if(U.sideOff)setSide(false);setChat(true);}return;}
  if(what==="dictation"){$("cmdmic").style.visibility=window.pult.canDictate()?"":"hidden";if(S.snap)softRender();else boxState();return;}
  if(what==="focus"&&S.snap)softRender();
});
v2Start();
})();
