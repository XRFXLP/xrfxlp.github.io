// Even rows for .photo-grid: picks where each row breaks so that every row comes out
// close to the same height, then sizes the photos to fill the width. Nothing is cropped.
// Without JS the CSS flex layout in custom.css still lays the photos out.
(function () {
  var grids = Array.prototype.slice.call(document.querySelectorAll('.photo-grid'));
  if (!grids.length) return;

  var TARGET = 380;   // preferred row height in px
  var GAP = 10;       // must match the column gap in custom.css

  function layout(grid) {
    var items = Array.prototype.slice.call(grid.querySelectorAll('.photo-item'));
    var width = grid.clientWidth;
    if (window.matchMedia('(max-width: 560px)').matches || width < 1) {
      items.forEach(function (it) { it.style.flex = ''; it.style.width = ''; });
      grid.classList.remove('rows-even');
      return;
    }
    var r = items.map(function (it) {
      return parseFloat(getComputedStyle(it).getPropertyValue('--r')) || 1.5;
    });
    var n = r.length, best = [0], from = [0];
    // best[i]: lowest cost for laying out the first i photos; from[i]: where its last row starts.
    for (var i = 1; i <= n; i++) {
      best[i] = Infinity;
      var sum = 0;
      for (var j = i - 1; j >= 0; j--) {
        sum += r[j];
        var h = (width - GAP * (i - j - 1)) / sum;
        if (h < TARGET * 0.45) break;               // row already far too packed
        var last = i === n;
        var cost = last && h > TARGET ? 0 : Math.pow(h - TARGET, 2);
        if (best[j] + cost < best[i]) { best[i] = best[j] + cost; from[i] = j; }
      }
    }
    var rows = [];
    for (var e = n; e > 0; e = from[e]) rows.unshift([from[e], e]);
    rows.forEach(function (row) {
      var s = 0;
      for (var k = row[0]; k < row[1]; k++) s += r[k];
      var h = (width - GAP * (row[1] - row[0] - 1)) / s;
      if (row[1] === n && h > TARGET) h = TARGET;      // don't blow up a short last row
      for (var m = row[0]; m < row[1]; m++) {
        items[m].style.flex = '0 0 auto';
        items[m].style.width = Math.floor(r[m] * h * 100) / 100 + 'px';
      }
    });
    grid.classList.add('rows-even');
  }

  function all() { grids.forEach(layout); }
  all();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(all, 100); });
})();
