/* Canonical customer experience. Legacy landing/dashboard routes share this app. */
(function () {
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (key,fallback) => readStoredJSON(key,fallback);
  const session = () => {const u=read('mlj_user',null);return u && typeof u.name==='string' && typeof u.phone==='string' ? u : null;};
  const orderKey = () => 'mlj_orders';
  const userOrders = () => {const u=session();const list=read(orderKey(),[]);return Array.isArray(list)&&u?list.filter(o=>o.phone===u.phone):[];};
  function persistOrders(){const list=read(orderKey(),[]);const others=Array.isArray(list)?list.filter(o=>o.phone!==session()?.phone):[];localStorage.setItem(orderKey(),JSON.stringify([...MOCK_ORDERS,...others]));}
  function sync(){AppState.user=session();MOCK_ORDERS.splice(0,MOCK_ORDERS.length,...userOrders());}
  function dialog(content) {
    let overlay=document.getElementById('account-dialog');
    if(!overlay){overlay=document.createElement('div');overlay.id='account-dialog';overlay.className='modal-overlay';overlay.addEventListener('click',e=>{if(e.target===overlay)closeModal('account-dialog');});document.body.append(overlay);}
    overlay.innerHTML='<div class="modal-sheet" role="dialog" aria-modal="true">'+content+'</div>';
    openModal('account-dialog');setTimeout(()=>overlay.querySelector('input,button')?.focus(),0);
  }
  const closeButton='<button type="button" class="btn btn-ghost" onclick="closeModal(\'account-dialog\')">Tutup</button>';
  const baseProductDetail=window.openProductDetail;
  window.openProductDetail=function(id){baseProductDetail(id);const reviews=document.getElementById('tab-content-reviews');if(reviews)reviews.innerHTML='<p class="text-sm text-muted">Belum ada ulasan terverifikasi untuk produk ini.</p>';const product=PRODUCTS.find(p=>p.id===id);if(product?.images?.length>1){const main=document.querySelector('#product-detail-sheet img'),gallery=document.createElement('div');gallery.className='product-gallery';product.images.forEach((src,i)=>{const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Lihat foto produk '+(i+1));const image=document.createElement('img');image.src=src;image.alt='Foto '+(i+1);button.append(image);button.onclick=()=>main.src=src;gallery.append(button);});main.parentElement.after(gallery);}};
  window.openTrackingView=function(id){const order=userOrders().find(o=>o.id===id);if(!order)return;dialog('<div class="account-form"><h2>Status pengiriman</h2><p>Pesanan #'+escape(id)+'</p><p>'+escape(getStatusConfig(order.status).label)+'</p><p>Jadwal: '+escape(order.scheduled)+'</p><p>Pelacakan posisi kurir belum terhubung. Status berubah setelah diperbarui melalui pengelolaan pesanan.</p>'+closeButton+'</div>');};
  window.renderAccount=function(){
    const page=document.getElementById('page-account');const u=session();
    if(!u){page.querySelector('.profile-hero').hidden=true;page.querySelector('.menu-list').hidden=true;
      let guest=page.querySelector('.guest-account');if(!guest){guest=document.createElement('div');guest.className='guest-account';page.append(guest);}
      guest.hidden=false;guest.innerHTML=mlIcon('user')+'<h2>Selamat datang di Mlijoan</h2><p>Masuk untuk menyimpan profil dan melihat pesanan Anda. Keranjang dapat disiapkan sebelum masuk.</p><a class="btn btn-primary" href="auth.html?redirect=account">Masuk atau daftar</a>';return;
    }
    page.querySelector('.guest-account')?.remove();page.querySelector('.profile-hero').hidden=false;page.querySelector('.menu-list').hidden=false;
    page.querySelector('.profile-name').textContent=u.name;page.querySelector('.profile-email').textContent=u.phone;
    document.getElementById('profile-order-count').textContent=userOrders().length;
    document.getElementById('profile-fav-count').textContent=AppState.favorites.size;
  };
  window.dismissInstallBanner=function(){const el=document.getElementById('install-banner');el.classList.remove('show');el.hidden=true;el.style.cssText='';localStorage.setItem('mlj_install_dismissed_until',String(Date.now()+7*86400000));sessionStorage.setItem('mlj_banner_dismissed','1');};
  window.requireAuthNav=function(page){navigateTo(page);};
  window.navigateTo=function(page){
    if(!document.getElementById('page-'+page))page='home';
    if(['orders','checkout','join-mitra'].includes(page)&&!session()){location.href='auth.html?redirect='+encodeURIComponent(page);return;}
    sync();document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id==='page-'+page));
    document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.nav===page));
    AppState.currentPage=page;history.replaceState(null,'','#'+page);window.scrollTo(0,0);
    if(page==='account')renderAccount();if(page==='cart')renderCart();if(page==='favorite')renderFavorites();if(page==='orders')renderOrders();if(page==='checkout')renderCheckout();
  };
  window.logout=function(){localStorage.removeItem('mlj_user');AppState.user=null;MOCK_ORDERS.length=0;navigateTo('account');showToast('Anda telah keluar.','success');};
  const baseChangeQty=window.changeQty;
  window.changeQty=function(id,delta){baseChangeQty(id,delta);updateCartBadge();};
  window.editProfile=function(){const u=session();if(!u){location.href='auth.html?redirect=account';return;}dialog('<form class="account-form" id="profile-form"><h2>Edit profil</h2><label>Nama lengkap<input name="name" required minlength="3" value="'+escape(u.name)+'"></label><label>Email (opsional)<input name="email" type="email" value="'+escape(u.email)+'"></label><p>Nomor akun: '+escape(u.phone)+'</p><div class="form-actions">'+closeButton+'<button class="btn btn-primary">Simpan profil</button></div></form>');document.getElementById('profile-form').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);u.name=fd.get('name').trim();u.email=fd.get('email').trim();if(u.name.length<3)return;localStorage.setItem('mlj_user',JSON.stringify(u));const users=read('mlj_accounts',[]);const a=users.find(a=>a.phone===u.phone);if(a){a.profile={...a.profile,...u};localStorage.setItem('mlj_accounts',JSON.stringify(users));}AppState.user=u;closeModal('account-dialog');renderAccount();showToast('Profil disimpan','success');};};
  window.editAddress=function(){const u=session();dialog('<form class="account-form" id="saved-address-form"><h2>Alamat pengiriman</h2><label>Alamat lengkap<textarea name="address" required minlength="15">'+escape(u?.address||AppState.deliveryAddress?.label)+'</textarea></label><label>Jarak dari warung (km)<input name="distance" type="number" min="0.1" max="'+(Number(read('mlj_settings',{}).maxDistance)||12)+'" step="0.1" required value="'+escape(AppState.deliveryDistance||'')+'"></label><p>Alamat manual menggunakan estimasi jarak Anda. Ongkir mengikuti pengaturan warung. Gunakan GPS untuk menghitung jarak otomatis.</p><div class="form-actions">'+closeButton+'<button class="btn btn-primary">Simpan alamat</button></div></form>');document.getElementById('saved-address-form').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target),distance=Number(fd.get('distance')),label=fd.get('address').trim();if(label.length<15||!Number.isFinite(distance)||distance<=0||calcShipping(distance)<0)return;AppState.deliveryAddress={label,manual:true};AppState.deliveryDistance=distance;AppState.deliveryFee=calcShipping(distance);if(u){u.address=label;localStorage.setItem('mlj_user',JSON.stringify(u));}localStorage.setItem('mlj_delivery',JSON.stringify({address:AppState.deliveryAddress,distance,fee:AppState.deliveryFee}));document.getElementById('address-display-text').textContent=label;document.getElementById('checkout-address-display').textContent=label;updateCartSummary();if(AppState.currentPage==='checkout')renderCheckout();closeModal('account-dialog');showToast('Alamat disimpan','success');};};
  window.showHelp=function(){dialog('<div class="account-form"><h2>Bantuan belanja</h2><details open><summary>Bagaimana membuat pesanan?</summary><p>Pilih produk, isi keranjang, masuk ke akun, atur alamat dan jadwal, lalu konfirmasi pesanan.</p></details><details><summary>Apakah data tersimpan?</summary><p>Versi ini menyimpan akun dan pesanan di browser perangkat ini. Belum terhubung ke server warung atau pembayaran. Jangan melakukan transfer ke nomor contoh.</p></details><details><summary>Bagaimana memasang aplikasi?</summary><p>Gunakan menu Instal di browser Android. Di Safari, pilih Bagikan lalu Tambahkan ke Layar Utama.</p></details>'+closeButton+'</div>');};
  window.showNotifications=function(){dialog('<div class="account-form"><h2>Kabar pesanan</h2><p>'+ (userOrders().length?'Status terbaru tersedia di menu Pesanan.':'Belum ada kabar pesanan baru.')+'</p><p>Notifikasi push belum tersambung ke layanan server. Anda dapat memeriksa status pesanan dari aplikasi.</p>'+closeButton+'</div>');};
  const baseRenderCheckout=window.renderCheckout;
  window.applyPromoCode=function(){const code=document.getElementById('promo-input').value.trim().toUpperCase(),saved=read('mlj_promos',null);const promo=Array.isArray(saved)?saved.find(p=>p.code===code):PROMO_CODES[code];if(!promo||promo.active===false||(promo.maxUse&&promo.used>=promo.maxUse)){showToast('Promo tidak tersedia','error');return;}if(promo.expiry){const expiry=MlAdmin.date(promo.expiry);expiry.setHours(23,59,59,999);if(!Number.isFinite(expiry.getTime())||expiry<new Date()){showToast('Promo sudah kedaluwarsa','error');return;}}if(cartTotal()<(promo.minOrder||0)){showToast('Minimum belanja '+formatRupiah(promo.minOrder),'error');return;}AppState.appliedPromo={...promo,code};updateCartSummary();showToast('Promo diterapkan','success');};
  window.renderCheckout=function(){baseRenderCheckout();document.getElementById('checkout-total').textContent=formatRupiah(cartTotal()+AppState.deliveryFee-calculateDiscount(cartTotal(),AppState.deliveryFee));};
  window.selectPayment=function(method){AppState.selectedPayment=method;document.getElementById('upload-section').hidden=false;['bca','bni','gopay','ovo'].forEach(m=>document.getElementById('pay-'+m)?.classList.toggle('selected',m===method));renderCheckout();};
  window.selectTime=function(time){AppState.deliveryTime=time;['today','tomorrow'].forEach(t=>{const el=document.getElementById('time-'+t);el.style.background=t===time?'var(--primary-50)':'white';el.style.borderColor=t===time?'var(--primary)':'var(--neutral-200)';});};
  window.handleProofUpload=function(input){const file=input.files[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){input.value='';showToast('Pilih JPG, PNG, atau WebP maksimal 5 MB','error');return;}const reader=new FileReader();reader.onload=()=>{AppState.proofUpload=reader.result;document.getElementById('proof-img').src=reader.result;document.getElementById('proof-preview').style.display='block';};reader.readAsDataURL(file);};
  window.placeOrder=function(){
    const settings=read('mlj_settings',{});if(settings.acceptOrders===false||settings.maintenance){showToast('Warung sementara tidak menerima pesanan','warning');return;}
    const u=session();if(!u){navigateTo('checkout');return;}if(!AppState.cart.length){showToast('Keranjang masih kosong','error');return;}
    if(!AppState.deliveryAddress||!AppState.deliveryDistance||calcShipping(AppState.deliveryDistance)<0){showToast('Atur alamat pengiriman yang valid','error');return;}
    AppState.deliveryFee=calcShipping(AppState.deliveryDistance);
    if(!AppState.selectedPayment){showToast('Pilih metode pembayaran','error');return;}
    const currentCatalog=_loadProducts();PRODUCTS.splice(0,PRODUCTS.length,...currentCatalog);
    const latestStock=read('mlj_stock',{});let priceChanged=false;
    for(const item of AppState.cart){const p=PRODUCTS.find(p=>p.id===item.id);if(p&&Number.isFinite(latestStock[p.id]))p.stock=latestStock[p.id];if(!p||!Number.isInteger(item.qty)||item.qty>p.stock||item.qty<1){showToast('Stok '+item.name+' berubah. Perbarui keranjang.','error');return;}if(item.price!==p.price){item.price=p.price;priceChanged=true;}item.name=p.name;item.variantId=p.variantId||p.id;item.parentId=p.parentId||p.id;}
    if(priceChanged){saveShoppingState();renderCheckout();showToast('Harga varian diperbarui. Periksa total lalu konfirmasi kembali.','warning');return;}
    if(AppState.appliedPromo){
      const code=AppState.appliedPromo.code,savedPromos=read('mlj_promos',null);
      const currentPromo=Array.isArray(savedPromos)?savedPromos.find(p=>p.code===code):PROMO_CODES[code];
      const promoError=MlAdmin.checkoutPromoError(currentPromo,cartTotal());
      if(promoError){AppState.appliedPromo=null;updateCartSummary();renderCheckout();showToast(promoError+'. Periksa total pesanan kembali.','warning');return;}
      const before=calculateDiscount(cartTotal(),AppState.deliveryFee);
      AppState.appliedPromo={...currentPromo,code};
      if(calculateDiscount(cartTotal(),AppState.deliveryFee)!==before){updateCartSummary();renderCheckout();showToast('Nilai promo berubah. Periksa total lalu konfirmasi kembali.','warning');return;}
    }
    const date=new Date();if(AppState.deliveryTime==='tomorrow')date.setDate(date.getDate()+1);
    const subtotal=cartTotal(),discount=calculateDiscount(subtotal,AppState.deliveryFee);
    const order={id:generateOrderId(),date:new Date().toISOString(),scheduled:date.toLocaleDateString('id-ID')+', '+(AppState.deliveryTime==='tomorrow'?'09:00–12:00':'14:00–18:00'),status:'pending',total:subtotal+AppState.deliveryFee-discount,subtotal,discount,ongkir:AppState.deliveryFee,payment:AppState.selectedPayment,customer:u.name,phone:u.phone,address:AppState.deliveryAddress.label,items:AppState.cart.map(i=>({...i})),img:AppState.cart[0].img,proof:AppState.proofUpload||false};
    const stored=read('mlj_orders',[]),stock=read('mlj_stock',{}),promos=read('mlj_promos',null);
    order.items.forEach(i=>{const p=PRODUCTS.find(p=>p.id===i.id);stock[p.id]=p.stock-i.qty;stock['sold_'+p.id]=(p.sold||0)+i.qty;});
    const values={mlj_orders:[order,...(Array.isArray(stored)?stored:[])],mlj_stock:stock,mlj_cart:[]};
    if(Array.isArray(promos)&&AppState.appliedPromo?.code){const promo=promos.find(p=>p.code===AppState.appliedPromo.code);if(promo){promo.used=(promo.used||0)+1;values.mlj_promos=promos;}}
    try {
      if(typeof MlCatalog!=='undefined') MlCatalog.commit(localStorage,values);
      else {
        const previous={};
        for(const key of Object.keys(values)) previous[key]=localStorage.getItem(key);
        try { for(const [key,value] of Object.entries(values)) localStorage.setItem(key,JSON.stringify(value)); }
        catch(error) {
          for(const [key,value] of Object.entries(previous)) {
            try { if(value===null) localStorage.removeItem(key); else localStorage.setItem(key,value); } catch {}
          }
          throw error;
        }
      }
    } catch { showToast('Penyimpanan penuh. Pesanan belum disimpan. Gunakan bukti yang lebih kecil.','error'); return; }
    MOCK_ORDERS.unshift(order);PRODUCTS.forEach(p=>{if(stock[p.id]!==undefined){p.stock=stock[p.id];p.sold=stock['sold_'+p.id];}});AppState.cart=[];AppState.appliedPromo=null;AppState.selectedPayment=null;AppState.proofUpload=null;updateCartBadge();navigateTo('orders');showToast('Pesanan lokal #'+order.id+' disimpan','success');
  };
  const originalReceived=window.confirmOrderReceived;window.confirmOrderReceived=function(id){originalReceived(id);persistOrders();};
  const originalRating=window.submitRating;window.submitRating=function(){originalRating();persistOrders();};
  window.setManualAddress=window.editAddress;
  window.submitSupplierForm=function(e){e.preventDefault();const name=document.getElementById('supplier-name').value.trim(),phone=document.getElementById('supplier-phone').value.trim(),address=document.getElementById('supplier-address').value.trim(),category=document.getElementById('supplier-category').value;if(name.length<3||!/^0\d{9,12}$/.test(phone)||address.length<15||!category){showToast('Lengkapi nama, nomor WhatsApp, kategori, dan alamat','error');return;}const suppliers=read('mlj_suppliers',[]);suppliers.unshift({id:'S'+Date.now(),name,phone,address,category,status:'pending',date:new Date().toISOString(),biz:name,products:category});localStorage.setItem('mlj_suppliers',JSON.stringify(suppliers));e.target.reset();showToast('Pendaftaran mitra disimpan untuk ditinjau','success');navigateTo('account');};
  window.addEventListener('hashchange',()=>navigateTo(location.hash.slice(1)||'home'));
  window.addEventListener('storage',e=>{if(e.key==='mlj_user'){sync();navigateTo(AppState.currentPage);}if(e.key==='mlj_orders'){sync();if(AppState.currentPage==='orders')renderOrders();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal-overlay.open').forEach(el=>closeModal(el.id));});
  document.addEventListener('DOMContentLoaded',()=>{
    const settings=read('mlj_settings',{});if(Number.isFinite(settings.lat)&&Number.isFinite(settings.lng)){STORE_COORDS.lat=settings.lat;STORE_COORDS.lng=settings.lng;}
    if(settings.name)document.querySelector('.header-brand-copy span').textContent=settings.name;
    if(settings.opens&&settings.closes)document.querySelector('.warung-eyebrow').textContent='Buka setiap hari · '+settings.opens+'–'+settings.closes;
    ['bca','bni','gopay','ovo'].forEach(method=>{if(settings[method])document.getElementById('pay-'+method).lastElementChild.lastElementChild.textContent=settings[method];});
    if(settings.maintenance||settings.acceptOrders===false){const notice=document.createElement('div');notice.className='info-box';notice.textContent=settings.maintenance?'Warung sedang dalam pemeliharaan. Pesanan baru dinonaktifkan sementara.':'Warung sementara tidak menerima pesanan baru.';document.querySelector('.home-main').prepend(notice);}
    sync();AppState.deliveryTime='today';
    const delivery=read('mlj_delivery',null);if(delivery&&delivery.distance>0&&calcShipping(delivery.distance)>=0){AppState.deliveryAddress=delivery.address;AppState.deliveryDistance=delivery.distance;AppState.deliveryFee=calcShipping(delivery.distance);document.getElementById('address-display-text').textContent=delivery.address.label;}
    const menuActions={'Edit Profil':editProfile,'Alamat Tersimpan':editAddress,'Notifikasi Push':showNotifications,'Bantuan & FAQ':showHelp,'Keluar':logout};
    document.querySelectorAll('.menu-item').forEach(el=>{const label=el.querySelector('.menu-item-label')?.textContent.trim();if(menuActions[label]){el.removeAttribute('onclick');el.onclick=menuActions[label];}el.setAttribute('role','button');el.tabIndex=0;el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});});
    document.querySelector('[aria-label="Notifikasi"]').onclick=showNotifications;document.querySelector('[aria-label="Notifikasi"] .badge')?.remove();
    const addressButtons=document.querySelectorAll('[onclick="detectLocationGoogle()"]');addressButtons.forEach(btn=>{const manual=document.createElement('button');manual.className='btn btn-ghost';manual.textContent='Isi alamat manual';manual.style.marginTop='8px';manual.onclick=editAddress;btn.after(manual);});
    const banner=document.getElementById('install-banner');banner.hidden=true;
    document.querySelectorAll('.product-add-btn').forEach(btn=>btn.setAttribute('aria-label','Tambah produk ke keranjang'));
    window.addEventListener('beforeinstallprompt',()=>{if(Date.now()>Number(localStorage.getItem('mlj_install_dismissed_until')||0)&&!sessionStorage.getItem('mlj_banner_dismissed')){banner.hidden=false;banner.classList.add('show');}});
    navigateTo(location.hash.slice(1)||'home');
  });
})();
