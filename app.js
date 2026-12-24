const API = "https://fakestoreapi.com";
const grid = document.getElementById("productGrid");
const statusText = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");
let products = [];
let cart = JSON.parse(localStorage.getItem("shopeasy-cart") || "[]");

function saveCart(){ localStorage.setItem("shopeasy-cart", JSON.stringify(cart)); updateCartCount(); }
function updateCartCount(){ document.getElementById("cartCount").textContent = cart.reduce((sum,item)=>sum+item.quantity,0); }
function money(value){ return "$" + Number(value).toFixed(2); }

async function loadProducts(){
  statusText.textContent = "Loading products...";
  try{
    const response = await fetch(API + "/products");
    if(!response.ok) throw new Error("Could not load products.");
    products = await response.json();
    const categories = [...new Set(products.map(p=>p.category))];
    categories.forEach(category=>{
      const option=document.createElement("option"); option.value=category; option.textContent=category; categorySelect.appendChild(option);
    });
    renderProducts();
    statusText.textContent = "";
  }catch(error){ statusText.textContent = "Unable to load products. Check your internet connection and refresh."; }
}
function renderProducts(){
  const term=searchInput.value.toLowerCase();
  let shown=products.filter(p=>(categorySelect.value==="all"||p.category===categorySelect.value)&&p.title.toLowerCase().includes(term));
  if(sortSelect.value==="low") shown.sort((a,b)=>a.price-b.price);
  if(sortSelect.value==="high") shown.sort((a,b)=>b.price-a.price);
  if(sortSelect.value==="rating") shown.sort((a,b)=>b.rating.rate-a.rating.rate);
  document.getElementById("resultCount").textContent=shown.length+" products";
  grid.innerHTML="";
  if(!shown.length){grid.innerHTML='<p class="empty">No products found.</p>';return;}
  shown.forEach(product=>{
    const card=document.createElement("article"); card.className="product-card";
    card.innerHTML=`<div class="product-image" data-detail="${product.id}"><img src="${product.image}" alt=""></div><p class="category">${product.category}</p><h3 data-detail="${product.id}">${product.title}</h3><div class="price-row"><span>${money(product.price)}</span><span class="rating">★ ${product.rating.rate}</span></div><button class="add-button" data-add="${product.id}">Add to cart</button>`;
    grid.appendChild(card);
  });
}
function addToCart(id){
  const item=cart.find(p=>p.id===id);
  if(item)item.quantity++; else cart.push({id,quantity:1});
  saveCart();
}
function openModal(content){modalContent.innerHTML=content;modal.classList.remove("hidden");}
function closeModal(){modal.classList.add("hidden");}
function showDetails(id){
  const p=products.find(item=>item.id===id); if(!p)return;
  openModal(`<div class="detail-layout"><img src="${p.image}" alt="${p.title}"><div><p class="category">${p.category}</p><h2>${p.title}</h2><p>${p.description}</p><h2>${money(p.price)}</h2><p class="rating">★ ${p.rating.rate} (${p.rating.count} reviews)</p><button class="add-button" data-add="${p.id}">Add to cart</button></div></div>`);
}
function showCart(){
  if(!cart.length){openModal('<h2>Your cart</h2><div class="empty">Your cart is empty. Add some products first!</div>');return;}
  let total=0;
  const rows=cart.map(item=>{
    const p=products.find(product=>product.id===item.id); if(!p)return "";
    total+=p.price*item.quantity;
    return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.title}</h4><strong>${money(p.price)}</strong><div class="quantity"><button data-minus="${p.id}">−</button><span>${item.quantity}</span><button data-plus="${p.id}">+</button></div></div><button class="remove" data-remove="${p.id}">Remove</button></div>`;
  }).join("");
  openModal(`<h2>Your cart</h2>${rows}<div class="cart-total">Total: ${money(total)}</div>`);
}
grid.addEventListener("click",event=>{
  const add=event.target.closest("[data-add]"); const detail=event.target.closest("[data-detail]");
  if(add){addToCart(Number(add.dataset.add));add.textContent="Added ✓";setTimeout(()=>{if(add.isConnected)add.textContent="Add to cart"},900);}
  else if(detail)showDetails(Number(detail.dataset.detail));
});
modalContent.addEventListener("click",event=>{
  const add=event.target.closest("[data-add]");
  if(add){addToCart(Number(add.dataset.add));add.textContent="Added ✓";}
  const plus=event.target.closest("[data-plus]"); const minus=event.target.closest("[data-minus]"); const remove=event.target.closest("[data-remove]");
  if(plus){const item=cart.find(p=>p.id===Number(plus.dataset.plus));if(item)item.quantity++;}
  if(minus){const item=cart.find(p=>p.id===Number(minus.dataset.minus));if(item)item.quantity--;cart=cart.filter(p=>p.quantity>0);}
  if(remove)cart=cart.filter(p=>p.id!==Number(remove.dataset.remove));
  if(plus||minus||remove){saveCart();showCart();}
});
document.getElementById("cartButton").addEventListener("click",showCart);
document.getElementById("closeModal").addEventListener("click",closeModal);
modal.addEventListener("click",event=>{if(event.target===modal)closeModal();});
searchInput.addEventListener("input",renderProducts);
categorySelect.addEventListener("change",renderProducts);
sortSelect.addEventListener("change",renderProducts);
updateCartCount();
loadProducts();
