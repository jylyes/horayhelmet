(() => {
  const gallery = document.querySelector('.catalogue-gallery');
  if (!gallery) return;
  const swatches = [...gallery.querySelectorAll('.catalogue-swatches button')];
  const caption = gallery.querySelector('.detail-color-caption');
  const selection = document.querySelector('.detail-selection');
  const labels = document.querySelectorAll('[data-detail-color]');
  const chip = selection.querySelector('.detail-color-dot');

  // Unknown color names retain the catalogue label without an invented swatch.
  const tones = {
    black:'#191c23', 'matte black':'#2b2f34', white:'#fff', 'off-white':'#eeeae0',
    red:'#e73129', yellow:'#ffc72b', 'bright yellow':'#ffed3e', orange:'#ff591e',
    blue:'#325ecc', 'light blue':'#8fcde9', pink:'#ff9bcb', green:'#71db36', 'mint green':'#b0d7d3',
    'army green':'#526a51', 'dark gray':'#494e54', 'light gray':'#cfd2da',
    'silver gray':'#a7aeb7', 'blue gray':'#718294'
  };
  function paint(color) {
    const keys = color.toLowerCase().split(/\s+and\s+|,\s*/);
    if (keys[0].endsWith(' white')) keys.splice(0, 1, keys[0].slice(0, -6), 'white');
    if (!keys.every(key => Object.hasOwn(tones,key))) return '';
    if (keys.length === 1) return tones[keys[0]];
    const stops = keys.map((key,i) => tones[key]+' '+(100*i/keys.length)+'% '+(100*(i+1)/keys.length)+'%');
    return 'linear-gradient(130deg,'+stops.join(',')+')';
  }

  const total = swatches.length;
  selection.querySelector('[data-detail-total]').textContent = total+' catalogue color'+(total === 1 ? '' : 's');
  function update() {
    const index = swatches.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    const color = swatches[index]?.dataset.color.trim();
    caption.hidden = selection.hidden = !color;
    if (!color) return;
    labels.forEach(label => label.textContent = color[0].toUpperCase()+color.slice(1));
    caption.querySelector('[data-detail-count]').textContent = (index+1)+' of '+total+' color'+(total === 1 ? '' : 's');
    chip.style.background = paint(color);
    chip.hidden = !chip.style.background;
  }
  gallery.querySelector('.catalogue-swatches').addEventListener('click',update);
  update();
})();
