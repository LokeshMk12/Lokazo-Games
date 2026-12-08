const genres=["All","Story","Action","RPG","Open world"];
let genre="All";
const $=id=>document.getElementById(id);
let custom=[],isAdmin=false,links={},imgs={},imgTarget=null,DB=null,role="visitor",edits={},ed=null,canAdmin=false,pwDoc=null,tries=0,lockUntil=0;
const norm=s=>String(s==null?"":s).toLowerCase().replace(/[‘’]/g,"'");
const rt=x=>x.s>10?Math.round(x.s)/10:Number(x.s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const W="https://en.wikipedia.org/wiki/";
const wk={"Baldur’s Gate 3":"Baldur%27s_Gate_3","Marvel’s Spider-Man 2":"Marvel%27s_Spider-Man_2","Resident Evil 4 Remake":"Resident_Evil_4_(2023_video_game)","Starfield":"Starfield_(video_game)"};
const link=x=>x.id?(/^https:\/\//.test(x.u||"")?x.u:"https://www.google.com/search?q="+encodeURIComponent(x.n+" game")):W+(wk[x.n]||encodeURIComponent(x.n.replace(/ /g,"_")));
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const okUrl=u=>/^https:\/\//.test(u||"");
const hasLink=x=>x.id?okUrl(x.u):okUrl(links[x._k]);
const lk=x=>(!x.id&&okUrl(links[x._k]))?links[x._k]:link(x._n?{n:x._n}:x);
const imgOf=x=>{const i=x.id?x.img:imgs[x._k];return /^[0-9a-f]{32}$/.test(i||"")?"/_blob/"+i:""};
async function shrink(f){
  try{
    const bmp=await createImageBitmap(f),r=Math.min(1,900/bmp.width),c=document.createElement("canvas");
    c.width=Math.round(bmp.width*r);c.height=Math.round(bmp.height*r);
    c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    return await new Promise(res=>c.toBlob(b=>res(b||f),"image/jpeg",0.82));
  }catch(e){return f}
}
$("imgin").addEventListener("change",async()=>{
  const f=$("imgin").files[0],t=imgTarget;if(!f||!t)return;
  const b=t.b;b.textContent="Uploading...";
  try{
    if(!/^image\//.test(f.type))throw 0;
    const as=await claude.use("assets");if(!as)throw 0;
    const up=await as.upload(await shrink(f));
    if(t.done)t.done(up.id);
    if(t.c==="1")await DB.collection("games").doc(t.k).update({img:up.id});
    else await DB.collection("images").doc(t.k).set({id:up.id});
  }catch(e){b.textContent="Upload failed"}
});
async function saveLink(w){
  const i=w.querySelector("input"),u=i.value.trim();
  if(u&&!okUrl(u)){i.value="";i.placeholder="Must start with https://";return}
  try{
    const k=w.dataset.k;
    if(w.dataset.c==="1")await DB.collection("games").doc(k).update({u});
    else if(u)await DB.collection("links").doc(k).set({u});
    else await DB.collection("links").doc(k).delete();
  }catch(e){i.placeholder="Could not save"}
}
function showRole(){
  const t=isAdmin?"Admin":"Visitor";
  $("role").innerHTML=`Viewing as <b>${t}</b>`;
  
  $("loginbtn").textContent=$("login").hidden?"Log in":"Back to games";
  $("outbtn").hidden=!isAdmin;
  pwUI();
}
function go(l){$("login").hidden=!l;$("main").hidden=l;showRole()}
$("loginbtn").addEventListener("click",()=>go($("login").hidden));
$("sharebtn").addEventListener("click",async()=>{
  const u="https://claude.ai/artifact/2qAGX1HThg7aVJ87CdRa6K",m=$("smsg");
  try{
    if(navigator.share){await navigator.share({title:"Lokazo Games",url:u})}
    else{await navigator.clipboard.writeText(u);m.textContent="Link copied"}
  }catch(e){if(e&&e.name==="AbortError")return;m.textContent=u}
  setTimeout(()=>{m.textContent=""},6000);
});
games.forEach(g=>{g._k=slug(g.n);g._n=g.n});
const hid=g=>!!(edits[g._k]&&edits[g._k].hide);
const all=()=>[...games.filter(g=>!hid(g)).map(g=>({...g,...(edits[g._k]||{})})),...custom];
function restoreUI(){const n=games.filter(hid).length;$("restore").hidden=!(isAdmin&&n);$("restore").textContent="Restore removed starter games ("+n+")"}
const eimg=u=>{$("e-prev").style.backgroundImage=u?`url(${u})`:"none"};
function closeEditor(){$("editor").hidden=true;ed=null;const b=$("e-del");b.dataset.sure="";b.textContent="Remove game"}
function openEditor(k){
  const x=all().find(y=>(y.id||y._k)===k);if(!x)return;
  ed={k,c:x.id?"1":"0"};
  $("e-n").value=x.n;$("e-y").value=x.y;$("e-s").value=rt(x);
  $("e-u").value=x.id?(x.u||""):(links[x._k]||"");$("e-d").value=x.d||"";
  document.querySelectorAll("#e-g input").forEach(i=>{i.checked=(x.g||[]).includes(i.value)});
  eimg(imgOf(x));$("e-img").textContent=imgOf(x)?"Change image":"Add image";
  $("e-reset").hidden=!!x.id||!edits[x._k];
  $("e-msg").textContent="";$("editor").hidden=false;$("e-n").focus();
}
$("e-cancel").addEventListener("click",closeEditor);
$("editor").addEventListener("click",e=>{if(e.target.id==="editor")closeEditor()});
$("e-img").addEventListener("click",()=>{
  if(!ed)return;
  imgTarget={k:ed.k,c:ed.c,b:$("e-img"),done:id=>{eimg("/_blob/"+id);$("e-img").textContent="Change image"}};
  $("imgin").value="";$("imgin").click();
});
$("e-reset").addEventListener("click",async()=>{
  if(!ed)return;
  try{await DB.collection("edits").doc(ed.k).delete();closeEditor()}catch(e){$("e-msg").textContent="Could not reset."}
});
$("e-del").addEventListener("click",async()=>{
  if(!ed)return;const b=$("e-del");
  if(!b.dataset.sure){b.dataset.sure="1";b.textContent="Click again to remove";return}
  try{
    if(ed.c==="1")await DB.collection("games").doc(ed.k).delete();
    else await DB.collection("edits").doc(ed.k).set({...(edits[ed.k]||{}),hide:true});
    closeEditor();
  }catch(e){$("e-msg").textContent="Could not remove.";b.dataset.sure="";b.textContent="Remove game"}
});
$("restore").addEventListener("click",async()=>{
  try{
    for(const g of games.filter(hid)){
      const {hide,...rest}=edits[g._k]||{};
      if(Object.keys(rest).length)await DB.collection("edits").doc(g._k).set(rest);
      else await DB.collection("edits").doc(g._k).delete();
    }
  }catch(e){}
});
$("e-save").addEventListener("click",async()=>{
  if(!ed)return;
  const m=$("e-msg"),n=$("e-n").value.trim(),y=parseInt($("e-y").value,10),s=parseFloat($("e-s").value),u=$("e-u").value.trim(),d=$("e-d").value.trim();
  const g=[...document.querySelectorAll("#e-g input:checked")].map(i=>i.value);
  if(!n||!y||isNaN(s)||s<1||s>10){m.textContent="Enter a name, a year and a rating from 1 to 10.";return}
  if(u&&!okUrl(u)){m.textContent="The link must start with https://";return}
  try{
    if(ed.c==="1"){await DB.collection("games").doc(ed.k).update({n,y,s,g,d,u})}
    else{
      await DB.collection("edits").doc(ed.k).set({n,y,s,g,d});
      if(u)await DB.collection("links").doc(ed.k).set({u});
      else if(links[ed.k])await DB.collection("links").doc(ed.k).delete();
    }
    closeEditor();
  }catch(e){m.textContent="Could not save. Check that you are signed in as the owner."}
});
let lastOpen=0,lastTap=0,lastCard=null;
function openGame(c){
  const u=c&&c.dataset.u,n=Date.now();
  if(!okUrl(u)||n-lastOpen<700)return;
  lastOpen=n;
  const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";
  document.body.appendChild(a);a.click();a.remove();
}
$("grid").addEventListener("dblclick",e=>{if(e.target.closest("button,input,a"))return;openGame(e.target.closest(".card"))});
$("grid").addEventListener("pointerup",e=>{
  if(e.pointerType!=="touch"||e.target.closest("button,input,a"))return;
  const c=e.target.closest(".card"),n=Date.now();
  if(c&&c===lastCard&&n-lastTap<350){openGame(c);lastTap=0;lastCard=null}else{lastTap=n;lastCard=c}
});
function closeMenu(){$("umenu").hidden=true;$("avbtn").setAttribute("aria-expanded","false")}
$("avbtn").addEventListener("click",()=>{const o=$("umenu").hidden;$("umenu").hidden=!o;$("avbtn").setAttribute("aria-expanded",String(o))});
document.addEventListener("click",e=>{if(!e.target.closest(".um"))closeMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeMenu();closeEditor()}});
$("umenu").addEventListener("click",e=>{const b=e.target.closest(".mi");if(b&&b.id!=="sharebtn")closeMenu()});
$("back").addEventListener("click",()=>go(false));
$("outbtn").addEventListener("click",()=>{isAdmin=false;try{sessionStorage.removeItem("lk")}catch(e){}$("admin").hidden=true;go(false);render()});

const hx=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function hp(p,salt){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveBits"]);return hx(await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:150000,hash:"SHA-256"},k,256))}
function pwUI(){
  $("pw").hidden=isAdmin;
  $("pw2").hidden=!canAdmin||!!pwDoc;
  $("pwgo").textContent=(canAdmin&&!pwDoc)?"Set admin password":"Log in as admin";
  $("pwmsg").textContent=isAdmin?"Admin tools are unlocked.":(canAdmin&&!pwDoc)?"First time: choose an admin password (8 or more characters).":"Enter the admin password.";
}
function unlock(){isAdmin=true;$("admin").hidden=false;try{sessionStorage.setItem("lk","1")}catch(e){}showRole();render()}
$("pwgo").addEventListener("click",async()=>{
  const p=$("pw1").value,m=$("pwmsg");
  if(Date.now()<lockUntil){m.textContent="Too many tries. Wait 30 seconds.";return}
  if(!canAdmin){tries++;if(tries>=5){lockUntil=Date.now()+30000;tries=0}await new Promise(r=>setTimeout(r,800));m.textContent="Access denied. Admin login is only for the site owner.";return}
  try{
    if(pwDoc){
      if(await hp(p,pwDoc.salt)===pwDoc.hash){$("pw1").value="";unlock();go(false)}else{tries++;if(tries>=5){lockUntil=Date.now()+30000;tries=0}m.textContent="Wrong password."}
    }else{
      if(p.length<8){m.textContent="Use at least 8 characters.";return}
      if(p!==$("pw2").value){m.textContent="The two passwords don’t match.";return}
      const salt=hx(crypto.getRandomValues(new Uint8Array(16))),hash=await hp(p,salt);
      await DB.doc("settings/admin").set({salt,hash});pwDoc={salt,hash};$("pw1").value=$("pw2").value="";unlock();go(false);
    }
  }catch(e){m.textContent="Something went wrong. Try again."}
});
showRole();
function showTop(){const a=all(),t=a.sort((p,q)=>rt(q)-rt(p))[0];$("top").innerHTML=`<b>${rt(t).toFixed(1)}</b><div><span>Top rated right now</span><strong>${esc(t.n)}</strong></div>`}
$("chips").innerHTML=genres.map(x=>`<button class="chip" aria-pressed="${x===genre}" data-g="${x}">${x}</button>`).join("");
$("chips").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  genre=b.dataset.g;
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.g===genre));
  render();
});
$("q").addEventListener("input",render);
$("sort").addEventListener("change",render);
function render(){
  const q=$("q").value.trim().toLowerCase(),s=$("sort").value;
  showTop();restoreUI();let list=all().filter(x=>(genre==="All"||(x.g||[]).includes(genre))&&norm(x.n+" "+(x.d||"")).includes(norm(q)));
  list.sort((a,b)=>s==="score"?rt(b)-rt(a):s==="low"?rt(a)-rt(b):s==="year"?b.y-a.y:a.n.localeCompare(b.n));
  $("count").textContent=list.length+(list.length===1?" game":" games")+" · Double-click or double-tap a game to open its page";
  $("grid").innerHTML=list.length?list.map(x=>`
    <article class="card" data-u="${esc(lk(x))}" title="Double-click to open the game page">
      <div class="cover" style="background:${imgOf(x)?`linear-gradient(180deg,rgba(0,0,0,.05) 30%,rgba(0,0,0,.7)),url(${imgOf(x)}) center/cover`:`linear-gradient(145deg,hsl(${x.h} 55% 38%),hsl(${(x.h+50)%360} 50% 14%))`}">
        <div class="score" title="Rating out of 10">${rt(x).toFixed(1)}</div>
        <h3>${esc(x.n)}</h3>
      </div>
      <div class="body">
        <div class="meta"><span>${esc(x.y)}</span></div>
        <p>${esc(x.d)}</p>
        <div class="tags">${(x.g||[]).map(t=>`<span>${esc(t)}</span>`).join("")}</div>${isAdmin?`<div class="lnk-wrap" data-k="${esc(x.id||x._k)}" data-c="${x.id?1:0}"><button class="chip" data-editgame="1">Edit</button></div>`:""}
      </div>
    </article>`).join(""):`<p class="empty">No games match. Try a different genre or search.</p>`;
}
render();
$("grid").addEventListener("click",async e=>{
  const eg=e.target.closest("[data-editgame]");
  if(eg){openEditor(eg.closest(".lnk-wrap").dataset.k);return}
  const im=e.target.closest("[data-img]");
  if(im){const w=im.closest(".lnk-wrap");imgTarget={k:w.dataset.k,c:w.dataset.c,b:im};$("imgin").value="";$("imgin").click();return}
  const ed=e.target.closest("[data-edit]");
  if(ed){const w=ed.parentElement;w.innerHTML=`<div class="lnk"><input type="url" placeholder="https://..." aria-label="Game link"><button class="chip" data-save="1">Save</button></div>`;w.querySelector("input").focus();return}
  const sv=e.target.closest("[data-save]");
  if(sv){await saveLink(sv.closest(".lnk-wrap"));return}
  const b=e.target.closest("[data-del]");if(!b)return;
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Click again to remove";return}
  try{const db=await claude.use("db");await db.collection("games").doc(b.dataset.del).delete()}catch(err){b.textContent="Could not remove"}
});
(async()=>{
  try{
    if(!window.claude)return;
    const db=await claude.use("db"),user=await claude.use("user");
    if(!db)return;DB=db;
    db.collection("links").onSnapshot(s=>{links={};s.docs.forEach(d=>{links[d.id]=d.data().u});render()},()=>{});
    db.collection("images").onSnapshot(s=>{imgs={};s.docs.forEach(d=>{imgs[d.id]=d.data().id});render()},()=>{});
    db.collection("edits").onSnapshot(s=>{edits={};s.docs.forEach(d=>{edits[d.id]=d.data()});render()},()=>{});
    db.collection("games").onSnapshot(s=>{custom=s.docs.map(d=>({id:d.id,...d.data()}));render()},()=>{});
    canAdmin=user?!!(await user.canEdit()):false;
    role=canAdmin?"admin":(user?"member":"visitor");
    if(canAdmin){
      try{const s=await db.doc("settings/admin").get();if(s.exists)pwDoc=s.data()}catch(e){}
      let ok=false;try{ok=sessionStorage.getItem("lk")==="1"}catch(e){}
      if(ok&&pwDoc)unlock();
    }
    showRole();render()
    $("add").addEventListener("click",async()=>{
      const n=$("f-n").value.trim(),y=parseInt($("f-y").value,10),s=parseFloat($("f-s").value),msg=$("msg");
      const g=[...document.querySelectorAll("#f-g input:checked")].map(i=>i.value);
      if(!n||!y||isNaN(s)||s<1||s>10){msg.textContent="Enter a name, a year and a rating from 1 to 10.";return}
      let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;
      const u=$("f-u").value.trim();
      try{
        await db.collection("games").add({n,y,s,g,d:$("f-d").value.trim(),u:/^https:\/\//.test(u)?u:"",h});
        msg.textContent=n+" added.";
        ["f-n","f-y","f-s","f-u","f-d"].forEach(i=>$(i).value="");
        document.querySelectorAll("#f-g input").forEach(i=>i.checked=false);
      }catch(err){msg.textContent="Could not add the game. Check that you are signed in as the owner."}
    });
  }catch(err){}
})();
