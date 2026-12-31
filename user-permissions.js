(function(global){
 const catalog=[{"id":"inventory-archived","label":"Archived Inventory Stock","group":"heads-page"},{"id":"profit-each-project","label":"Profit Each Non-Tender Project","group":"heads-page"},{"id":"dashboard","label":"Dashboard","group":"heads-page"},{"id":"business-strategy-goals","label":"Business Strategy and Goals","group":"heads-page"},{"id":"income-expenses-rent","label":"Income, Expenses and Rent","group":"heads-page"},{"id":"submissions","label":"1ST STAGE ACCEPTED ITEMS","group":"tender-niss"},{"id":"archived-tenders","label":"Archived Tender Submissions","group":"tender-niss"},{"id":"tender-winners","label":"TENDER WINNERS","group":"tender-niss"},{"id":"worker-list","label":"LCBO submiision list","group":"tender-niss"},{"id":"items","label":"Tender Item Database","group":"tender-niss"},{"id":"agencies","label":"Agency Setting","group":"setting-section"},{"id":"invoice-calculator","label":"Invoice Calculator","group":"invoice-calculator-section"},{"id":"calculator","label":"Suppliers","group":"speciality-services"},{"id":"supplier-items-page","label":"Items","group":"speciality-services"},{"id":"transportation","label":"Cargo","group":"transportations"},{"id":"archived-transportation-records","label":"Archived Transportation","group":"transportations"},{"id":"archived-transportation","label":"Archived Cargo","group":"transportations"},{"id":"po-page","label":"TENDER PO's","group":"tender-niss"},{"id":"proformas","label":"Order Forms","group":"transportations"},{"id":"archived-pos","label":"ARCHIVED PO'S","group":"transportations"},{"id":"inventory-stock","label":"Inventory Stock","group":"heads-page"},{"id":"inventory-in-stock","label":"In Stock Transportation","group":"heads-page"},{"id":"all-invoices","label":"ALL INVOICES","group":"heads-page"},{"id":"financial","label":"LCBO to Agent Tender Invoices","group":"heads-page"},{"id":"all-other-invoices","label":"SEAS/REGU/OTHER TO AGENT INVOICES","group":"heads-page"},{"id":"other-invoices-new","label":"OTHER MIXED INVOICES","group":"heads-page"},{"id":"archived-invoices","label":"Archived Invoices","group":"heads-page"},{"id":"supplier-payments","label":"Paying to Suppliers Invoices","group":"heads-page"},{"id":"supplier-payments-2","label":"Suppliers to Agent Fee Payment","group":"heads-page"},{"id":"recycle-bin","label":"Recycling Bin","group":"recycle-section"},{"id":"heads-recycle-bin","label":"Head's Recycling Bin","group":"heads-page"},{"id":"settings","label":"Currency Setting","group":"setting-section"},{"id":"program-settings","label":"Program Setting","group":"setting-section"},{"id":"users","label":"Users (Administrator only)","group":"setting-section"}];
 const tablePages={"agencies":["agencies","items","worker-list","calculator","supplier-items-page","po-page","proformas","transportation","dashboard"],"suppliers":["calculator","supplier-items-page","po-page","proformas","archived-pos","transportation","archived-transportation","archived-transportation-records","inventory-stock","inventory-in-stock","inventory-archived","inventory-financial-regu-seas-other","dashboard"],"items":["items","worker-list","submissions","tender-winners","archived-tenders","dashboard"],"tenders":["worker-list","items","submissions","tender-winners","archived-tenders","dashboard"],"worker_submissions":["worker-list","dashboard"],"submitted_items":["submissions","tender-winners","archived-tenders","dashboard"],"winners":["tender-winners","po-page","dashboard"],"archived_tenders":["archived-tenders","dashboard"],"purchase_orders":["po-page","proformas","archived-pos","transportation","archived-transportation","archived-transportation-records","financial","supplier-payments","supplier-payments-2","inventory-stock","inventory-in-stock","inventory-archived","inventory-financial-regu-seas-other","tender-winners","dashboard"],"shipments":["transportation","archived-transportation","archived-transportation-records","po-page","archived-pos","financial","inventory-stock","inventory-in-stock","inventory-archived","inventory-financial-regu-seas-other","dashboard"],"supplier_invoices":["all-invoices","financial","all-other-invoices","other-invoices-new","archived-invoices","supplier-payments","supplier-payments-2","inventory-financial-regu-seas-other","dashboard"],"settings":["business-strategy-goals","income-expenses-rent","settings","program-settings","inventory-stock","inventory-archived","inventory-financial-regu-seas-other","heads-recycle-bin"],"recycle_bin":["recycle-bin","heads-recycle-bin","dashboard"],"activity_log":["dashboard","dashboard"]};
 const restrictedAdmin=new Set(['import-statistics','users','settings','program-settings','heads-recycle-bin']);
 function canPage(profile,id){
  if(['tenders','tender-suppliers','tender-supplier-items'].includes(id)||String(id).startsWith('country-'))return false;
  if(id==='transportation-records')id='transportation';
  if(id==='transportation-calculator')id='transportation';
  if(id==='price-list')id='po-page';
  if(!profile||profile.active===false)return false;
  if(profile.role==='admin')return true;
  if(id==='users')return false;
  if(restrictedAdmin.has(id))return false;
  if(id.startsWith('country-')&&Array.isArray(profile.allowed_countries)&&!profile.allowed_countries.length)return false;
  if(profile.role==='partner_supplier'&&!id.startsWith('country-')&&id!=='invoice-calculator')return false;
  if(Array.isArray(profile.allowed_pages)){
   if(['available-inventory-in-stock','inventory-in-stock-office','inventory-in-store-calculator','inventory-stock-statistics'].includes(id))id='inventory-in-stock';
   if(id.startsWith('financial-profit-'))id='inventory-financial-regu-seas-other';
   return profile.allowed_pages.includes(id)||
    (id==='total-inventory'&&profile.allowed_pages.includes('inventory-in-stock'))||
    (id==='inventory-stock'&&['inventory-in-stock','inventory-archived','inventory-financial-regu-seas-other'].some(x=>profile.allowed_pages.includes(x)))||
    (id==='all-invoices'&&['financial','all-other-invoices','other-invoices-new','archived-invoices','supplier-payments','supplier-payments-2'].some(x=>profile.allowed_pages.includes(x)));
  }
  if(['available-inventory-in-stock','total-inventory','inventory-in-stock-office','inventory-in-store-calculator','inventory-stock-statistics'].includes(id))return false;
  if(catalog.find(p=>p.id===id)?.group==='heads-page')return false;
  return !['dashboard','all-invoices','financial','all-other-invoices','other-invoices-new','supplier-payments','supplier-payments-2','archived-invoices'].includes(id);
 }
 function canCountry(profile,country){return !!profile&&profile.active!==false&&(profile.role==='admin'||!Array.isArray(profile.allowed_countries)||profile.allowed_countries.includes(country));}
 function canSupplier(profile,id){return !!profile&&profile.active!==false&&(profile.role==='admin'||!Array.isArray(profile.allowed_supplier_ids)||profile.allowed_supplier_ids.includes(id));}
 function canTable(profile,table){if(profile?.role==='partner_supplier')return false;return !!profile&&profile.active!==false&&(profile.role==='admin'||!Array.isArray(profile.allowed_pages)||(tablePages[table]||[]).some(id=>profile.allowed_pages.includes(id)));}
 function apply(){
  if(!global.document)return;
  const profile=global.ZimportOnline?.profile;
  const backupAdmin=profile?.role==='admin'&&profile.active!==false;
  for(const id of ['exportBtn','importFile','cloudDownloadMigration']){const control=document.getElementById(id);if(control){control.disabled=!backupAdmin;control.classList.toggle('permission-hidden',!backupAdmin);if(id==='exportBtn')control.style.display=backupAdmin?'':'none';}}
  const importControl=document.getElementById('importBackupControl');if(importControl){importControl.classList.toggle('permission-hidden',!backupAdmin);importControl.style.display=backupAdmin?'':'none';}
  document.querySelectorAll('.tab[data-tab]').forEach(el=>el.classList.toggle('permission-hidden',!canPage(profile,el.dataset.tab)));
  document.querySelectorAll('.main-section-btn[data-section]').forEach(el=>{
   const allowed=[...document.querySelectorAll('.subnav[data-section-nav="'+el.dataset.section+'"] .tab[data-tab]')].some(t=>canPage(profile,t.dataset.tab));
   el.classList.toggle('permission-hidden',!allowed);
   if(allowed&&el.dataset.section==='heads-page')el.style.display='';
  });
  document.querySelectorAll('[data-office-inventory-link]').forEach(el=>{el.hidden=!canPage(profile,'inventory-in-stock-office');});
  document.querySelectorAll('[data-inventory-statistics-link]').forEach(el=>{el.hidden=!canPage(profile,'inventory-stock-statistics');});
  document.querySelectorAll('.panel').forEach(el=>{
   if(el.id==='no-page-access')return;
   el.classList.toggle('permission-hidden',!canPage(profile,el.id));
  });
  const active=document.querySelector('.panel.active');
  if(profile&&(!active||!canPage(profile,active.id))){
   const first=[...document.querySelectorAll('.tab[data-tab]')].find(el=>canPage(profile,el.dataset.tab));
   if(first&&typeof global.activate==='function')global.activate(first.dataset.tab,first.closest('.subnav')?.dataset.sectionNav||'');
   else {document.querySelectorAll('.panel.active').forEach(el=>el.classList.remove('active'));document.getElementById('no-page-access')?.classList.add('active');}
  }
 }
 const api={catalog,tablePages,canPage,canCountry,canSupplier,canTable,apply};
 if(typeof module!=='undefined')module.exports=api;
 global.ZimportPermissions=api;
 if(global.document){global.addEventListener('zimport-online-role',apply);document.addEventListener('DOMContentLoaded',apply);}
})(typeof window!=='undefined'?window:globalThis);
