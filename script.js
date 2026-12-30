/*
 INDIA DIGITAL HUB — Storefront
 Configure supabase-config.js before using live admin/product sync.
*/
const STORE_CONFIG = {
  whatsappNumber: "91XXXXXXXXXX", // Replace with your WhatsApp number
  telegramUrl: "https://t.me/your_channel" // Replace with your Telegram channel URL
};
const starterProducts = [
  {id:"starter-1",name:"Personal Portfolio Template",category:"website",category_label:"Website template",price:299,icon:"</>",description:"A clean, responsive portfolio starter for developers, freelancers and students. Includes HTML, CSS and JavaScript files.",demo_url:"#",active:true},
  {id:"starter-2",name:"Business Landing Page",category:"website",category_label:"Website template",price:499,icon:"⌘",description:"A modern landing page layout for small businesses and service providers. Easy to customize with your own text and images.",demo_url:"#",active:true},
  {id:"starter-3",name:"Restaurant Website Template",category:"website",category_label:"Website template",price:499,icon:"✳",description:"A stylish restaurant website starter with menu, about and contact sections. Replace the sample content with your own.",demo_url:"#",active:true},
  {id:"starter-4",name:"Monthly Expense Tracker",category:"excel",category_label:"Excel tool",price:99,icon:"▦",description:"Track income, expenses and monthly spending in a simple spreadsheet.",demo_url:"#",active:true},
  {id:"starter-5",name:"Small Business Stock Manager",category:"excel",category_label:"Excel tool",price:149,icon:"▤",description:"A spreadsheet starter to record products, quantities and stock movement for a small business.",demo_url:"#",active:true},
  {id:"starter-6",name:"Social Media Design Pack",category:"design",category_label:"Design pack",price:199,icon:"✺",description:"A coordinated set of editable social media design layouts. Check the included license before use.",demo_url:"#",active:true}
];
let products = starterProducts;
let activeCategory = "all";
let cart = JSON.parse(localStorage.getItem("adh_cart") || "[]");
let selectedProductId = null;
let supabaseClient = null;
if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabase) {
  supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
}
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const productModal = document.getElementById("productModal");
function money(amount){return "₹"+Number(amount).toLocaleString("en-IN");}
function saveCart(){localStorage.setItem("adh_cart",JSON.stringify(cart));}
function catClass(category){return category==="excel"?"excel":category==="design"?"design":"";}
async function loadProducts(){
  if(supabaseClient){
    const {data,error}=await supabaseClient.from("products").select("*").eq("active",true).order("created_at",{ascending:false});
    if(!error && data && data.length){
      products=data.map(p=>({...p,category_label:p.category_label||p.category}));
    } else if(error) console.warn("Products are using starter sample data:",error.message);
  }
  renderProducts(); renderCart();
}
function renderProducts(){
  const term=searchInput.value.trim().toLowerCase();
  const filtered=products.filter(p=>(activeCategory==="all"||p.category===activeCategory)&&
    ((p.name||"").toLowerCase().includes(term)||(p.description||"").toLowerCase().includes(term)));
  productGrid.innerHTML=filtered.map(p=>`
    <article class="product-card"><div class="product-art ${catClass(p.category)}">
      <span class="art-tag">${p.category_label||p.category}</span><span class="art-icon">${p.icon||"✦"}</span></div>
      <div class="product-info"><span class="product-category">${p.category_label||p.category}</span>
      <h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p>
      <div class="product-meta"><span class="price">${money(p.price)}</span><div class="card-actions">
      <button class="small-btn" data-view="${p.id}">Details</button><button class="small-btn add" data-add="${p.id}">Add +</button>
      </div></div></div></article>`).join("");
  document.getElementById("emptyState").classList.toggle("hidden",filtered.length>0);
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function findProduct(id){return products.find(p=>String(p.id)===String(id));}
function addToCart(id){
  const p=findProduct(id);if(!p)return;
  const existing=cart.find(i=>String(i.id)===String(p.id));
  if(existing)existing.quantity+=1;else cart.push({id:p.id,quantity:1});
  saveCart();renderCart();openCart();
}
function renderCart(){
  cart=cart.filter(i=>findProduct(i.id));
  const count=cart.reduce((s,i)=>s+i.quantity,0);document.getElementById("cartCount").textContent=count;
  document.getElementById("cartItems").innerHTML=cart.map(i=>{const p=findProduct(i.id);return `<div class="cart-row">
    <div class="cart-thumb">${p.icon||"✦"}</div><div class="cart-row-info"><b>${escapeHtml(p.name)}</b><small>${i.quantity} × ${money(p.price)}</small></div>
    <button class="remove-item" data-remove="${p.id}">Remove</button></div>`;}).join("")||'<p class="muted">Your cart is empty. Explore the products to add something.</p>';
  document.getElementById("cartTotal").textContent=money(cart.reduce((s,i)=>s+findProduct(i.id).price*i.quantity,0));
}
function openCart(){cartDrawer.classList.add("open");cartDrawer.setAttribute("aria-hidden","false");overlay.classList.remove("hidden");}
function closeCart(){cartDrawer.classList.remove("open");cartDrawer.setAttribute("aria-hidden","true");if(productModal.classList.contains("hidden"))overlay.classList.add("hidden");}
function showProduct(id){
  const p=findProduct(id);if(!p)return;selectedProductId=p.id;
  document.getElementById("modalCategory").textContent=p.category_label||p.category;
  document.getElementById("modalTitle").textContent=p.name;
  document.getElementById("modalDescription").textContent=p.description;
  document.getElementById("modalPrice").textContent=money(p.price);
  document.getElementById("modalVisual").innerHTML=`<span>${p.icon||"✦"}</span>`;
  const demo=document.getElementById("modalDemo");demo.href=p.demo_url||"#";demo.style.display=p.demo_url&&p.demo_url!=="#"?"inline-block":"none";
  productModal.classList.remove("hidden");overlay.classList.remove("hidden");
}
function closeModal(){productModal.classList.add("hidden");if(!cartDrawer.classList.contains("open"))overlay.classList.add("hidden");}
async function orderOnWhatsApp(){
  if(!cart.length){alert("Your cart is empty. Please add a product first.");return;}
  const orderItems=cart.map(i=>{const p=findProduct(i.id);return {id:p.id,name:p.name,quantity:i.quantity,unit_price:Number(p.price)};});
  const total=orderItems.reduce((s,i)=>s+i.quantity*i.unit_price,0);
  if(supabaseClient){
    const {error}=await supabaseClient.from("orders").insert([{items:orderItems,total,status:"New"}]);
    if(error)console.warn("Order could not be saved to database:",error.message);
  }
  if(STORE_CONFIG.whatsappNumber.includes("X")){alert("Please add your WhatsApp number in script.js (STORE_CONFIG). Your order request is not sent yet.");return;}
  const msg=`Hello INDIA DIGITAL HUB! I want to place an order:\n\n${orderItems.map(i=>`• ${i.name} × ${i.quantity} — ${money(i.unit_price*i.quantity)}`).join("\n")}\n\nTotal: ${money(total)}\n\nPlease share payment and delivery details.`;
  window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
}
productGrid.addEventListener("click",e=>{const a=e.target.closest("[data-add]"),v=e.target.closest("[data-view]");if(a)addToCart(a.dataset.add);if(v)showProduct(v.dataset.view);});
document.getElementById("cartItems").addEventListener("click",e=>{const r=e.target.closest("[data-remove]");if(r){cart=cart.filter(i=>String(i.id)!==String(r.dataset.remove));saveCart();renderCart();}});
document.getElementById("filterRow").addEventListener("click",e=>{const c=e.target.closest("[data-category]");if(!c)return;activeCategory=c.dataset.category;document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b===c));renderProducts();});
searchInput.addEventListener("input",renderProducts);
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("closeModal").addEventListener("click",closeModal);
document.getElementById("modalAdd").addEventListener("click",()=>{closeModal();addToCart(selectedProductId);});
document.getElementById("checkoutBtn").addEventListener("click",orderOnWhatsApp);
overlay.addEventListener("click",()=>{closeModal();closeCart();});
document.getElementById("menuToggle").addEventListener("click",()=>{const n=document.getElementById("mainNav");n.classList.toggle("show");document.getElementById("menuToggle").setAttribute("aria-expanded",n.classList.contains("show"));});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("show")));
document.getElementById("year").textContent=new Date().getFullYear();
const wa=document.getElementById("contactWhatsapp");wa.href=STORE_CONFIG.whatsappNumber.includes("X")?"#":`https://wa.me/${STORE_CONFIG.whatsappNumber}`;
wa.addEventListener("click",e=>{if(STORE_CONFIG.whatsappNumber.includes("X")){e.preventDefault();alert("Please add your WhatsApp number in script.js.");}});
document.getElementById("telegramLink").href=STORE_CONFIG.telegramUrl;
loadProducts();
