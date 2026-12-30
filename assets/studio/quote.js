(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const sku = params.get('model');
  const key = 'horay-studio-quote';
  if (!['HR-008','HR-012'].includes(sku) || params.get('studio')!=='1') return;
  const form = document.querySelector('#contact-enquiry form[data-horay-form="enquiries"]');
  const message = form?.querySelector('textarea[name="form_fields[message]"]');
  if (!message) return;
  let brief;
  try { brief = JSON.parse(sessionStorage.getItem(key)); } catch { return; }
  if (brief?.model!==sku || typeof brief.summary!=='string' || !brief.summary.trim()) return;
  if (!message.value.trim()) message.value = brief.summary.slice(0,3000);
  const quantity = form.querySelector('select[name="quantity"]');
  const count = Number(brief.quantity);
  if (quantity && !quantity.value && Number.isInteger(count) && count>0) {
    const index = [500,1000,3000,5000,10000,Infinity].findIndex(limit=>count<limit);
    quantity.selectedIndex = index + 1;
  }
  message.rows = Math.min(13, Math.max(6, message.value.split('\n').length + 1));
  message.style.minHeight = '180px';
  message.style.resize = 'vertical';
  form.style.scrollMarginTop = 'max(102px, calc(var(--catalogue-header-height, 72px) + 22px))';
  window.addEventListener('load',()=>form.scrollIntoView({block:'start',behavior:'instant'}),{once:true});
  document.querySelector('.horay-rail-enquiry')?.addEventListener('click',()=>{
    const clone = document.querySelector('dialog.horay-contact-dialog textarea');
    if (clone && !clone.value) clone.value = message.value;
  });
  try { sessionStorage.removeItem(key); } catch {}
})();
