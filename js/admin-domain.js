(function(root){
  'use strict';
  const months={jan:0,feb:1,mar:2,apr:3,mei:4,jun:5,jul:6,agu:7,agt:7,sep:8,okt:9,nov:10,des:11};
  function date(value){if(typeof value==='string'){const m=value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);if(m&&months[m[2].slice(0,3).toLowerCase()]!==undefined)return new Date(+m[3],months[m[2].slice(0,3).toLowerCase()],+m[1]);}return new Date(value);}
  function totals(cart,percent,taxRate=0.11){const subtotal=cart.reduce((s,c)=>s+c.product.price*c.qty,0),discount=Math.round(subtotal*Math.min(100,Math.max(0,Number(percent)||0))/100),tax=Math.round((subtotal-discount)*taxRate);return {subtotal,discount,tax,total:subtotal-discount+tax};}
  function paid(order){return ['processing','delivery','completed'].includes(order.status);}
  function period(orders,days,now=new Date()){const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);const end=new Date(now);end.setHours(23,59,59,999);return orders.filter(o=>paid(o)&&date(o.date)>=start&&date(o.date)<=end);}
  function productError(p){if(!p.name.trim())return 'Nama produk wajib diisi';if(!Number.isFinite(p.price)||p.price<=0)return 'Harga harus lebih dari nol';if(!Number.isInteger(p.stock)||p.stock<0)return 'Stok harus berupa bilangan bulat nol atau lebih';if(!Number.isInteger(p.maxStock)||p.maxStock<1||p.stock>p.maxStock)return 'Kapasitas maksimal harus minimal sebesar stok';return '';}
  function promoError(p,others,now=new Date()){if(!/^[A-Z0-9_-]{3,32}$/.test(p.code))return 'Kode promo: 3–32 huruf, angka, tanda - atau _';if(others.some(x=>x.id!==p.id&&x.code===p.code))return 'Kode promo sudah digunakan';if(!['percent','flat','shipping'].includes(p.type)||!Number.isFinite(p.value)||p.value<=0||(p.type==='percent'&&p.value>100))return 'Nilai diskon tidak valid';if(!Number.isFinite(p.minOrder)||p.minOrder<0||!Number.isInteger(p.maxUse)||p.maxUse<1)return 'Minimum belanja dan batas pemakaian tidak valid';const end=date(p.expiry);end.setHours(23,59,59,999);if(!Number.isFinite(end.getTime())||end<now)return 'Tanggal kedaluwarsa harus hari ini atau setelahnya';return '';}
  function transition(order,next){if(next===order.status)return '';const allowed={pending:['processing','cancelled'],processing:['delivery','cancelled'],delivery:['completed'],completed:[],cancelled:[]};return allowed[order.status]?.includes(next)?'':'Perubahan status ini tidak diperbolehkan';}
  function checkoutPromoError(p,subtotal,now=new Date()){
    if(!p||p.active===false||(Number(p.maxUse)>0&&Number(p.used||0)>=Number(p.maxUse)))return 'Promo tidak tersedia atau kuotanya sudah habis';
    if(!['percent','flat','shipping'].includes(p.type)||!Number.isFinite(p.value)||p.value<=0||(p.type==='percent'&&p.value>100))return 'Nilai promo tidak valid';
    if(subtotal<(p.minOrder||0))return 'Belanja belum memenuhi minimum promo';
    if(p.expiry){const expiry=date(p.expiry);expiry.setHours(23,59,59,999);if(!Number.isFinite(expiry.getTime())||expiry<now)return 'Promo sudah kedaluwarsa';}
    return '';
  }
  function escape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  const api={date,totals,paid,period,productError,promoError,checkoutPromoError,transition,escape};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MlAdmin=api;
})(typeof window==='undefined'?globalThis:window);
