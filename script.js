(function () {
  var data = window.SEISHA_STORIES || { stories: [] };
  var hope = null;
  for (var i = 0; i < data.stories.length; i++) {
    if (data.stories[i].id === 'hope') hope = data.stories[i];
  }
  var chapters = hope ? hope.chapters : [];
  var current = 0;
  var fontSize = parseFloat(localStorage.getItem('seisha-font') || '1.08');

  var listEl = document.getElementById('chapterList');
  var emptyEl = document.getElementById('searchEmpty');
  var readerEl = document.getElementById('reader');
  var titleEl = document.getElementById('readerTitle');
  var bodyEl = document.getElementById('readerBody');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var btnContinue = document.getElementById('btnContinue');

  function wordCount(text) {
    return text.trim().split(/\s+/).length;
  }

  function renderList(filter) {
    listEl.innerHTML = '';
    var shown = 0;
    chapters.forEach(function (ch, idx) {
      if (filter && ch.title.toLowerCase().indexOf(filter) === -1) return;
      shown++;
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      var t = document.createElement('span');
      t.textContent = ch.title;
      var w = document.createElement('span');
      w.className = 'words';
      w.textContent = wordCount(ch.content).toLocaleString('id-ID') + ' kata';
      btn.appendChild(t);
      btn.appendChild(w);
      btn.addEventListener('click', function () { openChapter(idx); });
      li.appendChild(btn);
      listEl.appendChild(li);
    });
    emptyEl.hidden = shown !== 0;
  }

  function applyFont() {
    bodyEl.style.fontSize = fontSize + 'rem';
    localStorage.setItem('seisha-font', String(fontSize));
  }

  function openChapter(idx) {
    if (idx < 0 || idx >= chapters.length) return;
    current = idx;
    var ch = chapters[idx];
    titleEl.textContent = ch.title;
    bodyEl.innerHTML = '';
    ch.content.split(/\n\s*\n/).forEach(function (para) {
      var p = document.createElement('p');
      p.textContent = para.trim();
      bodyEl.appendChild(p);
    });
    applyFont();
    btnPrev.disabled = idx === 0;
    btnNext.disabled = idx === chapters.length - 1;
    readerEl.hidden = false;
    localStorage.setItem('seisha-last-chapter', String(idx));
    updateContinue();
    readerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updateContinue() {
    var last = localStorage.getItem('seisha-last-chapter');
    if (last !== null && chapters[Number(last)]) {
      btnContinue.hidden = false;
      btnContinue.textContent = 'Lanjut Membaca — ' + chapters[Number(last)].title;
    } else {
      btnContinue.hidden = true;
    }
  }

  document.getElementById('btnStart').addEventListener('click', function () { openChapter(0); });
  document.getElementById('btnHope').addEventListener('click', function () { openChapter(0); });
  btnContinue.addEventListener('click', function () {
    openChapter(Number(localStorage.getItem('seisha-last-chapter') || 0));
  });
  btnPrev.addEventListener('click', function () { openChapter(current - 1); });
  btnNext.addEventListener('click', function () { openChapter(current + 1); });
  document.getElementById('btnCloseReader').addEventListener('click', function () {
    readerEl.hidden = true;
    document.getElementById('rak').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('fontMinus').addEventListener('click', function () {
    fontSize = Math.max(0.85, fontSize - 0.08); applyFont();
  });
  document.getElementById('fontPlus').addEventListener('click', function () {
    fontSize = Math.min(1.6, fontSize + 0.08); applyFont();
  });
  document.getElementById('searchChapter').addEventListener('input', function (e) {
    renderList(e.target.value.trim().toLowerCase());
  });

  window.addEventListener('scroll', function () {
    var bar = document.getElementById('readProgress');
    if (readerEl.hidden) { bar.style.width = '0'; return; }
    var rect = readerEl.getBoundingClientRect();
    var total = readerEl.offsetHeight - window.innerHeight;
    var done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    bar.style.width = (total > 0 ? (done / total) * 100 : 100) + '%';
  }, { passive: true });

  renderList('');
  updateContinue();
})();
