const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const MlAdmin=require('../js/admin-domain.js');
function setup(){
  const store=new Map(),els=new Map(),events={};
  const element=id=>{if(!els.has(id))els.set(id,{id,value:'',textContent:'',hidden:false,style:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},querySelector(){return null;},querySelectorAll(){return[];}});return els.get(id);};
  const ctx={console,URLSearchParams,TextEncoder,Uint8Array,crypto:webcrypto,Date,Math,Number,JSON,Set,Map,FormData:class{},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},navigator:{userAgent:''},location:{search:'?redirect=cart',hash:'',href:''},history:{replaceState(){}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage:{setItem(){},getItem(){return null;}},document:{getElementById:element,querySelectorAll(){return[];},querySelector(){return null;},addEventListener:(n,fn)=>{(events[n]??=[]).push(fn);}},addEventListener(){},scrollTo(){}};
  ctx.MlAdmin=MlAdmin;ctx.window=ctx;vm.createContext(ctx);const load=f=>{vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});if(f==='js/app.js')ctx.showToast=()=>{};};return {ctx,store,element,load,run:s=>vm.runInContext(s,ctx)};
}
function readyCheckout(){const h=setup();h.store.set('mlj_user',JSON.stringify({name:'Uji',phone:'081000000001'}));h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.ctx.navigateTo=()=>{};h.run("addToCart(1);AppState.deliveryAddress={label:'Alamat sintetis pengujian'};AppState.deliveryDistance=3;AppState.selectedPayment='bca';AppState.appliedPromo={...PROMO_CODES.MLIJOAN10,code:'MLIJOAN10'}");return h;}
test('checkout removes a promotion deactivated or exhausted after it was applied',()=>{for(const change of [{active:false},{active:true,maxUse:1,used:1}]){const h=readyCheckout();h.store.set('mlj_promos',JSON.stringify([{code:'MLIJOAN10',type:'percent',value:10,...change}]));h.ctx.placeOrder();assert.equal(h.store.has('mlj_orders'),false);assert.equal(h.run('AppState.appliedPromo'),null);assert.equal(h.run('AppState.cart.length'),1);}});
test('checkout refreshes changed promotion value and requires reconfirmation before saving',()=>{const h=readyCheckout();h.store.set('mlj_promos',JSON.stringify([{code:'MLIJOAN10',type:'percent',value:20,active:true,maxUse:5,used:0}]));h.ctx.placeOrder();assert.equal(h.store.has('mlj_orders'),false);assert.equal(h.run('AppState.appliedPromo.value'),20);h.ctx.placeOrder();const order=JSON.parse(h.store.get('mlj_orders'))[0];assert.equal(order.discount,3000);assert.equal(order.total,19000);assert.equal(JSON.parse(h.store.get('mlj_promos'))[0].used,1);});
test('checkout rejects fractional quantities before creating an order or deducting stock',()=>{const h=readyCheckout();h.run('AppState.cart[0].qty=1.5');h.ctx.placeOrder();assert.equal(h.store.has('mlj_orders'),false);assert.equal(h.store.has('mlj_stock'),false);});
test('register, wrong password, logout and login preserve profile and target',async()=>{
 const h=setup();h.ctx.validatePhone=p=>/^0[0-9]{9,12}$/.test(p);h.ctx.clearAlert=()=>{};let alert='';h.ctx.showAlert=m=>alert=m;
 h.load('js/auth-session.js');h.element('reg-name').value='Pelanggan Uji';h.element('reg-phone').value='081000000001';h.element('reg-address').value='Alamat sintetis untuk pengujian';h.element('reg-pw').value='Test-local-only-234';
 await h.ctx.handleRegister({preventDefault(){}});assert.equal(h.ctx.location.href,'index.html#cart');assert.equal(JSON.parse(h.store.get('mlj_user')).name,'Pelanggan Uji');const stored=JSON.parse(h.store.get('mlj_accounts'))[0];assert.notEqual(stored.hash,'Test-local-only-234');assert.equal(stored.hash.length,64);
 h.store.delete('mlj_user');h.element('login-phone').value='081000000001';h.element('login-pw').value='wrong-password';await h.ctx.handleLogin({preventDefault(){}});assert.equal(h.store.has('mlj_user'),false);assert.match(alert,/salah/);
 h.element('login-pw').value='Test-local-only-234';await h.ctx.handleLogin({preventDefault(){}});assert.equal(JSON.parse(h.store.get('mlj_user')).name,'Pelanggan Uji');
});
test('cart quantities and favorites persist; shipping promotion is capped',()=>{
 const h=setup();h.load('js/data.js');h.load('js/app.js');h.run('addToCart(3); updateQty(3,999); toggleFavorite(3)');assert.equal(JSON.parse(h.store.get('mlj_cart'))[0].qty,15);assert.deepEqual(JSON.parse(h.store.get('mlj_favorites')),[3]);h.run("AppState.appliedPromo=PROMO_CODES.GRATIS5KM");assert.equal(h.run('calculateDiscount(100000,25000)'),10000);
});
test('dismiss banner is truly hidden and persists for seven days',()=>{
 const h=setup();h.element('install-banner').style.setProperty=()=>{};h.element('install-banner').remove=()=>{};h.load('js/data.js');h.load('js/app.js');h.load('js/pwa.js');h.load('js/customer.js');h.ctx.dismissInstallBanner();assert.equal(h.element('install-banner').hidden,true);assert.ok(Number(h.store.get('mlj_install_dismissed_until'))>Date.now()+6*86400000);
});
test('checkout persists discounted order and deducts stock exactly once',()=>{
 const h=setup();h.store.set('mlj_user',JSON.stringify({name:'Uji',phone:'081000000001'}));h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.ctx.navigateTo=()=>{};h.run("MOCK_ORDERS.length=0; addToCart(1); AppState.deliveryAddress={label:'Alamat sintetis pengujian'}; AppState.deliveryDistance=3; AppState.deliveryFee=7000; AppState.selectedPayment='bca'; AppState.appliedPromo={...PROMO_CODES.MLIJOAN10,code:'MLIJOAN10'}");h.ctx.placeOrder();const orders=JSON.parse(h.store.get('mlj_orders'));assert.equal(orders.length,1);assert.equal(orders[0].total,20500);assert.equal(JSON.parse(h.store.get('mlj_stock'))['1'],149);h.ctx.placeOrder();assert.equal(JSON.parse(h.store.get('mlj_orders')).length,1);
});
test('logout removes session and clears only the in-memory order view',()=>{
 const h=setup();h.store.set('mlj_user',JSON.stringify({name:'Uji',phone:'081000000001'}));h.store.set('mlj_orders','[]');h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.ctx.navigateTo=()=>{};h.ctx.logout();assert.equal(h.store.has('mlj_user'),false);assert.equal(h.run('AppState.user'),null);assert.equal(h.store.get('mlj_orders'),'[]');
});
test('order view excludes other local accounts',()=>{
 const h=setup();h.store.set('mlj_user',JSON.stringify({name:'A',phone:'081000000001'}));h.store.set('mlj_orders',JSON.stringify([{id:'OWN',phone:'081000000001'},{id:'OTHER',phone:'081000000002'}]));h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.ctx.renderCart=()=>{};h.ctx.navigateTo('cart');assert.equal(h.run('MOCK_ORDERS.length'),1);assert.equal(h.run('MOCK_ORDERS[0].id'),'OWN');
});
test('checkout refuses stock consumed by another local tab',()=>{
 const h=setup();h.store.set('mlj_user',JSON.stringify({name:'A',phone:'081000000001'}));h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.run("addToCart(1);AppState.deliveryAddress={label:'Alamat pengujian'};AppState.deliveryDistance=3;AppState.selectedPayment='bca'");h.store.set('mlj_stock',JSON.stringify({'1':0}));h.ctx.placeOrder();assert.equal(h.store.has('mlj_orders'),false);assert.equal(JSON.parse(h.store.get('mlj_cart')).length,1);
});
test('admin status changes persist into the shared customer order store',()=>{
 const h=setup();h.run("const PRODUCTS=[],SUPPLIERS=[],PROMO_CODES=[],ORDERS=[];function updateOrderStatus(id,status){ORDERS.find(o=>o.id===id).status=status;}");h.store.set('mlj_orders',JSON.stringify([{id:'OWN',phone:'081000000001',status:'pending'}]));h.load('js/admin-store.js');h.ctx.updateOrderStatus('OWN','processing');assert.equal(JSON.parse(h.store.get('mlj_orders'))[0].status,'processing');
});
test('storefront checkout reserves only the selected package and keeps the variant identity',()=>{
 const h=setup();h.store.set('mlj_user',JSON.stringify({name:'Uji',phone:'081000000001'}));h.store.set('mlj_products',JSON.stringify([{id:20,name:'Beras',category:'sembako',img:'images/sembako.png',variants:[{id:20,label:'5 Kg',unit:'Kg',price:70000,stock:10,sold:0},{id:21,label:'10 Kg',unit:'Kg',price:130000,stock:5,sold:0}]}]));h.load('js/catalog.js');h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.ctx.navigateTo=()=>{};h.run("addToCart(21);AppState.deliveryAddress={label:'Alamat pengujian'};AppState.deliveryDistance=3;AppState.selectedPayment='bca'");h.ctx.placeOrder();const stock=JSON.parse(h.store.get('mlj_stock')),order=JSON.parse(h.store.get('mlj_orders'))[0];assert.equal(stock[21],4);assert.equal(h.run('_loadProducts().find(p=>p.id===20).stock'),10);assert.equal(order.items[0].variantId,21);assert.equal(order.items[0].parentId,20);assert.equal(order.subtotal,130000);
});
test('checkout storage failure preserves cart and rolls back new order and stock',()=>{
 const h=setup();h.store.set('mlj_user',JSON.stringify({name:'Uji',phone:'081000000001'}));h.store.set('mlj_orders','[]');h.store.set('mlj_stock','{"1":150}');h.load('js/catalog.js');h.load('js/data.js');h.load('js/app.js');h.load('js/customer.js');h.run("addToCart(1);AppState.deliveryAddress={label:'Alamat pengujian'};AppState.deliveryDistance=3;AppState.selectedPayment='bca'");const original=h.ctx.localStorage.setItem;let failed=false;h.ctx.localStorage.setItem=(key,value)=>{if(key==='mlj_stock'&&!failed){failed=true;throw Error('QuotaExceededError');}return original(key,value);};h.ctx.placeOrder();assert.equal(h.store.get('mlj_orders'),'[]');assert.equal(JSON.parse(h.store.get('mlj_stock'))[1],150);assert.equal(h.run('AppState.cart.length'),1);assert.equal(JSON.parse(h.store.get('mlj_cart')).length,1);
});
