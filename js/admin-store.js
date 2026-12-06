/* Persist local management edits and share real customer orders with the storefront. */
(function(){
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
  const products=read('mlj_products',null),suppliers=read('mlj_suppliers',null),promos=read('mlj_promos',null);
  if(Array.isArray(products))PRODUCTS.splice(0,PRODUCTS.length,...products);
  if(Array.isArray(suppliers))SUPPLIERS.splice(0,SUPPLIERS.length,...suppliers);
  if(Array.isArray(promos))PROMO_CODES.splice(0,PROMO_CODES.length,...promos);
  const orders=read('mlj_orders',[]);if(Array.isArray(orders)){ORDERS.splice(0,ORDERS.length,...orders);}
  const stock=read('mlj_stock',{});PRODUCTS.forEach(p=>{if(Number.isFinite(stock[p.id]))p.stock=stock[p.id];});
  function persist(name){
    if(['saveProduct','adjustStock','toggleProduct'].includes(name)){
      localStorage.setItem('mlj_products',JSON.stringify(PRODUCTS));
      const snapshot=read('mlj_stock',{});PRODUCTS.forEach(p=>{snapshot[p.id]=p.stock;snapshot['sold_'+p.id]=p.sold;});localStorage.setItem('mlj_stock',JSON.stringify(snapshot));
    }
    if(['approveSupplier','confirmReject'].includes(name))localStorage.setItem('mlj_suppliers',JSON.stringify(SUPPLIERS));
    if(['savePromo','togglePromo','deletePromo'].includes(name))localStorage.setItem('mlj_promos',JSON.stringify(PROMO_CODES));
    if(name==='updateOrderStatus')localStorage.setItem('mlj_orders',JSON.stringify(ORDERS));
  }
  for(const name of ['saveProduct','adjustStock','toggleProduct','approveSupplier','confirmReject','savePromo','togglePromo','deletePromo','updateOrderStatus']){
    const original=window[name];if(typeof original!=='function')continue;
    window[name]=function(...args){const result=original.apply(this,args);persist(name);return result;};
  }
  document.addEventListener('DOMContentLoaded',()=>{if(typeof renderDashboard==='function')renderDashboard();if(typeof updateKPIs==='function')updateKPIs();});
})();
