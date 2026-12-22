/* Raj Darbar Live Editor — prototype (no backend).
   ?edit=1 opens the editor. Guest view stays clean (small Try Editing pill
   in demo; add ?guest=1 to hide even that). Draft saves to localStorage. */
(function(){
"use strict";
var LS_KEY = "rajDarbarDraftV1";
var params = new URLSearchParams(location.search);

var DEFAULTS = {
  groom:"Aarav", bride:"Meera",
  inviteLine:"With the blessings of our elders, we joyfully invite you to celebrate a sacred union.",
  groomFather:"Shri Rajesh Chandra Sharma", groomMother:"Smt. Sunita Sharma",
  brideFather:"Shri Anil Kumar Verma", brideMother:"Smt. Rekha Verma",
  venue:"The Grand Palace", city:"Jaipur",
  date:"2027-02-13", time:"20:00",
  events:[
    {name:"Ring Ceremony", img:"ceremony-ring", date:"2027-02-11", time:"19:00", venue:"Sharma Residence", show:true},
    {name:"Mehendi", img:"ceremony-mehendi", date:"2027-02-12", time:"11:00", venue:"Sharma Residence", show:true},
    {name:"Haldi", img:"ceremony-haldi", date:"2027-02-12", time:"16:00", venue:"Sharma Residence", show:true},
    {name:"Sangeet", img:"ceremony-sangeet", date:"2027-02-12", time:"19:30", venue:"The Grand Palace", show:true},
    {name:"Vivaah", img:"ceremony-vivaah", date:"2027-02-13", time:"20:00", venue:"The Grand Palace", show:true},
    {name:"Reception", img:"ceremony-reception", date:"2027-02-14", time:"20:00", venue:"Royal Banquet Hall", show:true}
  ],
  photos:[
    {img:"assets/gallery-1.webp", cap:"#thefirstwalk"},
    {img:"assets/gallery-2.webp", cap:"#garlandsofus"},
    {img:"assets/gallery-3.webp", cap:"#thepalacegarden"},
    {img:"assets/gallery-4.webp", cap:"#bythelotuspool"},
    {img:"assets/gallery-5.webp", cap:"#theelephantsagree"},
    {img:"assets/gallery-6.webp", cap:"#foreverbegins"}
  ],
  sections:{family:true, date:true, gallery:true, ceremonies:true, compliments:true, rsvp:true},
  music:{on:true, track:"assets/music.mp3"}
};
function clone(o){ return JSON.parse(JSON.stringify(o)); }
var state = clone(DEFAULTS);
try{
  var saved = localStorage.getItem(LS_KEY);
  if(saved){ var parsed = JSON.parse(saved); if(parsed && parsed.groom) state = Object.assign(clone(DEFAULTS), parsed); }
}catch(e){}

function $(id){ return document.getElementById(id); }
function clean(v){ return String(v||"").replace(/[<>&"]/g,"").trim(); }
function esc(v){ return String(v||"").replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
var MONTHS=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
var MONTHS_T=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
var DAYS_L=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function parseDate(v){ var p=String(v||"").split("-"); return new Date(+p[0], (+p[1]||1)-1, +p[2]||1); }
function fmtDate(v){ var d=parseDate(v); return DAYS[d.getDay()]+", "+d.getDate()+" "+MONTHS_T[d.getMonth()]+" "+d.getFullYear(); }
function fmtTime(v){ var p=String(v||"20:00").split(":"); var h=+p[0], m=p[1]||"00";
  var ap=h>=12?"PM":"AM"; h=h%12||12; return h+":"+m+" "+ap; }
function addDays(v,n){ var d=parseDate(v); d.setDate(d.getDate()+n);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function surname(full){ var w=clean(full).split(/\s+/); return w.length?w[w.length-1]:""; }

/* ---------------- apply state to template ---------------- */
function applyNames(){
  var g=clean(state.groom)||"Aarav", b=clean(state.bride)||"Meera";
  $("heroGroom").textContent=g; $("heroBride").textContent=b;
  $("boardGroom").textContent=g; $("boardBride").textContent=b;
  $("footerNames").textContent=g+" & "+b;
  $("groomCardName").textContent="Chi. "+g+" "+surname(state.groomFather);
  $("brideCardName").textContent="Kum. "+b+" "+surname(state.brideFather);
  $("groomFather").textContent=state.groomFather; $("groomMother").textContent=state.groomMother;
  $("brideFather").textContent=state.brideFather; $("brideMother").textContent=state.brideMother;
  $("inviteLine").textContent=state.inviteLine;
  document.title=g+" & "+b+" — Wedding Invitation";
  /* long names auto-shrink: hero + easel board */
  var total=g.length+b.length, h1=$("heroNames");
  h1.style.fontSize = total>22 ? "clamp(38px,10.5vw,84px)" : total>16 ? "clamp(46px,13vw,104px)" : "";
  var longest=Math.max(g.length,b.length), base=window.innerWidth>=700?25.5:26.5;
  var scale=Math.min(1, 6.5/Math.max(longest,1));
  document.querySelector(".outro__board .names").style.fontSize=(base*Math.max(scale,0.55))+"cqw";
  applyModals();
}
function applyDate(){
  var d=parseDate(state.date);
  var vals=[String(d.getDate()).padStart(2,"0"), MONTHS[d.getMonth()], String(d.getFullYear())];
  document.querySelectorAll(".dial-window").forEach(function(w,i){
    w.setAttribute("data-dial", vals[i]);
    var strip=w.querySelector(".dial-strip");
    if(strip && strip.lastChild) strip.lastChild.textContent=vals[i]; /* already revealed: update in place */
  });
  $("dateNote").textContent=DAYS_L[d.getDay()]+", "+d.getDate()+" "+
    ["January","February","March","April","May","June","July","August","September","October","November","December"][d.getMonth()]+" "+d.getFullYear()+" · "+state.city;
  $("boardDate").textContent=d.getDate()+" "+MONTHS_T[d.getMonth()]+" "+d.getFullYear()+" · "+state.city;
  $("footerDate").textContent="Raj Darbar · "+String(d.getDate()).padStart(2,"0")+" . "+
    String(d.getMonth()+1).padStart(2,"0")+" . "+d.getFullYear();
  applyModals();
}
function applyEvents(){
  var visible=state.events.filter(function(e){ return e.show; });
  var arr=visible.map(function(e){
    return [clean(e.name)||"Ceremony", e.img, clean(e.venue)+", "+clean(state.city),
            fmtDate(e.date), fmtTime(e.time)];
  });
  window.__rdCeremonies.splice.apply(window.__rdCeremonies,[0,window.__rdCeremonies.length].concat(arr));
  window.__rdBuildCeremonies();
  applyModals();
}
var STORIES=[
  "Some stories begin with grand gestures. Ours began with a simple conversation, under a sky full of marigolds.",
  "Friendship grew into something more, and we realised life's best moments were the ones we shared together."
];
function applyPhotos(){
  var frames=[];
  state.photos.forEach(function(p,i){
    frames.push({img:p.img, cap:clean(p.cap)||"#ourstory"});
    if(i===1) frames.push({story:STORIES[0]});
    if(i===3) frames.push({story:STORIES[1]});
  });
  window.__rdFrames.splice.apply(window.__rdFrames,[0,window.__rdFrames.length].concat(frames));
  window.__rdBuildGallery();
}
function applySections(){
  document.querySelectorAll("[data-section]").forEach(function(sec){
    var key=sec.getAttribute("data-section");
    sec.style.display = state.sections[key]===false ? "none" : "";
  });
}
function applyMusic(play){
  var audio=$("music"), btn=$("musicBtn");
  var want=state.music.track;
  var cur=audio.getAttribute("src")||"";
  if(cur.indexOf(want.split("/").pop())<0){
    var wasPlaying=!audio.paused;
    audio.src=want;
    if(wasPlaying && state.music.on) audio.play().catch(function(){});
  }
  if(!state.music.on){ audio.pause(); btn.classList.add("muted"); }
  else{
    btn.classList.remove("muted");
    if(play) audio.play().catch(function(){ btn.classList.add("muted"); });
  }
}
function applyModals(){
  var g=clean(state.groom)||"Aarav", b=clean(state.bride)||"Meera";
  var d=parseDate(state.date), tp=String(state.time||"20:00").split(":");
  function stamp(dt,h){ return dt.getFullYear()+String(dt.getMonth()+1).padStart(2,"0")+
    String(dt.getDate()).padStart(2,"0")+"T"+String(h).padStart(2,"0")+(tp[1]||"00")+"00"; }
  var endH=Math.min(23,(+tp[0])+3);
  var calUrl="https://calendar.google.com/calendar/render?action=TEMPLATE"+
    "&text="+encodeURIComponent(g+" & "+b+" — Vivaah")+
    "&dates="+stamp(d,+tp[0])+"/"+stamp(d,endH)+"&ctz=Asia/Kolkata"+
    "&details="+encodeURIComponent("Wedding ceremony of "+g+" and "+b+".")+
    "&location="+encodeURIComponent(state.venue+", "+state.city);
  var venues=[]; state.events.forEach(function(e){ if(e.show && venues.indexOf(e.venue)<0) venues.push(e.venue); });
  window.__rdModalData={
    ig:'<h3>Follow Along</h3><p>Share your moments with <b>#'+esc(g)+'Weds'+esc(b)+'</b> and follow the celebrations.</p>'+
       '<a class="modal__btn" href="https://www.instagram.com/" target="_blank" rel="noopener">Open Instagram</a>',
    loc:'<h3>Ceremony Venues</h3><p>'+venues.map(function(v){return esc(v)+", "+esc(state.city);}).join("<br>")+'</p>'+
       '<a class="modal__btn" href="https://www.google.com/maps/search/?api=1&query='+
       encodeURIComponent(state.venue+", "+state.city)+'" target="_blank" rel="noopener">Open in Maps</a>',
    cal:'<h3>Save The Date</h3><p>Vivaah · '+fmtDate(state.date)+'<br>'+fmtTime(state.time)+' onwards, '+
       esc(state.venue)+", "+esc(state.city)+'</p>'+
       '<a class="modal__btn" href="'+calUrl+'" target="_blank" rel="noopener">Add to Google Calendar</a>'
  };
}
function applyAll(){ applyNames(); applyDate(); applyEvents(); applyPhotos(); applySections(); applyMusic(false); }

/* ---------------- editor UI ---------------- */
var toastEl=document.createElement("div"); toastEl.className="ed-toast"; document.body.appendChild(toastEl);
var toastTimer=null;
function toast(msg){ toastEl.textContent=msg; toastEl.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(function(){ toastEl.classList.remove("show"); },2600); }

var wm=document.createElement("div"); wm.id="demoWatermark"; wm.setAttribute("aria-hidden","true");
document.body.appendChild(wm);
var tryBtn=document.createElement("button");
tryBtn.id="tryEditBtn"; tryBtn.type="button"; tryBtn.textContent="✎ Try Editing";
document.body.appendChild(tryBtn);
if(params.get("guest")==="1") tryBtn.style.display="none";

var panel=document.createElement("div"); panel.id="editorPanel";
panel.innerHTML=
 '<div class="ed-head"><h2>✎ Live Editor</h2><p>Jo badloge, wahi turant dikhega — try karke dekho!</p>'+
 '<p class="ed-demo-note">Demo — watermark will be removed after order</p>'+
 '<div class="ed-actions">'+
 '<button type="button" id="edPreview">👁 Preview</button>'+
 '<button type="button" id="edSave">💾 Save Draft</button>'+
 '<button type="button" id="edReset">↺ Reset</button>'+
 '<button type="button" id="edOrder" class="primary" style="flex-basis:100%">Order This Design — WhatsApp</button>'+
 '</div></div>'+
 '<div class="ed-tabs" id="edTabs"></div>'+
 '<div class="ed-body" id="edBody"></div>';
document.body.appendChild(panel);

var TABS=[["names","Names"],["date","Date & Venue"],["events","Events"],["photos","Photos"],["sections","Sections"],["music","Music"]];
var tabsEl=panel.querySelector("#edTabs"), bodyEl=panel.querySelector("#edBody");
var panes={};
TABS.forEach(function(t,i){
  var b=document.createElement("button"); b.type="button"; b.textContent=t[1];
  if(i===0) b.className="sel";
  b.addEventListener("click",function(){
    tabsEl.querySelectorAll("button").forEach(function(x){x.classList.remove("sel");});
    b.classList.add("sel");
    Object.keys(panes).forEach(function(k){ panes[k].classList.toggle("sel",k===t[0]); });
    bodyEl.scrollTop=0;
  });
  tabsEl.appendChild(b);
  var pane=document.createElement("div"); pane.className="ed-pane"+(i===0?" sel":"");
  panes[t[0]]=pane; bodyEl.appendChild(pane);
});

function field(pane,label,value,oninput,attrs){
  var lab=document.createElement("label"); lab.textContent=label; pane.appendChild(lab);
  var inp=document.createElement("input"); inp.type="text"; inp.value=value||"";
  inp.maxLength=60; if(attrs) Object.keys(attrs).forEach(function(k){ inp.setAttribute(k,attrs[k]); });
  inp.addEventListener("input",function(){ oninput(inp.value); });
  pane.appendChild(inp); return inp;
}
var inputs={};
function buildNamesPane(){
  var p=panes.names; p.innerHTML="";
  var row=document.createElement("div"); row.className="ed-row"; p.appendChild(row);
  var c1=document.createElement("div"), c2=document.createElement("div");
  row.appendChild(c1); row.appendChild(c2);
  inputs.groom=field(c1,"Dulha (Groom)",state.groom,function(v){ state.groom=clean(v).slice(0,24); applyNames(); },{maxlength:"24"});
  inputs.bride=field(c2,"Dulhan (Bride)",state.bride,function(v){ state.bride=clean(v).slice(0,24); applyNames(); },{maxlength:"24"});
  var note=document.createElement("p"); note.className="ed-note";
  note.textContent="Tip: preview mein naam par tap karke seedha wahi bhi badal sakte ho.";
  p.appendChild(note);
  field(p,"Invitation Line",state.inviteLine,function(v){ state.inviteLine=v.slice(0,140); applyNames(); },{maxlength:"140"});
  field(p,"Dulhe Ke Papa",state.groomFather,function(v){ state.groomFather=v; applyNames(); });
  field(p,"Dulhe Ki Mummy",state.groomMother,function(v){ state.groomMother=v; applyNames(); });
  field(p,"Dulhan Ke Papa",state.brideFather,function(v){ state.brideFather=v; applyNames(); });
  field(p,"Dulhan Ki Mummy",state.brideMother,function(v){ state.brideMother=v; applyNames(); });
}
function buildDatePane(){
  var p=panes.date; p.innerHTML="";
  var row=document.createElement("div"); row.className="ed-row"; p.appendChild(row);
  var c1=document.createElement("div"), c2=document.createElement("div");
  row.appendChild(c1); row.appendChild(c2);
  var lab=document.createElement("label"); lab.textContent="Shaadi Ki Date"; c1.appendChild(lab);
  var dInp=document.createElement("input"); dInp.type="date"; dInp.value=state.date; c1.appendChild(dInp);
  dInp.addEventListener("change",function(){
    if(!dInp.value){ dInp.value=state.date; toast("Date khaali nahi ho sakti"); return; }
    var delta=Math.round((parseDate(dInp.value)-parseDate(state.date))/86400000);
    state.date=dInp.value;
    if(delta!==0) state.events.forEach(function(e){ e.date=addDays(e.date,delta); });
    applyDate(); applyEvents(); buildEventsPane();
    toast("Date badal gayi — saare events bhi saath shift ho gaye");
  });
  var lab2=document.createElement("label"); lab2.textContent="Vivaah Time"; c2.appendChild(lab2);
  var tInp=document.createElement("input"); tInp.type="time"; tInp.value=state.time; c2.appendChild(tInp);
  tInp.addEventListener("change",function(){
    if(!tInp.value) return; state.time=tInp.value;
    state.events.forEach(function(e){ if(e.date===state.date) e.time=state.time; });
    applyDate(); applyEvents(); buildEventsPane();
  });
  field(p,"Main Venue",state.venue,function(v){
    var old=state.venue; state.venue=v;
    state.events.forEach(function(e){ if(e.venue===old) e.venue=v; });
    applyDate(); applyEvents();
  });
  field(p,"City (Sheher)",state.city,function(v){ state.city=v; applyDate(); applyEvents(); });
  var note=document.createElement("p"); note.className="ed-note";
  note.textContent="Date badalne se date-reveal, ceremonies, board aur calendar — sab ek saath update hote hain.";
  p.appendChild(note);
}
var CEREMONY_IMGS=[["ceremony-ring","Ring"],["ceremony-mehendi","Mehendi"],["ceremony-haldi","Haldi"],
  ["ceremony-sangeet","Sangeet"],["ceremony-vivaah","Vivaah"],["ceremony-reception","Reception"]];
function buildEventsPane(){
  var p=panes.events; p.innerHTML="";
  state.events.forEach(function(ev,idx){
    var item=document.createElement("div"); item.className="ed-item";
    var head=document.createElement("div"); head.className="ed-item-head";
    head.innerHTML="<b>"+esc(ev.name||"Ceremony")+"</b>";
    var tog=document.createElement("button"); tog.type="button"; tog.className="ed-mini";
    tog.textContent=ev.show?"Hide":"Show";
    tog.addEventListener("click",function(){
      if(ev.show && state.events.filter(function(e){return e.show;}).length<=1){ toast("Kam se kam ek event dikhna chahiye"); return; }
      ev.show=!ev.show; applyEvents(); buildEventsPane();
    });
    var del=document.createElement("button"); del.type="button"; del.className="ed-mini danger"; del.textContent="Remove";
    del.addEventListener("click",function(){
      if(state.events.length<=1){ toast("Kam se kam ek event rakho"); return; }
      state.events.splice(idx,1); applyEvents(); buildEventsPane(); toast("Event hata diya");
    });
    head.appendChild(tog); head.appendChild(del); item.appendChild(head);
    field(item,"Event Name",ev.name,function(v){ ev.name=v; head.querySelector("b").textContent=v||"Ceremony"; applyEvents(); });
    var row=document.createElement("div"); row.className="ed-row"; item.appendChild(row);
    var c1=document.createElement("div"),c2=document.createElement("div"); row.appendChild(c1); row.appendChild(c2);
    var l1=document.createElement("label"); l1.textContent="Date"; c1.appendChild(l1);
    var di=document.createElement("input"); di.type="date"; di.value=ev.date; c1.appendChild(di);
    di.addEventListener("change",function(){ if(di.value){ ev.date=di.value; applyEvents(); } });
    var l2=document.createElement("label"); l2.textContent="Time"; c2.appendChild(l2);
    var ti=document.createElement("input"); ti.type="time"; ti.value=ev.time; c2.appendChild(ti);
    ti.addEventListener("change",function(){ if(ti.value){ ev.time=ti.value; applyEvents(); } });
    field(item,"Venue",ev.venue,function(v){ ev.venue=v; applyEvents(); });
    var l3=document.createElement("label"); l3.textContent="Photo / Illustration"; item.appendChild(l3);
    var sel=document.createElement("select");
    CEREMONY_IMGS.forEach(function(ci){
      var o=document.createElement("option"); o.value=ci[0]; o.textContent=ci[1];
      if(ci[0]===ev.img) o.selected=true; sel.appendChild(o);
    });
    sel.addEventListener("change",function(){ ev.img=sel.value; applyEvents(); });
    item.appendChild(sel);
    p.appendChild(item);
  });
  var add=document.createElement("button"); add.type="button"; add.className="ed-add";
  add.textContent="+ Add Ceremony (Naya Event Jodo)";
  add.addEventListener("click",function(){
    if(state.events.length>=8){ toast("Maximum 8 events hi rakhe ja sakte hain"); return; }
    state.events.push({name:"New Ceremony", img:"ceremony-vivaah", date:state.date,
      time:"19:00", venue:state.venue, show:true});
    applyEvents(); buildEventsPane(); toast("Naya event jud gaya — naam badal lo");
    bodyEl.scrollTop=bodyEl.scrollHeight;
  });
  p.appendChild(add);
}
function downscale(file,cb){
  var url=URL.createObjectURL(file), img=new Image();
  img.onload=function(){
    var max=900, scale=Math.min(1,max/Math.max(img.width,img.height));
    var cv=document.createElement("canvas");
    cv.width=Math.round(img.width*scale); cv.height=Math.round(img.height*scale);
    cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
    URL.revokeObjectURL(url);
    cb(cv.toDataURL("image/jpeg",0.82));
  };
  img.onerror=function(){ toast("Photo load nahi hui, dusri try karo"); };
  img.src=url;
}
function pickPhoto(cb){
  var inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
  inp.addEventListener("change",function(){ if(inp.files[0]) downscale(inp.files[0],cb); });
  inp.click();
}
function buildPhotosPane(){
  var p=panes.photos; p.innerHTML="";
  var note=document.createElement("p"); note.className="ed-note";
  note.textContent="Apni photo lagao — frame mein turant dikhegi. Gallery kabhi khatm nahi hoti, frames repeat hote rehte hain.";
  p.appendChild(note);
  state.photos.forEach(function(ph,idx){
    var item=document.createElement("div"); item.className="ed-item";
    var row=document.createElement("div"); row.className="ed-photo";
    var im=document.createElement("img"); im.src=ph.img; im.alt="";
    var mid=document.createElement("div"); mid.style.flex="1"; mid.style.minWidth="0";
    var capInp=document.createElement("input"); capInp.type="text"; capInp.value=ph.cap; capInp.maxLength=30;
    capInp.addEventListener("input",function(){ ph.cap=capInp.value; applyPhotos(); });
    mid.appendChild(capInp);
    var btns=document.createElement("div"); btns.style.display="flex"; btns.style.gap="6px"; btns.style.marginTop="8px";
    var rep=document.createElement("button"); rep.type="button"; rep.className="ed-mini"; rep.textContent="Photo Badlo";
    rep.addEventListener("click",function(){ pickPhoto(function(data){ ph.img=data; applyPhotos(); buildPhotosPane(); toast("Photo lag gayi"); }); });
    var del=document.createElement("button"); del.type="button"; del.className="ed-mini danger"; del.textContent="Remove";
    del.addEventListener("click",function(){
      if(state.photos.length<=3){ toast("Kam se kam 3 photos rakho"); return; }
      state.photos.splice(idx,1); applyPhotos(); buildPhotosPane(); toast("Photo hata di");
    });
    btns.appendChild(rep); btns.appendChild(del); mid.appendChild(btns);
    row.appendChild(im); row.appendChild(mid); item.appendChild(row);
    p.appendChild(item);
  });
  var add=document.createElement("button"); add.type="button"; add.className="ed-add";
  add.textContent="+ Add Photo (Nayi Photo Jodo)";
  add.addEventListener("click",function(){
    if(state.photos.length>=10){ toast("Maximum 10 photos hi rakhi ja sakti hain"); return; }
    pickPhoto(function(data){
      state.photos.push({img:data, cap:"#newmemory"});
      applyPhotos(); buildPhotosPane(); toast("Nayi photo jud gayi");
    });
  });
  p.appendChild(add);
}
var SECTION_LABELS=[["family","Family (Parivaar)"],["date","Date Reveal"],["gallery","Gallery (Our Story)"],
  ["ceremonies","Ceremonies (Events)"],["compliments","Compliments & Note"],["rsvp","RSVP Form"]];
function buildSectionsPane(){
  var p=panes.sections; p.innerHTML="";
  var note=document.createElement("p"); note.className="ed-note";
  note.textContent="Jo section nahi chahiye, use band kar do — guest ko woh dikhega hi nahi.";
  p.appendChild(note);
  SECTION_LABELS.forEach(function(sl){
    var row=document.createElement("label"); row.className="ed-toggle";
    var span=document.createElement("span"); span.textContent=sl[1];
    var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=state.sections[sl[0]]!==false;
    cb.addEventListener("change",function(){
      state.sections[sl[0]]=cb.checked; applySections();
      toast(sl[1]+(cb.checked?" dikhne laga":" chhup gaya"));
    });
    row.appendChild(span); row.appendChild(cb); p.appendChild(row);
  });
}
var TRACKS=[["assets/music.mp3","Royal Shehnai (Original)"],
            ["assets/music-veena.mp3","Veena Tanpura (Soft)"],
            ["assets/music-piano.mp3","Piano Strings (Light)"]];
function buildMusicPane(){
  var p=panes.music; p.innerHTML="";
  var row=document.createElement("label"); row.className="ed-toggle";
  row.innerHTML="<span>Music On / Off</span>";
  var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=!!state.music.on;
  cb.addEventListener("change",function(){ state.music.on=cb.checked; applyMusic(cb.checked); });
  row.appendChild(cb); p.appendChild(row);
  var lab=document.createElement("label"); lab.textContent="Gaana Chuno (Track)"; p.appendChild(lab);
  var sel=document.createElement("select");
  TRACKS.forEach(function(t){
    var o=document.createElement("option"); o.value=t[0]; o.textContent=t[1];
    if(t[0]===state.music.track) o.selected=true; sel.appendChild(o);
  });
  sel.addEventListener("change",function(){
    state.music.track=sel.value; state.music.on=true; cb.checked=true;
    applyMusic(true); toast("Gaana badal gaya");
  });
  p.appendChild(sel);
  var note=document.createElement("p"); note.className="ed-note";
  note.textContent="Asli website mein customer apna gaana bhi upload kar sakega.";
  p.appendChild(note);
}
function buildPanel(){
  buildNamesPane(); buildDatePane(); buildEventsPane();
  buildPhotosPane(); buildSectionsPane(); buildMusicPane();
}

/* ---------------- mode switching ---------------- */
function setInline(on){
  ["heroGroom","heroBride"].forEach(function(id){
    var el=$(id);
    if(on){ el.setAttribute("contenteditable","true"); el.setAttribute("spellcheck","false"); }
    else el.removeAttribute("contenteditable");
  });
}
$("heroGroom").addEventListener("input",function(){
  state.groom=clean(this.textContent).slice(0,24);
  if(inputs.groom) inputs.groom.value=state.groom;
  var keep=this; applyNames();
  /* restore caret roughly at end */
  var r=document.createRange(); r.selectNodeContents(keep); r.collapse(false);
  var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
});
$("heroBride").addEventListener("input",function(){
  state.bride=clean(this.textContent).slice(0,24);
  if(inputs.bride) inputs.bride.value=state.bride;
  var keep=this; applyNames();
  var r=document.createRange(); r.selectNodeContents(keep); r.collapse(false);
  var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
});
function enterEdit(){
  document.body.classList.add("demo");
  document.body.classList.add("editing");
  var gate=$("gate");
  if(gate && !gate.classList.contains("gone")){
    gate.classList.add("gone");
    document.body.classList.remove("locked");
    document.body.classList.add("opened");
    $("musicBtn").classList.add("show");
  }
  setInline(true);
  try{ history.replaceState(null,"","?edit=1"); }catch(e){}
}
function exitEdit(){
  document.body.classList.remove("editing");
  setInline(false);
  try{ history.replaceState(null,"",location.pathname); }catch(e){}
  toast("Guest ko aisa dikhega — wapas badalne ke liye Try Editing dabao");
  window.scrollTo({top:0,behavior:"smooth"});
}
tryBtn.addEventListener("click",enterEdit);
panel.querySelector("#edPreview").addEventListener("click",exitEdit);
panel.querySelector("#edSave").addEventListener("click",function(){
  try{
    localStorage.setItem(LS_KEY,JSON.stringify(state));
    toast("Draft save ho gaya — page band karke kholo, sab waisa hi milega");
  }catch(e){ toast("Draft save nahi hua — photos zyada badi hain"); }
});
panel.querySelector("#edReset").addEventListener("click",function(){
  try{ localStorage.removeItem(LS_KEY); }catch(e){}
  state=clone(DEFAULTS); buildPanel(); applyAll();
  toast("Sample design wapas aa gaya");
});
panel.querySelector("#edOrder").addEventListener("click",function(){
  var g=clean(state.groom)||"Aarav", b=clean(state.bride)||"Meera";
  var text="Namaste! Mujhe Raj Darbar design order karna hai. Naam: "+g+" & "+b+
    ", Date: "+fmtDate(state.date)+", Venue: "+state.venue+", "+state.city;
  window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");
  toast("Prototype hai — asli website mein yahan aapka WhatsApp number lagega");
});

/* ---------------- init ---------------- */
buildPanel();
applyAll();
if(params.get("demo")==="1") document.body.classList.add("demo");
if(params.get("edit")==="1" || window.__RD_EDIT_DEFAULT) enterEdit();
window.__editor={get state(){return state;}, enterEdit:enterEdit, exitEdit:exitEdit};
})();
