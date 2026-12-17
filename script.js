"use strict";
const $ = id => document.getElementById(id);
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const cards = Array.from(document.querySelectorAll(".product-card"));
const products = cards.map((card, index) => ({id:card.dataset.id, category:card.dataset.category, name:card.querySelector("h3").textContent.trim(), price:Number(card.dataset.price), keywords:card.dataset.keywords, image:card.querySelector("img").src, card,index}));
const getProduct = id => products.find(p => p.id === id);
const array = v => Array.isArray(v) ? v : [];
let cart = array(load("evrythingCart", [])).flatMap(item => {
  const p=products.find(p=>p.id===item?.id||p.name===item?.name);
  const q=Math.floor(Number(item?.quantity)); return p && q>0 ? [{id:p.id,name:p.name,price:p.price,quantity:Math.min(q,99)}] : [];
});
let wishlist = [...new Set(array(load("evrythingWishlist", [])).filter(id=>getProduct(id)))];
let orders = array(load("evrythingOrders", [])).filter(o=>o && typeof o.id==="string" && Array.isArray(o.items) && Number.isFinite(o.total));
let signedIn = load("evrythingDemoProfile", false) === true;
let ratings = load("evrythingRatings", {});
if(!ratings || typeof ratings!=="object" || Array.isArray(ratings)) ratings={};
let activeCategory="all", toastTimer;
function node(tag, className, text) { const e=document.createElement(tag); if(className)e.className=className; if(text!==undefined)e.textContent=text; return e; }
function button(text, cls, fn, aria) {const b=node("button",cls,text); b.type="button"; b.addEventListener("click",fn); if(aria)b.setAttribute("aria-label",aria);return b;}
function toast(message) {const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2500);}
function openPanel(id) {document.querySelectorAll("dialog[open]").forEach(d=>{if(d.id!==id)d.close();}); const d=$(id);if(!d.open)d.showModal();}
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
const total=()=>cart.reduce((s,i)=>s+i.price*i.quantity,0);
function itemImage(p){const img=node("img");img.src=p.image;img.alt=p.name;return img;}
function renderCart(){
  $("cartCount").textContent=cart.reduce((s,i)=>s+i.quantity,0);
  $("cartTotal").textContent=money(total());
  $("checkoutTotal").textContent=money(total());
  $("checkoutBtn").disabled=!cart.length;
  $("checkoutBtn").style.opacity=cart.length?"1":".5";
  const list=$("cartItems");list.replaceChildren();
  if(!cart.length){list.append(node("p","empty","Your cart is empty. Explore the collection!")); }
  cart.forEach(item=>{
    const p=getProduct(item.id);if(!p)return;
    const row=node("div","line-item"),body=node("div","line-body"),q=node("div","quantity");
    body.append(node("strong","",p.name),node("small","",money(p.price)+" each"));
    q.append(button("−","",()=>changeQty(p.id,-1),"Decrease "+p.name),node("span","",item.quantity),button("+","",()=>changeQty(p.id,1),"Increase "+p.name));
    body.append(q);const end=node("div");end.append(node("strong","",money(item.price*item.quantity)),button("Remove","remove",()=>{cart=cart.filter(i=>i.id!==p.id);renderCart();}));
    row.append(itemImage(p),body,end);list.append(row);
  });save("evrythingCart",cart);
}
function addToCart(id){const p=getProduct(id);if(!p)return;const i=cart.find(i=>i.id===id);if(i)i.quantity=Math.min(99,i.quantity+1);else cart.push({id:p.id,name:p.name,price:p.price,quantity:1});renderCart();toast(p.name+" added to cart");}
function changeQty(id,n){const i=cart.find(x=>x.id===id);if(!i)return;i.quantity=Math.min(99,i.quantity+n);if(i.quantity<=0)cart=cart.filter(x=>x.id!==id);renderCart();}
function toggleWishlist(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];renderWishlist();}
function renderWishlist(){ $("wishCount").textContent=wishlist.length;save("evrythingWishlist",wishlist);
  products.forEach(p=>{const h=p.card.querySelector(".heart");const chosen=wishlist.includes(p.id);h.textContent=chosen?"♥":"♡";h.setAttribute("aria-pressed",String(chosen));h.setAttribute("aria-label",(chosen?"Remove ":"Save ")+p.name+(chosen?" from wishlist":" to wishlist"));});
  const list=$("wishlistItems");list.replaceChildren();if(!wishlist.length)list.append(node("p","empty","Save a product using its heart button."));
  wishlist.forEach(id=>{const p=getProduct(id);if(!p)return;const row=node("div","line-item"),body=node("div","line-body");body.append(node("strong","",p.name),node("small","",money(p.price)),node("div","quantity"));body.lastChild.append(button("Add to cart","secondary",()=>addToCart(id)),button("Remove","remove",()=>toggleWishlist(id)));row.append(itemImage(p),body);list.append(row);});
}
function renderProducts(scroll=false){const search=$("searchInput").value.toLowerCase().trim();const sorted=products.slice();const sort=$("sortProducts").value;if(sort==="low")sorted.sort((a,b)=>a.price-b.price);if(sort==="high")sorted.sort((a,b)=>b.price-a.price);let count=0;sorted.forEach(p=>{const match=(activeCategory==="all"||activeCategory===p.category)&&[p.name,p.keywords,p.category].join(" ").toLowerCase().includes(search);p.card.hidden=!match;if(match)count++;$("productGrid").append(p.card);});$("resultCount").textContent=count+" product"+(count===1?"":"s");$("noResults").hidden=count!==0;$("emptyText").textContent=search?"No products match your search.":"More products coming soon in this category."; $("collectionTitle").textContent=activeCategory==="all"?"Trending products":activeCategory[0].toUpperCase()+activeCategory.slice(1);document.querySelectorAll("#navCategories [data-filter]").forEach(b=>{const active=b.dataset.filter===activeCategory;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});if(scroll)$("products").scrollIntoView({behavior:"smooth"});}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.filter;$("searchInput").value="";renderProducts(true);}));
$("searchForm").addEventListener("submit",e=>{e.preventDefault();activeCategory="all";renderProducts(true);});$("searchInput").addEventListener("input",()=>{activeCategory="all";renderProducts();});$("sortProducts").addEventListener("change",()=>renderProducts());
function showProduct(id){const p=getProduct(id);if(!p)return;const d=$("productDetail");d.replaceChildren();const img=itemImage(p);img.className="detail-img";d.append(img,node("h3","",p.name),node("p","price",money(p.price)),node("p","muted","Sample "+p.category+" product in the EVRYTHING demo catalog."),node("h3","subheading","Your demo rating"));const rating=node("div","rating");for(let n=1;n<=5;n++){const b=button(n<=Number(ratings[id]||0)?"★":"☆",n<=Number(ratings[id]||0)?"selected":"",()=>{ratings[id]=n;save("evrythingRatings",ratings);showProduct(id);}, "Rate "+n+" out of 5");rating.append(b);}d.append(rating,node("p","muted","Your rating is saved only on this device."));const actions=node("div","detail-actions");actions.append(button("Add to cart","primary",()=>addToCart(id)),button(wishlist.includes(id)?"Remove from wishlist":"Save to wishlist","secondary",()=>{toggleWishlist(id);showProduct(id);}));d.append(actions);openPanel("productPanel");}
products.forEach(p=>{p.card.querySelector(".add-btn").addEventListener("click",()=>addToCart(p.id));p.card.querySelector(".heart").addEventListener("click",()=>toggleWishlist(p.id));p.card.querySelector(".product-photo").addEventListener("click",()=>showProduct(p.id));p.card.querySelector(".product-name").addEventListener("click",()=>showProduct(p.id));});
const tracking=["Placed","Processing (demo)","Shipped (demo)","Delivered (demo)"];
function renderAccount(){const profile=$("profileArea");profile.replaceChildren();const box=node("div","profile");const text=node("div");text.append(node("strong","",signedIn?"Demo Shopper":"Guest shopper"),node("p","muted",signedIn?"Local demo account":"No real login required"));box.append(text,button(signedIn?"Sign out":"Try demo login","primary",()=>{signedIn=!signedIn;save("evrythingDemoProfile",signedIn);renderAccount();}));profile.append(box);
const list=$("orderItems");list.replaceChildren();if(!orders.length)list.append(node("p","empty","No demo orders yet."));
orders.forEach(o=>{const entry=node("div","order"),head=node("div","order-head");let step=Math.min(3,Math.max(0,Number(o.step)||0));head.append(node("strong","",o.id),node("span","status",tracking[step]));entry.append(head,node("p","muted",new Date(o.date).toLocaleString("en-IN")),node("p","",o.items.map(i=>String(i.name)+" × "+Number(i.quantity)).join(", ")),node("p","",money(o.total)+" · "+o.method+" (demo)"));if(step<3)entry.append(button("Simulate next tracking step","secondary",()=>{o.step=step+1;save("evrythingOrders",orders);renderAccount();}));list.append(entry);});}
function showAccount(){renderAccount();openPanel("accountPanel");}
["accountBtn","footerAccount","promoAccount","viewOrders"].forEach(id=>$(id).addEventListener("click",showAccount));
["wishlistBtn","footerWish","accountWish"].forEach(id=>$(id).addEventListener("click",()=>{renderWishlist();openPanel("wishlistPanel");}));
$("accountOrders").addEventListener("click",()=>$("orderItems").scrollIntoView({block:"nearest"}));
$("cartBtn").addEventListener("click",()=>{renderCart();openPanel("cartPanel");});
$("checkoutBtn").addEventListener("click",()=>{if(!cart.length)return;$("checkoutForm").reset();updatePayButton();renderCart();openPanel("checkoutPanel");});
function updatePayButton(){const method=new FormData($("checkoutForm")).get("payment");$("placeBtn").textContent=method==="Cash on delivery"?"Place demo order":"Simulate payment & order";}
$("checkoutForm").addEventListener("change",updatePayButton);
$("checkoutForm").addEventListener("submit",e=>{e.preventDefault();if(!cart.length){$("checkoutPanel").close();return;}const method=new FormData(e.target).get("payment");if(!["UPI","Card","Net banking","Wallet","Cash on delivery"].includes(method))return;const order={id:"EV-"+Date.now().toString(36).toUpperCase(),date:new Date().toISOString(),items:cart.map(i=>({...i})),total:total(),method,step:0};orders.unshift(order);save("evrythingOrders",orders);cart=[];renderCart();$("successText").textContent=order.id+" · "+money(order.total)+" · "+method+" (simulation)";openPanel("successPanel");});
function applyTheme(theme){document.documentElement.dataset.theme=theme;$("themeBtn").textContent=theme==="dark"?"☀":"☾";$("themeBtn").setAttribute("aria-pressed",String(theme==="dark"));save("evrythingTheme",theme);}
$("themeBtn").addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
applyTheme(load("evrythingTheme","light")==="dark"?"dark":"light");renderCart();renderWishlist();renderProducts();
