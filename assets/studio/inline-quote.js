// Open the site's own quick enquiry, including its template fallback and existing submit handler.
export function showQuote({ model, summary, quantity, market }, returnFocus) {
  const selector = 'dialog.horay-contact-dialog[open]';
  const designer = document.getElementById('hh-designer');
  if (!designer || document.querySelector(selector) || !['HR-008', 'HR-012'].includes(model)) return false;
  designer.dispatchEvent(new Event('horay:studio-enquiry'));
  const dialog = document.querySelector(selector);
  const form = dialog?.querySelector('form[data-horay-form="enquiries"]');
  const message = form?.querySelector('textarea[name="contact-form-message"],textarea[name="form_fields[message]"]');
  if (!message) {
    dialog?.close();
    return false;
  }

  form.dataset.studioModel = form.dataset.model = model;
  dialog.classList.add('hh-quote-dialog');
  const note = form.querySelector('.catalogue-enquiry-model') || document.createElement('p');
  note.className = 'catalogue-enquiry-model';
  note.textContent = 'Interested model: ' + model;
  form.prepend(note);
  dialog.setAttribute('aria-label', 'Send an enquiry for ' + model);

  let text = String(summary || '').trim();
  if (quantity && !/^Quantity:/im.test(text)) text += '\nQuantity: ' + quantity + ' pcs';
  if (market && !/^Destination:/im.test(text)) text += '\nDestination: ' + market;
  message.maxLength = 3000;
  message.value = text.trim().slice(0, message.maxLength);
  message.setAttribute('aria-label', 'Configuration and message');
  Object.assign(message.style, {
    height: 'clamp(155px, 32vh, 265px)', resize: 'vertical', lineHeight: '1.45', fontSize: '16px'
  });

  // Keep the structured count consistent when buyers edit or remove the quantity line.
  const count = document.createElement('input');
  count.type = 'hidden';
  count.name = 'quantity';
  form.append(count);
  const syncCount = () => {
    count.value = (message.value.match(/^Quantity:[ \t]*([^\r\n]*)/im)?.[1] || '')
      .replace(/\s*pcs\.?\s*$/i, '').trim().slice(0, 60);
  };
  syncCount();
  message.addEventListener('input', syncCount);
  dialog.addEventListener('close', () => {
    if (!returnFocus?.isConnected || returnFocus.matches(':focus-within')) return;
    const temporary = !returnFocus.hasAttribute('tabindex') && returnFocus.tabIndex < 0;
    if (temporary) returnFocus.tabIndex = -1;
    returnFocus.focus({ preventScroll: true });
    if (temporary) returnFocus.addEventListener('blur', () => returnFocus.removeAttribute('tabindex'), { once: true });
  }, { once: true });
  return true;
}
