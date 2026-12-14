// Minimal lightbox for links marked with data-lightbox="<group>".
// Links in the same group can be stepped through with arrows, keys or swipes.
// Without JS the links still open the full-size image.
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!links.length || typeof HTMLDialogElement !== 'function') return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Photo viewer');
  dlg.innerHTML =
    '<figure><img alt=""><figcaption><span class="lb-caption"></span><span class="lb-camera"></span></figcaption></figure>' +
    '<span class="lb-count" aria-live="polite"></span>' +
    '<button type="button" class="lb-close" aria-label="Close">&times;</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous photo">&lsaquo;</button>' +
    '<button type="button" class="lb-next" aria-label="Next photo">&rsaquo;</button>';
  document.body.appendChild(dlg);

  var img = dlg.querySelector('img');
  var cap = dlg.querySelector('.lb-caption');
  var cam = dlg.querySelector('.lb-camera');
  var count = dlg.querySelector('.lb-count');
  var group = [];
  var idx = 0;

  function at(i) {
    return group[(i + group.length) % group.length];
  }

  function show(i) {
    idx = (i + group.length) % group.length;
    var a = group[idx];
    var thumb = a.querySelector('img');
    img.src = a.href;
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = a.getAttribute('data-caption') || '';
    cam.textContent = a.getAttribute('data-camera') || '';
    count.textContent = group.length > 1 ? idx + 1 + ' / ' + group.length : '';
    dlg.classList.toggle('single', group.length < 2);
    if (group.length > 1) {
      new Image().src = at(idx + 1).href;
      new Image().src = at(idx - 1).href;
    }
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var name = a.getAttribute('data-lightbox');
      group = links.filter(function (l) { return l.getAttribute('data-lightbox') === name; });
      show(group.indexOf(a));
      dlg.showModal();
    });
  });

  dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });

  // Clicking the dark area around the photo closes the viewer.
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.tagName === 'FIGURE') dlg.close();
  });

  dlg.addEventListener('keydown', function (e) {
    if (group.length < 2) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });

  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null || group.length < 2) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  dlg.addEventListener('close', function () { img.removeAttribute('src'); });
})();
