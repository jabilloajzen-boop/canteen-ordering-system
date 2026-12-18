const MENU=[
{id:1,n:"Chicken adobo with rice",p:55,c:"Meals",e:"🍗"},
{id:2,n:"Pork sisig with rice",p:60,c:"Meals",e:"🍳"},
{id:3,n:"Tinola with rice",p:50,c:"Meals",e:"🍲",out:true},
{id:4,n:"Fried chicken with rice",p:55,c:"Meals",e:"🍛"},
{id:5,n:"Siomai (4 pcs)",p:25,c:"Snacks",e:"🥟"},
{id:6,n:"Banana cue",p:15,c:"Snacks",e:"🍌"},
{id:7,n:"Turon",p:15,c:"Snacks",e:"🥢"},
{id:8,n:"Egg sandwich",p:25,c:"Snacks",e:"🥪"},
{id:9,n:"French fries",p:30,c:"Snacks",e:"🍟"},
{id:10,n:"Iced tea",p:20,c:"Drinks",e:"🧋"},
{id:11,n:"Buko juice",p:25,c:"Drinks",e:"🥥"},
{id:12,n:"Mango shake",p:35,c:"Drinks",e:"🥭",out:true},
{id:13,n:"Bottled water",p:15,c:"Drinks",e:"💧"}];
const CATS=["All","Favorites","Meals","Snacks","Drinks"];
let cart={},cat="All",query="",orderCount=0,lastRemoved=null,toastTimer;
const $=id=>document.getElementById(id);
const peso=n=>"₱"+n;
const find=id=>MENU.find(m=>m.id===id);

