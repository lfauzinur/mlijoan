/* One local SVG icon vocabulary. No font or CDN dependency. */
window.mlIcon = function (name) {
  const paths = {
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    plus:'<path d="M12 4v16M4 12h16"/>',
    minus:'<path d="M4 12h16"/>',
    barcode:'<path d="M3 3v18M6 3v18M10 3v18M12 3v18M16 3v18M20 3v18"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
    printer:'<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1"/>',
    eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    chart:'<path d="M3 3v18h18M7 16l4-5 4 2 5-7"/>',
    pie:'<path d="M11 2v11h11A10 10 0 1 1 11 2ZM15 2v7h7a9 9 0 0 0-7-7Z"/>',
    tag:'<path d="m3 3 9 0 10 10-9 9L3 12V3Z"/><circle cx="8" cy="8" r="1"/>',
    trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>',
    shop:'<path d="M3 10V4h18v6M4 10v11h16V10M9 21v-7h6v7M2 10h20M7 4v6m5-6v6m5-6v6"/>',
    leaf:'<path d="M20 3C9 2 2 7 5 15c3 7 15 5 15-12ZM4 21 15 10"/>',
    fruit:'<path d="M12 7c-8-5-12 7-6 13 2 2 4 0 6 0s4 2 6 0c6-6 2-18-6-13ZM12 7c0-4 3-5 6-4"/>',
    meat:'<path d="M7 5c4-4 13-1 14 5s-6 8-10 6l-5 5-3-3 5-5C3 12 3 8 7 5Z"/><circle cx="15" cy="9" r="2"/>',
    bag:'<path d="M4 7h16l1 14H3L4 7Zm4 0V5a4 4 0 0 1 8 0v2"/>',
    spice:'<path d="M19 5C23 18 9 23 3 17c9 0 6-13 16-12ZM19 5l2-3"/>',
    cup:'<path d="M5 8h12v8a5 5 0 0 1-10 0L5 8Zm12 1h2a3 3 0 0 1 0 6h-2M8 2v3m5-3v3M3 22h18"/>',
    box:'<path d="m3 7 9-5 9 5v11l-9 4-9-4V7Zm0 0 9 5 9-5M12 12v10M7 4l10 5"/>',
    heart:'<path d="M20 4c-3-3-6-1-8 1C4-4-4 7 4 14l8 8 8-8c4-4 4-7 0-10Z"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    truck:'<path d="M2 5h12v13H2V5Zm12 5h5l3 4v4h-8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    bell:'<path d="M5 16V9a7 7 0 0 1 14 0v7l2 3H3l2-3Zm5 6h4"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9 8a3 3 0 0 1 6 0c0 3-3 2-3 5m0 4h.01"/>',
    logout:'<path d="M10 3H3v18h7M8 12h14m-5-5 5 5-5 5"/>',
    partners:'<path d="m2 8 5-4 5 3 5-3 5 4-5 12-5-2-5 2L2 8Zm5-4 5 3-4 5 4 2 4-4 4 6"/>',
    star:'<path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1 3-6Z"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 5v7l5 3"/>',
    card:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h4"/>',
    edit:'<path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-1 1 5 5"/>',
    info:'<circle cx="12" cy="12" r="10"/><path d="M12 10v7m0-11h.01"/>'
  };
  return '<svg class="ml-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.leaf)+'</svg>';
};
(function () {
  const mapping = {'🏪':'shop','🛒':'bag','🥦':'leaf','🥬':'leaf','🌿':'leaf','🍊':'fruit','🥩':'meat','🌶️':'spice','🥤':'cup','👤':'user','📦':'box','❤️':'heart','🤍':'heart','📍':'pin','🚚':'truck','🛵':'truck','✅':'check','🔔':'bell','📲':'phone','📱':'phone','❓':'help','🚪':'logout','🤝':'partners','⭐':'star','🕐':'clock','💳':'card','🏦':'card','🏛️':'card','🔥':'leaf','🎉':'check','ℹ️':'info','⚠️':'info','❌':'info','📝':'edit','📸':'phone','📤':'box','🛍️':'bag','🔄':'clock','⏳':'clock','⚙️':'box','🛡️':'check','💜':'card','👋':'user','🔑':'user','✨':'leaf'};
  Object.assign(mapping,{'💰':'card','📈':'chart','🥧':'pie','📋':'box','🔕':'bell','🏷️':'tag','🌐':'shop','🧺':'bag','💵':'card','🧾':'box','🏆':'star','🥇':'star','🥈':'star','🥉':'star','👥':'user','🔍':'eye','➕':'plus','💎':'tag','➖':'minus','📌':'pin','📄':'box','👁':'eye','💡':'info','✏️':'edit','📎':'box','💬':'help','🗑':'trash','🖨️':'printer','↕':'chart'});
  const pattern = new RegExp(Object.keys(mapping).sort((a,b)=>b.length-a.length).join('|'),'gu');
  function convert(root) {
    if (!root || !root.isConnected) return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    for(const node of nodes) {
      if(node.parentElement?.closest('script,style,textarea,input,svg,title')) continue;
      if(node.parentElement?.closest('option')) { pattern.lastIndex=0;const cleaned=node.data.replace(pattern,'').replace(/\uFE0F/g,'').trim();if(cleaned!==node.data)node.data=cleaned;continue; }
      pattern.lastIndex=0; if(!pattern.test(node.data)) continue;
      const holder=document.createElement('span');
      const parts=node.data.split(pattern); const matches=node.data.match(pattern)||[];
      parts.forEach((text,i)=>{holder.append(document.createTextNode(text));if(matches[i]){const icon=document.createElement('span');icon.innerHTML=mlIcon(mapping[matches[i]]);holder.append(icon.firstChild);}});
      node.replaceWith(...holder.childNodes);
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=mlIcon(el.dataset.icon);});
    document.querySelectorAll('.drawer-close').forEach(el=>{el.innerHTML=mlIcon('close');el.setAttribute('aria-label','Tutup panel');});
    convert(document.body);
    new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')convert(r.target.parentNode);else for(const n of r.addedNodes)if(n.nodeType===1)convert(n);else if(n.nodeType===3)convert(n.parentNode);}}).observe(document.body,{childList:true,subtree:true,characterData:true});
  });
})();
