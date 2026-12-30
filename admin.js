let sb=null, currentUser=null, allProducts=[], allOrders=[];
const $=id=>document.getElementById(id);
function say(id,msg){$(id).textContent=msg;}
function categoryLabel(c){return ({website:"Website template",excel:"Excel tool",design:"Design pack"})[c]||c;}
function fmt(v){return "₹"+Number(v||0).toLocaleString("en-IN");}
function escapeText(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showDashboard(user){currentUser=user;$("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");$("adminEmail").textContent=user.email||"Authenticated admin";loadDashboard();}
function showLogin(){$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");}
async function loadDashboard(){await Promise.all([loadProducts(),loadOrders()]);}
async function loadProducts(){
 const {data,error}=await sb.from("products").select("*").order("created_at",{ascending:false});
 if(error){say("productMessage","Could not load products: "+error.message);return;}
 allProducts=data||[];$("productCount").textContent=allProducts.length;
 $("productsTable").innerHTML=allProducts.length?`<table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>${allProducts.map(p=>`<tr><td>${escapeText(p.name)}</td><td>${escapeText(categoryLabel(p.category))}</td><td>${fmt(p.price)}</td><td><span class="status-pill">${p.active?"Active":"Hidden"}</span></td><td><div class="admin-actions"><button class="small-btn" data-edit="${p.id}">Edit</button><button class="small-btn danger" data-delete="${p.id}">Delete</button></div></td></tr>`).join("")}</tbody></table>`:"<p class='admin-sub'>No products yet. Add your first product using the form.</p>";
}
async function loadOrders(){
 const {data,error}=await sb.from("orders").select("*").order("created_at",{ascending:false}).limit(50);
 if(error){$("ordersList").innerHTML=`<p class="admin-sub">Orders unavailable: ${escapeText(error.message)}</p>`;return;}
 allOrders=data||[];$("orderCount").textContent=allOrders.length;$("newOrderCount").textContent=allOrders.filter(o=>o.status==="New").length;
 $("ordersList").innerHTML=allOrders.length?`<table class="admin-table"><thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>${allOrders.map(o=>`<tr><td>${o.id.slice(0,8).toUpperCase()}</td><td>${new Date(o.created_at).toLocaleDateString()}</td><td>${fmt(o.total)}</td><td>${escapeText(o.status)}</td><td><select data-status="${o.id}" style="background:#0d0b15;color:white;border:1px solid #403250;padding:7px;border-radius:6px"><option ${o.status==="New"?"selected":""}>New</option><option ${o.status==="Paid"?"selected":""}>Paid</option><option ${o.status==="Delivered"?"selected":""}>Delivered</option><option ${o.status==="Cancelled"?"selected":""}>Cancelled</option></select></td></tr>`).join("")}</tbody></table>`:"<p class='admin-sub'>No orders have been received yet.</p>";
}
function resetForm(){$("productForm").reset();$("productId").value="";$("pIcon").value="✦";$("saveProductBtn").textContent="Save product";}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();say("loginMessage","Checking login...");const {data,error}=await sb.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});if(error){say("loginMessage","Login failed: "+error.message);return;}const {data:admin,error:adminError}=await sb.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();if(adminError||!admin){await sb.auth.signOut();say("loginMessage","This account is not approved as a store admin. Add its user UUID to admin_users in Supabase.");return;}say("loginMessage","");showDashboard(data.user);});
$("logoutBtn").addEventListener("click",async()=>{await sb.auth.signOut();currentUser=null;showLogin();});
$("productForm").addEventListener("submit",async e=>{e.preventDefault();const id=$("productId").value;const category=$("pCategory").value;const row={name:$("pName").value.trim(),category,category_label:categoryLabel(category),price:Number($("pPrice").value),icon:$("pIcon").value.trim()||"✦",description:$("pDescription").value.trim(),demo_url:$("pDemo").value.trim()||"#",active:true};const query=id?sb.from("products").update(row).eq("id",id):sb.from("products").insert([row]);const {error}=await query;if(error){say("productMessage","Save failed: "+error.message);return;}say("productMessage",id?"Product updated.":"Product added successfully.");resetForm();loadProducts();});
$("resetProductBtn").addEventListener("click",resetForm);
$("productsTable").addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const p=allProducts.find(x=>x.id===edit.dataset.edit);if(!p)return;$("productId").value=p.id;$("pName").value=p.name;$("pCategory").value=p.category;$("pPrice").value=p.price;$("pIcon").value=p.icon;$("pDescription").value=p.description;$("pDemo").value=p.demo_url==="#"?"":p.demo_url;$("saveProductBtn").textContent="Update product";window.scrollTo({top:0,behavior:"smooth"});}if(del){const p=allProducts.find(x=>x.id===del.dataset.delete);if(!p||!confirm(`Delete "${p.name}"? This cannot be undone.`))return;const {error}=await sb.from("products").delete().eq("id",p.id);if(error){say("productMessage","Delete failed: "+error.message);return;}say("productMessage","Product deleted.");loadProducts();}});
$("ordersList").addEventListener("change",async e=>{const select=e.target.closest("[data-status]");if(!select)return;const {error}=await sb.from("orders").update({status:select.value}).eq("id",select.dataset.status);if(error)alert("Could not update order: "+error.message);else loadOrders();});
(async function init(){
 if(!window.isSupabaseConfigured||!window.isSupabaseConfigured()||!window.supabase){say("loginMessage","Setup required: Add your Supabase Project URL and anon key in supabase-config.js.");$("loginForm").querySelector("button").disabled=true;return;}
 sb=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
 const {data:{session}}=await sb.auth.getSession();
 if(session){const {data:admin}=await sb.from("admin_users").select("user_id").eq("user_id",session.user.id).maybeSingle();if(admin)showDashboard(session.user);else await sb.auth.signOut();}
 sb.auth.onAuthStateChange((_event,session)=>{if(!session)showLogin();});
})();
