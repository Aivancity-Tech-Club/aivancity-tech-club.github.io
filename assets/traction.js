/* /traction: draws the club's traction as a line chart with real dates, plus a table and how we count.
   Data: assets/traction-data.js (window.TRACTION). Plain JavaScript, no libraries, English + French.
   The page texts live here (not in i18n.js) so this page does not touch the files every other page loads. */
(function () {
  'use strict';
  var D = window.TRACTION;
  var root = document.getElementById('tr-root');
  if (!D || !root) return;

  var TX = {
    en: {
      title: 'Traction',
      eyebrow: 'Our numbers',
      h1: 'Club <b>traction</b>',
      lede: 'How many people the Tech Club reaches, with real dates. The organizers update it, and every change is public.',
      chart: 'Line chart of people at each Tech Club event: {list}.',
      legAtt: 'People who attended',
      legReg: 'Online sign-ups',
      legNew: 'People helped (12–29 Nov)',
      toScale: 'Points are events, not evenly spaced in time.',
      signed: '{n} signed up', came: '{n} came',
      kpiHelped: 'people helped, 12–29 Nov', kpiHelpedSub: '{a} attended + {o} acted on shared opportunities + {w} joined website activities',
      kpiCame: 'came out of {r} who signed up', kpiCameSub: 'Event of {d}. A sign-up is not the same as showing up.',
      kpiUse: 'average usefulness, out of 10', kpiUseSub: '{n} testers, mostly inactive members · {s}/{n} satisfied · {m}/{n} felt more involved',
      tableH: 'The numbers, <b>by date</b>',
      colDate: 'Date', colWhat: 'What', colPeople: 'People', colNote: 'Note',
      noteAtt: 'attended', noteReg: '{r} signed up, {a} attended',
      noteWin: 'attended + shared opportunities + website activities',
      winWhat: 'People helped (new count)',
      change: 'Change vs previous event',
      howH: 'How we <b>count</b>',
      how1: '<b>People helped</b> = people who attended + people who acted on an opportunity we shared + people who joined an activity on the website. Each person is counted once.',
      how2: 'We changed to this count two weeks ago, because the website cannot count visitors. The first three points count attendance only, so the last point is not a like-for-like comparison.',
      how3: 'Our school is a hard place for club activities: in our survey of 100 students, only 8% had ever attended a club activity.',
      how4: 'The organizers update the numbers by hand. Every change is a public edit in the site’s history: <a href="{h}" target="_blank" rel="noopener">see all changes ↗</a>',
      updated: 'Last updated {d}',
      noscript: 'This page needs JavaScript to draw the chart. The numbers are in the table below.'
    },
    fr: {
      title: 'Traction',
      eyebrow: 'Nos chiffres',
      h1: 'La <b>traction</b> du club',
      lede: 'Combien de personnes le Tech Club touche, avec les vraies dates. Les organisateurs mettent la page à jour, et chaque modification est publique.',
      chart: 'Courbe du nombre de personnes à chaque événement du Tech Club : {list}.',
      legAtt: 'Personnes présentes',
      legReg: 'Inscriptions en ligne',
      legNew: 'Personnes aidées (12–29 nov.)',
      toScale: 'Les points sont des événements, pas espacés régulièrement dans le temps.',
      signed: '{n} inscrits', came: '{n} venus',
      kpiHelped: 'personnes aidées, 12–29 nov.', kpiHelpedSub: '{a} présentes + {o} ayant agi sur des opportunités partagées + {w} ayant participé à des activités du site',
      kpiCame: 'venus sur {r} inscrits', kpiCameSub: 'Événement du {d}. S’inscrire n’est pas la même chose que venir.',
      kpiUse: 'utilité moyenne, sur 10', kpiUseSub: '{n} testeurs, surtout des membres peu actifs · {s}/{n} satisfaits · {m}/{n} se sont sentis plus impliqués',
      tableH: 'Les chiffres, <b>date par date</b>',
      colDate: 'Date', colWhat: 'Quoi', colPeople: 'Personnes', colNote: 'Note',
      noteAtt: 'présentes', noteReg: '{r} inscrits, {a} présents',
      noteWin: 'présentes + opportunités partagées + activités du site',
      winWhat: 'Personnes aidées (nouveau comptage)',
      change: 'Évolution par rapport à l’événement précédent',
      howH: 'Comment nous <b>comptons</b>',
      how1: '<b>Personnes aidées</b> = personnes présentes + personnes ayant agi sur une opportunité que nous avons partagée + personnes ayant participé à une activité du site. Chaque personne est comptée une seule fois.',
      how2: 'Nous avons adopté ce comptage il y a deux semaines, car le site ne peut pas compter les visiteurs. Les trois premiers points comptent seulement la présence : le dernier point n’est donc pas une comparaison à l’identique.',
      how3: 'Notre école est un endroit difficile pour les activités de club : dans notre enquête auprès de 100 étudiants, seuls 8 % avaient déjà participé à une activité du club.',
      how4: 'Les organisateurs mettent les chiffres à jour à la main. Chaque modification est une modification publique dans l’historique du site : <a href="{h}" target="_blank" rel="noopener">voir toutes les modifications ↗</a>',
      updated: 'Dernière mise à jour : {d}',
      noscript: 'Cette page a besoin de JavaScript pour dessiner la courbe. Les chiffres sont dans le tableau ci-dessous.'
    }
  };

  function lang() { return window.I18N && window.I18N.lang === 'fr' ? 'fr' : 'en'; }
  function T(k, v) {
    var s = TX[lang()][k]; if (s == null) s = TX.en[k] || k;
    if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function loc() { return lang() === 'fr' ? 'fr-FR' : 'en-GB'; }
  function d(iso) { return new Date(iso + 'T12:00:00'); }
  function fmt(iso, long) {
    return new Intl.DateTimeFormat(loc(), long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' }).format(d(iso));
  }
  function range(a, b) {
    var fa = new Intl.DateTimeFormat(loc(), { day: 'numeric' }).format(d(a));
    return fa + '–' + fmt(b);
  }
  function label(e) { return lang() === 'fr' && e.label_fr ? e.label_fr : e.label; }
  function pct(a, b) {
    var p = Math.round((b / a - 1) * 100);
    return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%';
  }
  function wrap(text, n) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      if ((cur + ' ' + w).trim().length > n && cur) { lines.push(cur); cur = w; } else { cur = (cur + ' ' + w).trim(); }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function chart() {
    var ev = D.events, w = D.window;
    var box = document.getElementById('tr-chart');
    var W = Math.max(320, Math.round(box.clientWidth || 640)), H = W < 480 ? 330 : 380;
    var m = { l: 34, r: 22, t: 34, b: 74 };
    var pw = W - m.l - m.r, ph = H - m.t - m.b, yMax = 22;
    var pts = ev.map(function (e) { return { y: e.attended, e: e }; });
    pts.push({ y: w.helped, win: true });
    var xs = pts.map(function (_, i) { return m.l + 28 + (pw - 56) * i / (pts.length - 1); });
    var Y = function (v) { return m.t + ph - (v / yMax) * ph; };
    var f = W < 480 ? 11 : 12.5, s = '';

    s += '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(T('chart', {
      list: ev.map(function (e) { return fmt(e.date) + ' ' + label(e) + ': ' + e.attended + (e.registered ? ' (' + T('signed', { n: e.registered }) + ')' : ''); })
        .concat([range(w.from, w.to) + ': ' + w.helped]).join('; ')
    })) + '">';
    [0, 5, 10, 15, 20].forEach(function (v) {
      s += '<line class="tr-grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/>';
      s += '<text class="tr-ax" x="' + (m.l - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="' + f + '">' + v + '</text>';
    });
    var last = pts.length - 1;
    s += '<rect class="tr-band" x="' + (xs[last] - 30) + '" y="' + m.t + '" width="60" height="' + ph + '" rx="10"/>';
    // solid line through events, dashed to the new count
    var solid = pts.slice(0, last).map(function (p, i) { return xs[i] + ',' + Y(p.y); }).join(' ');
    s += '<polyline class="tr-line" points="' + solid + '"/>';
    s += '<line class="tr-line tr-dash" x1="' + xs[last - 1] + '" y1="' + Y(pts[last - 1].y) + '" x2="' + xs[last] + '" y2="' + Y(pts[last].y) + '"/>';
    // sign-ups (hollow circle) above the attended point
    pts.forEach(function (p, i) {
      if (p.e && p.e.registered) {
        s += '<line class="tr-reg-line" x1="' + xs[i] + '" x2="' + xs[i] + '" y1="' + (Y(p.y) - 9) + '" y2="' + (Y(p.e.registered) + 9) + '"/>';
        s += '<circle class="tr-reg" cx="' + xs[i] + '" cy="' + Y(p.e.registered) + '" r="8"/>';
        s += '<text class="tr-lab" x="' + xs[i] + '" y="' + (Y(p.e.registered) - 16) + '" text-anchor="middle" font-size="' + (f + 1) + '">' + esc(T('signed', { n: p.e.registered })) + '</text>';
      }
    });
    // growth badges between events
    for (var i = 0; i < last - 1; i++) {
      var a = pts[i].y, b = pts[i + 1].y, mx = (xs[i] + xs[i + 1]) / 2, my = (Y(a) + Y(b)) / 2 - 24, up = b >= a;
      s += '<g><rect class="tr-badge ' + (up ? 'up' : 'down') + '" x="' + (mx - 24) + '" y="' + (my - 12) + '" width="48" height="22" rx="11"/>' +
           '<text class="tr-badget" x="' + mx + '" y="' + (my + 4) + '" text-anchor="middle" font-size="' + (f - 0.5) + '">' + pct(a, b) + '</text></g>';
    }
    // points + values
    pts.forEach(function (p, i) {
      if (p.win) s += '<rect class="tr-dot" x="' + (xs[i] - 8) + '" y="' + (Y(p.y) - 8) + '" width="16" height="16" transform="rotate(45 ' + xs[i] + ' ' + Y(p.y) + ')"/>';
      else s += '<circle class="tr-dot" cx="' + xs[i] + '" cy="' + Y(p.y) + '" r="7"/>';
      var txt = p.win ? String(p.y) : (p.e.registered ? T('came', { n: p.y }) : String(p.y));
      var dy = (p.e && p.e.registered) ? 26 : -14;
      s += '<text class="tr-val" x="' + xs[i] + '" y="' + (Y(p.y) + dy) + '" text-anchor="middle" font-size="' + (f + 3) + '">' + esc(txt) + '</text>';
    });
    // x labels: real dates + event names
    pts.forEach(function (p, i) {
      var lines = [p.win ? range(w.from, w.to) : fmt(p.e.date)].concat(wrap(p.win ? (lang() === 'fr' ? 'personnes aidées' : 'people helped') : label(p.e), W < 480 ? 11 : 16));
      lines.forEach(function (ln, k) {
        s += '<text class="' + (k ? 'tr-ax' : 'tr-date') + '" x="' + xs[i] + '" y="' + (m.t + ph + 22 + k * (f + 3)) + '" text-anchor="middle" font-size="' + f + '">' + esc(ln) + '</text>';
      });
    });
    s += '</svg>';
    box.innerHTML = s;
  }

  function render() {
    var ev = D.events, w = D.window, im = D.impact;
    var big = ev.filter(function (e) { return e.registered; }).pop();
    var html = '' +
      '<section class="page-head"><div class="wrap">' +
        '<p class="eyebrow">' + esc(T('eyebrow')) + '</p>' +
        '<h1>' + T('h1') + '</h1>' +
        '<p class="tr-lede">' + esc(T('lede')) + '</p>' +
      '</div></section>' +
      '<section class="tr-sec"><div class="wrap">' +
        '<div class="tr-card"><div id="tr-chart"></div>' +
          '<ul class="tr-legend">' +
            '<li><span class="k k-att"></span>' + esc(T('legAtt')) + '</li>' +
            '<li><span class="k k-reg"></span>' + esc(T('legReg')) + '</li>' +
            '<li><span class="k k-new"></span>' + esc(T('legNew')) + '</li>' +
          '</ul>' +
          '<p class="tr-note">' + esc(T('toScale')) + '</p></div>' +
        '<div class="tr-kpis">' +
          '<div class="tr-kpi"><b>' + w.helped + '</b><span>' + esc(T('kpiHelped')) + '</span><small>' + esc(T('kpiHelpedSub', { a: w.attended, o: w.opportunities, w: w.activities })) + '</small></div>' +
          (big ? '<div class="tr-kpi"><b>' + big.attended + '</b><span>' + esc(T('kpiCame', { r: big.registered })) + '</span><small>' + esc(T('kpiCameSub', { d: fmt(big.date) })) + '</small></div>' : '') +
          '<div class="tr-kpi"><b>' + im.usefulness + '</b><span>' + esc(T('kpiUse')) + '</span><small>' + esc(T('kpiUseSub', { n: im.testers, s: im.satisfied, m: im.moreInvolved })) + '</small></div>' +
        '</div>' +
        '<h2 class="tr-h2">' + T('tableH') + '</h2>' +
        '<div class="tr-tablewrap"><table class="tr-table"><thead><tr><th scope="col">' + esc(T('colDate')) + '</th><th scope="col">' + esc(T('colWhat')) +
          '</th><th scope="col">' + esc(T('colPeople')) + '</th><th scope="col">' + esc(T('colNote')) + '</th></tr></thead><tbody>' +
          ev.map(function (e, i) {
            var note = e.registered ? T('noteReg', { r: e.registered, a: e.attended }) : T('noteAtt');
            if (i > 0) note += ' · ' + pct(ev[i - 1].attended, e.attended);
            return '<tr><th scope="row">' + esc(fmt(e.date)) + '</th><td>' + esc(label(e)) + '</td><td data-l="' + esc(T('colPeople')) + '">' + e.attended + '</td><td>' + esc(note) + '</td></tr>';
          }).join('') +
          '<tr><th scope="row">' + esc(range(w.from, w.to)) + '</th><td>' + esc(T('winWhat')) + '</td><td data-l="' + esc(T('colPeople')) + '">' + w.helped + '</td><td>' + esc(T('noteWin')) + '</td></tr>' +
        '</tbody></table></div>' +
        '<h2 class="tr-h2">' + T('howH') + '</h2>' +
        '<ul class="tr-how"><li>' + T('how1') + '</li><li>' + T('how2') + '</li><li>' + T('how3') + '</li><li>' + T('how4', { h: esc(D.history) }) + '</li></ul>' +
        '<p class="tr-note">' + esc(T('updated', { d: fmt(D.updated, true) })) + '</p>' +
      '</div></section>';
    root.innerHTML = html;
    document.title = T('title') + ' · aivancity Tech Club';
    chart();
  }

  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (document.getElementById('tr-chart')) chart(); }, 120); });
  window.addEventListener('langchange', render);
  render();
})();
