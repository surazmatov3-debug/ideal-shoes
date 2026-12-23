const products = [
 {id:1,name:"Urban Runner",category:"Krossovka",price:389000,emoji:"👟",color:"Kulrang",sizes:[40,41,42,43,44]},
 {id:2,name:"Street Classic",category:"Klassik",price:429000,emoji:"👞",color:"Qora",sizes:[39,40,41,42,43,44]},
 {id:3,name:"Sport Flex",category:"Sport",price:349000,emoji:"🥾",color:"Oq-qora",sizes:[40,41,42,43,44,45]},
 {id:4,name:"Daily Comfort",category:"Krossovka",price:299000,emoji:"👟",color:"Oq",sizes:[39,40,41,42,43]},
 {id:5,name:"Business Line",category:"Klassik",price:499000,emoji:"👞",color:"Jigarrang",sizes:[40,41,42,43,44]},
 {id:6,name:"Active Pro",category:"Sport",price:379000,emoji:"🏃",color:"Qora",sizes:[40,41,42,43,44,45]},
 {id:7,name:"City Walk",category:"Krossovka",price:319000,emoji:"👟",color:"Ko‘k",sizes:[39,40,41,42,43,44]},
 {id:8,name:"Elegant Step",category:"Klassik",price:459000,emoji:"👞",color:"Qora",sizes:[40,41,42,43,44]}
];
const money = n => new Intl.NumberFormat("uz-UZ").format(n) + " so‘m";
let category="Barchasi", selectedProduct=null, selectedSize=null, cart=[];
const $=id=>document.getElementById(id);
const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();}
function renderProducts(){
 const q=$("search").value.toLowerCase().trim();
 const filtered=products.filter(p=>(category==="Barchasi"||p.category===category)&&(p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)));
 $("product-total").textContent=filtered.length+" ta";
 $("products").innerHTML=filtered.map(p=>`<article class="product-card" data-id="${p.id}"><div class="product-art">${p.emoji}</div><div class="product-info"><h3>${p.name}</h3><p>${p.category} · ${p.color}</p><span class="price">${money(p.price)}</span><button class="add-small" data-add="${p.id}" aria-label="Savatga qo‘shish">+</button></div></article>`).join("")||'<p class="muted">Mahsulot topilmadi.</p>';
}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function openProduct(id){selectedProduct=products.find(p=>p.id===id);selectedSize=null;$("modal-name").textContent=selectedProduct.name;$("modal-price").textContent=money(selectedProduct.price);$("modal-visual").textContent=selectedProduct.emoji;$("sizes").innerHTML=selectedProduct.sizes.map(s=>`<button class="size-btn" data-size="${s}">${s}</button>`).join("");$("product-modal").hidden=false}
function addItem(p,size){const found=cart.find(x=>x.id===p.id&&x.size===size);if(found)found.qty++;else cart.push({id:p.id,size,qty:1});renderCart();toast("Mahsulot savatga qo‘shildi")}
function renderCart(){
 const count=cart.reduce((a,x)=>a+x.qty,0),total=cart.reduce((a,x)=>a+products.find(p=>p.id===x.id).price*x.qty,0);
 $("cart-count").textContent=count;$("cart-total").textContent=money(total);
 $("cart-items").innerHTML=cart.length?cart.map(x=>{const p=products.find(y=>y.id===x.id);return `<div class="cart-row"><div class="cart-thumb">${p.emoji}</div><div><strong>${p.name}</strong><small>O‘lcham: ${x.size} · ${money(p.price)}</small></div><div class="qty"><button data-change="-1" data-id="${x.id}" data-size="${x.size}">−</button><b>${x.qty}</b><button data-change="1" data-id="${x.id}" data-size="${x.size}">+</button></div></div>`}).join(""):'<p class="muted">Savatingiz hozircha bo‘sh.</p>';
}
document.addEventListener("click",e=>{
 const cat=e.target.closest("[data-category]");if(cat){category=cat.dataset.category;document.querySelectorAll(".category").forEach(b=>b.classList.toggle("active",b===cat));renderProducts()}
 const card=e.target.closest(".product-card");if(card&&!e.target.closest("[data-add]"))openProduct(Number(card.dataset.id));
 const add=e.target.closest("[data-add]");if(add){e.stopPropagation();openProduct(Number(add.dataset.add))}
 const size=e.target.closest("[data-size]");if(size){selectedSize=Number(size.dataset.size);document.querySelectorAll(".size-btn").forEach(b=>b.classList.toggle("selected",b===size))}
 const change=e.target.closest("[data-change]");if(change){const item=cart.find(x=>x.id===Number(change.dataset.id)&&x.size===Number(change.dataset.size));item.qty+=Number(change.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x!==item);renderCart()}
});
$("search").addEventListener("input",renderProducts);
$("open-cart").onclick=()=>$("cart-backdrop").hidden=false;
$("close-cart").onclick=()=>$("cart-backdrop").hidden=true;
$("close-product").onclick=()=>$("product-modal").hidden=true;
$("close-order").onclick=()=>$("order-modal").hidden=true;
$("add-to-cart").onclick=()=>{if(!selectedSize){toast("Iltimos, o‘lcham tanlang");return}addItem(selectedProduct,selectedSize);$("product-modal").hidden=true};
$("checkout-btn").onclick=()=>{if(!cart.length){toast("Avval savatga mahsulot qo‘shing");return}$("cart-backdrop").hidden=true;$("order-modal").hidden=false};
$("order-form").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const summary=cart.map(x=>{const p=products.find(y=>y.id===x.id);return `${p.name}, ${x.size}-razmer x ${x.qty}`}).join("; ");const total=cart.reduce((a,x)=>a+products.find(p=>p.id===x.id).price*x.qty,0);const message=`IDEAL SHOES buyurtma namunasi\nIsm: ${data.name}\nTelefon: ${data.phone}\nManzil: ${data.address}\nTo‘lov: ${data.payment}\nMahsulotlar: ${summary}\nJami: ${money(total)}`;
 if(tg?.initData){tg.showAlert("Namuna buyurtma tayyor. Serverga ulash keyingi bosqichda qilinadi.");}else{alert(message)}
 $("order-modal").hidden=true;e.target.reset();cart=[];renderCart();
});
renderProducts();renderCart();