function renderChips(){
  $("chips").innerHTML=CATS.map(c=>`<button type="button" class="chip" data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join("");
}
function renderMenu(){
  const q=query.trim().toLowerCase();
  const list=MENU.filter(m=>(cat==="All"||(cat==="Favorites"?favs.includes(m.id):m.c===cat))&&m.n.toLowerCase().includes(q));
  $("menu").innerHTML=list.map(m=>{const f=favs.includes(m.id);
    return `<li class="item${m.out?" out":""}"><span class="e" aria-hidden="true">${m.e}</span><button type="button" class="heart" data-fav="${m.id}" aria-pressed="${f}" aria-label="${f?"Remove":"Save"} ${m.n} ${f?"from":"to"} favorites">${f?"♥":"♡"}</button><span class="info"><b>${m.n}</b><span class="price">${peso(m.p)}</span>${m.out?`<br><span class="tag">Sold out today</span>`:""}</span>${m.out?`<button type="button" class="btn" disabled>Sold out</button>`:`<button type="button" class="btn" data-add="${m.id}" aria-label="Add ${m.n} to order">Add</button>`}</li>`}).join("");
  $("noresult").textContent=cat==="Favorites"&&!q?"No favorites yet. Tap the heart on any food to save it here.":"No food matches your search. Try another word or choose “All.”";
  $("noresult").classList.toggle("hidden",list.length>0);
}
function total(){return Object.entries(cart).reduce((s,[id,q])=>s+find(+id).p*q,0)}
function count(){return Object.values(cart).reduce((s,q)=>s+q,0)}
function renderCart(){
  const ids=Object.keys(cart);
  $("cartEmpty").classList.toggle("hidden",ids.length>0);
  $("lines").innerHTML=ids.map(id=>{const m=find(+id),q=cart[id];
    return `<li class="line"><span><b>${m.n}</b><br><span class="price">${peso(m.p)} each</span></span><span><b>${peso(m.p*q)}</b></span>
    <span class="qty"><button type="button" data-dec="${id}" aria-label="Remove one ${m.n}">−</button><span aria-label="Quantity">${q}</span><button type="button" data-inc="${id}" aria-label="Add one ${m.n}">+</button></span>
    <span><button type="button" class="chip" data-del="${id}" aria-label="Remove ${m.n} from order">Remove</button></span></li>`}).join("");
  $("total").textContent=peso(total());
  $("place").disabled=ids.length===0;
  $("jump").textContent=`View my order (${count()} item${count()===1?"":"s"})`;
}
function toast(msg,undoable){
  $("toastMsg").textContent=msg;$("undo").classList.toggle("hidden",!undoable);
  $("toast").classList.add("show");clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$("toast").classList.remove("show"),undoable?6000:2500);
}
function add(id){if(find(id).out)return;cart[id]=(cart[id]||0)+1;renderCart();toast("Added "+find(id).n+".",false)}

document.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  const d=t.dataset;
  if(d.cat){cat=d.cat;renderChips();renderMenu();}
  else if(d.fav)toggleFav(+d.fav);
  else if(d.view){const o=loadOrders().find(x=>x.no===d.view);if(o)showDone(o);}
  else if(d.again)orderAgain(d.again);
  else if(d.add)add(+d.add);
  else if(d.inc){cart[d.inc]++;renderCart();}
  else if(d.dec){if(cart[d.dec]>1){cart[d.dec]--;renderCart();}else remove(d.dec);}
  else if(d.del)remove(d.del);
  else if(t.id==="undo"&&lastRemoved){cart[lastRemoved.id]=lastRemoved.q;lastRemoved=null;renderCart();$("toast").classList.remove("show");}
  else if(t.id==="again")reset();
});
function remove(id){
  lastRemoved={id,q:cart[id]};const n=find(+id).n;delete cart[id];renderCart();toast("Removed "+n+".",true);
}
$("q").addEventListener("input",e=>{query=e.target.value;renderMenu();});

function setErr(field,errId,msg){
  $(errId).textContent=msg;field.setAttribute("aria-invalid",msg?"true":"false");
}
$("name").addEventListener("input",()=>setErr($("name"),"nameErr",""));
$("time").addEventListener("change",()=>setErr($("time"),"timeErr",""));
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  $("formErr").textContent="";
  let first=null;
  if(count()===0){$("formErr").textContent="Add at least one food to your order first.";return;}
  if(!$("name").value.trim()){setErr($("name"),"nameErr","Enter your name so we can call you at pickup.");first=first||$("name");}
  else setErr($("name"),"nameErr","");
  if(!$("time").value){setErr($("time"),"timeErr","Choose when you will pick up your order.");first=first||$("time");}
  else setErr($("time"),"timeErr","");
  if(first){first.focus();return;}
  const orders=loadOrders();
  const no="A-"+String(orders.length+1).padStart(3,"0");
  const order={no,name:$("name").value.trim(),time:$("time").value,note:$("note").value.trim(),
    pay:document.querySelector('input[name="pay"]:checked').value,items:Object.entries(cart).map(([id,q])=>({n:find(+id).n,q,p:find(+id).p})),total:total(),created:Date.now()};
  orders.push(order);
  if(!saveOrders(orders)){$("formErr").textContent="Your order could not be sent. Allow this site to store data in your browser, then try again.";return;}
  showDone(order);
});
function reset(){
  currentNo=null;renderHistory();
  cart={};$("form").reset();["name","time"].forEach(i=>$(i).setAttribute("aria-invalid","false"));
  $("done").classList.add("hidden");$("app").classList.remove("hidden");renderCart();window.scrollTo(0,0);
}

/* ---- order storage and status tracking ---- */
const KEY="canteen_orders";
const BADGE=["Sent","Received","Preparing","Ready for pickup","Picked up"];
const HELP=["Waiting for the canteen to receive your order.","The canteen received your order.","Your food is being prepared.","Your order is ready! Please pick it up at the counter.","Order complete. Enjoy your meal!"];
let currentNo=null;
function loadOrders(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
function saveOrders(o){try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}
function showDone(o){
  currentNo=o.no;
  $("orderNo").textContent=o.no;
  $("doneInfo").textContent=`Thank you, ${o.name}. Pickup: ${o.time}.`+(o.pay?` Pay by ${o.pay} at the counter.`:"")+(o.note?` Note: ${o.note}.`:"");
  $("doneLines").innerHTML=o.items.map(i=>`<li class="line"><span>${i.q} × ${i.n}</span><b>${peso(i.p*i.q)}</b></li>`).join("");
  $("doneTotal").textContent=peso(o.total);
  refreshStatus();
  $("app").classList.add("hidden");$("done").classList.remove("hidden");$("done").focus();window.scrollTo(0,0);
}
function refreshStatus(){
  if(!currentNo)return;
  const o=loadOrders().find(x=>x.no===currentNo);if(!o)return;
  const s=statusOf(o);
  $("status").textContent=BADGE[s];$("status").className="badge s"+s;
  $("statusHelp").textContent=HELP[s];
}
/* Demo: the status moves on its own, based on seconds since the order was placed. */
function statusOf(o){const s=(Date.now()-o.created)/1000;return s<3?0:s<10?1:s<20?2:3;}
setInterval(refreshStatus,1000);
$("track").addEventListener("submit",e=>{
  e.preventDefault();
  let v=$("trackNo").value.trim().toUpperCase();
  if(/^\d+$/.test(v))v="A-"+v.padStart(3,"0");
  const o=loadOrders().find(x=>x.no===v);
  if(!o){$("trackErr").textContent="We could not find that order number. Check the number on your confirmation screen.";return;}
  $("trackErr").textContent="";showDone(o);
});

/* ---- favorites, order history, order again ---- */
function loadFavs(){try{return JSON.parse(localStorage.getItem("canteen_favs"))||[]}catch(e){return []}}
let favs=loadFavs();
function toggleFav(id){
  favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];
  try{localStorage.setItem("canteen_favs",JSON.stringify(favs));}catch(e){}
  renderMenu();
  const b=document.querySelector(`[data-fav="${id}"]`);if(b)b.focus();
  toast(favs.includes(id)?"Saved to favorites.":"Removed from favorites.",false);
}
function renderHistory(){
  const list=loadOrders().slice().reverse().slice(0,5);
  $("history").classList.toggle("hidden",!list.length);
  $("histList").innerHTML=list.map(o=>`<li class="hrow"><div><b>${o.no}</b> · ${peso(o.total)}<br><span class="price">${o.items.map(i=>i.q+" × "+i.n).join(", ")}</span></div><div class="hbtns"><button class="btn alt" type="button" data-view="${o.no}">View status</button><button class="btn" type="button" data-again="${o.no}">Order again</button></div></li>`).join("");
}
function orderAgain(no){
  const o=loadOrders().find(x=>x.no===no);if(!o)return;
  let added=0,skipped=0;
  o.items.forEach(i=>{const m=MENU.find(x=>x.n===i.n);
    if(!m||m.out){skipped++;return;}
    cart[m.id]=(cart[m.id]||0)+i.q;added++;});
  renderCart();
  toast(`Added ${added} item${added===1?"":"s"} from ${no}.`+(skipped?` ${skipped} sold out item${skipped===1?" was":"s were"} skipped.`:""),false);
}
renderChips();renderMenu();renderCart();renderHistory();
