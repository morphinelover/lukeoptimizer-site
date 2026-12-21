/* Pure presentation model. Never starts downloads or changes the visitor's PC. */
(function (root, factory) {
  'use strict';
  var model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else if (root) root.LukeModel = model;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function english(lang) { return typeof lang === 'string' && /^en(?:-|$)/i.test(lang); }
  function nextIndex(index, key, count) {
    if (!Number.isInteger(count) || count < 1) return null;
    var current = Number.isInteger(index) && index >= 0 && index < count ? index : 0;
    if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1) % count;
    if (key === 'ArrowLeft' || key === 'ArrowUp') return (current + count - 1) % count;
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    return null;
  }

  function officialUrl(value) {
    // URL.port normalizes :443 to an empty string. Check the original authority
    // first, so explicit ports, credentials and backslash normalization fail.
    if (typeof value !== 'string' || value.length > 4096
      || /[\\\u0000- \u007f]/.test(value)
      || !/^https:\/\/lukeoptimizer\.online(?=\/|[?#]|$)/i.test(value)) return null;
    try {
      var url = new URL(value);
      return url.protocol === 'https:' && url.hostname === 'lukeoptimizer.online'
        && !url.port && !url.username && !url.password ? url.href : null;
    } catch (error) { return null; }
  }
  // The download must be an .exe in /downloads/ of the official site.
  function downloadUrl(value) {
    var url = officialUrl(value);
    return url && /^https:\/\/lukeoptimizer\.online\/downloads\/[A-Za-z0-9._-]+\.exe$/.test(url) ? url : null;
  }

  function localizedNotes(item, lang) {
    if (english(lang) && typeof item.notas_en === 'string' && item.notas_en.trim()) return item.notas_en;
    return item.notas;
  }
  function validNews(data, lang) {
    if (!data || !Array.isArray(data.versoes)) return [];
    return data.versoes.filter(function (item) {
      return item && typeof item.versao === 'string' && item.versao.length <= 80
        && item.versao.trim() === item.versao
        && /^v?\d+\.\d+(?:\.\d+)?(?:[-+][a-z\d.-]+)?$/i.test(item.versao)
        && typeof item.publicada_em === 'number' && Number.isFinite(item.publicada_em)
        && item.publicada_em > 0 && item.publicada_em * 1000 <= 8640000000000000
        && typeof item.notas === 'string';
    }).map(function (item) {
      // Notes are plain text. Callers must render them with textContent.
      return {
        version: item.versao,
        timestamp: item.publicada_em,
        notes: localizedNotes(item, lang).slice(0, 12000),
        url: downloadUrl(item.url)
      };
    }).sort(function (a, b) { return b.timestamp - a.timestamp; }).slice(0, 30);
  }
  function latest(data, lang) {
    if (!data || !Array.isArray(data.versoes)) return null;
    // The file's original order identifies the current release: only it carries
    // the download link. History is sorted by date separately.
    for (var index = 0; index < data.versoes.length; index++) {
      var releases = validNews({ versoes: [data.versoes[index]] }, lang);
      if (releases.length && releases[0].url) return releases[0];
    }
    return null;
  }
  // atualizacao.json is the signed update notice the app reads. The site only uses
  // its readable copy ("leia") to show the version and the SHA256; the app checks the
  // signature itself before offering anything. The paid exe is served by the license
  // server only (after payment), so its address is not a site link: url is then null.
  function validUpdate(data) {
    var info = data && data.formato === 'luke-atualizacao' ? data.leia : null;
    if (!info || typeof info.versao !== 'string' || !/^\d{1,4}(?:\.\d{1,4}){1,3}$/.test(info.versao)) return null;
    if (typeof info.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(info.sha256)) return null;
    return { version: info.versao, url: downloadUrl(info.url), sha256: info.sha256 };
  }
  // Consulta do estado de UMA doação por vez (O-02). Regras:
  //  - cada sessão (start) recebe um número de geração; parar ou começar outra sessão avança o
  //    número, e qualquer resposta de uma geração antiga é descartada, sem tocar na tela nova;
  //  - as consultas são em sequência: a próxima só é marcada depois que a anterior terminou
  //    (nunca duas ao mesmo tempo, mesmo que uma resposta demore mais que o intervalo);
  //  - parar cancela o pedido em andamento, quando o pedido sabe ser cancelado.
  // options: check(session) → Promise<estado> (pode ter .abort()), schedule(fn, ms) → id,
  // cancel(id), now(), interval, limit, onFinal(session, estado), onTimeout(session).
  function donationPoller(options) {
    var generation = 0, timer = null, pending = null, running = false;
    function stop() {
      generation += 1; running = false;
      if (timer !== null) { options.cancel(timer); timer = null; }
      if (pending && typeof pending.abort === 'function') { try { pending.abort(); } catch (error) { /* já terminou */ } }
      pending = null;
    }
    function start(session) {
      stop();
      var mine = generation, started = options.now();
      running = true;
      function later() { timer = options.schedule(run, options.interval); }
      function run() {
        timer = null;
        if (mine !== generation) return;
        if (options.now() - started > options.limit) { generation += 1; running = false; options.onTimeout(session); return; }
        var request = options.check(session);
        pending = request;
        request.then(function (state) {
          if (mine !== generation) return;
          pending = null;
          if (state === 'COMPLETO' || state === 'FALHA' || state === 'CANCELADO') { generation += 1; running = false; options.onFinal(session, state); return; }
          later();
        }, function () {
          if (mine !== generation) return;
          pending = null; later();
        });
      }
      later();
      return mine;
    }
    return { start: start, stop: stop, running: function () { return running; }, busy: function () { return pending !== null; } };
  }

  // Plans from the store (GET /api/v2/ofertas on the license server). The label comes from the
  // term, not from the name typed in the panel, so both languages read the same; the per-month
  // figure is only the store's price divided, and the saving compares it with the 1-month plan on
  // sale (same rule as the store: whole months only, rounded down). code opens the store with the
  // plan already chosen. null: unusable reply (keep the static list); []: sales closed; otherwise
  // the plans, cheapest first.
  var UNITS = {
    minutos: ['minuto', 'minutos', 'minute', 'minutes'], horas: ['hora', 'horas', 'hour', 'hours'],
    dias: ['dia', 'dias', 'day', 'days'], meses: ['mês', 'meses', 'month', 'months'], anos: ['ano', 'anos', 'year', 'years']
  };
  function money(cents, lang) {
    var text = (cents / 100).toFixed(2);
    return english(lang) ? 'R$' + text : 'R$ ' + text.replace('.', ',');
  }
  function validPlans(data, lang) {
    if (!data || typeof data !== 'object' || typeof data.ativo !== 'boolean' || !Array.isArray(data.ofertas)) return null;
    if (!data.ativo) return [];
    var en = english(lang), plans = [], single = null, best = null, compared = 0;
    data.ofertas.slice(0, 20).forEach(function (offer) {
      if (!offer || typeof offer !== 'object' || offer.moeda !== 'BRL' || !Number.isInteger(offer.centavos)
        || offer.centavos < 100 || offer.centavos > 10000000) return;
      var term = offer.duracao, label, note, months = 0;
      if (term === null) {
        label = en ? 'Lifetime' : 'Vitalício';
        note = en ? 'pay once, never renew' : 'paga uma vez e não renova';
      } else if (term && typeof term === 'object' && Object.prototype.hasOwnProperty.call(UNITS, term.unidade)
        && Number.isInteger(term.quantidade) && term.quantidade >= 1 && term.quantidade <= 43200) {
        var words = UNITS[term.unidade], one = term.quantidade === 1;
        label = term.quantidade + ' ' + words[(en ? 2 : 0) + (one ? 0 : 1)];
        months = term.unidade === 'meses' ? term.quantidade : term.unidade === 'anos' ? term.quantidade * 12 : 0;
        note = months === 1 ? (en ? 'to pay month by month' : 'para pagar mês a mês')
          : term.unidade === 'dias' ? (en ? 'to get to know the app' : 'para conhecer o app') : (en ? 'to try it out' : 'para experimentar');
      } else return;
      plans.push({
        code: typeof offer.codigo === 'string' && /^[a-z0-9][a-z0-9-]{1,39}$/.test(offer.codigo) ? offer.codigo : '',
        label: label, price: money(offer.centavos, lang), cents: offer.centavos,
        month: months >= 2 ? Math.round(offer.centavos / months) : null, note: note, save: '', tag: ''
      });
      if (months === 1 && (single === null || offer.centavos < single)) single = offer.centavos;
    });
    plans.forEach(function (plan) {
      if (plan.month === null) return;
      compared += 1;
      plan.note = money(plan.month, lang) + (en ? ' a month' : ' por mês');
      var percent = single === null ? 0 : Math.floor((1 - plan.month / single) * 100);
      if (percent >= 1) plan.save = (en ? 'save ' : 'economia de ') + percent + '%';
      if (best === null || plan.month < best.month) best = plan;
    });
    if (best && (compared >= 2 || (single !== null && best.month < single))) best.tag = en ? 'Lowest price per month' : 'Menor preço por mês';
    plans.sort(function (a, b) { return a.cents - b.cents; });
    return plans;
  }

  // Images per second the browser gets from the monitor, from requestAnimationFrame timestamps (ms).
  // The median gap throws away dropped frames and pauses; the rest is averaged and, when it is
  // within 3.5% of a rate monitors are sold with (59.94 → 60, 143.9 → 144), that rate is used.
  var RATES = [24, 25, 30, 48, 50, 60, 72, 75, 85, 90, 100, 120, 144, 160, 165, 170, 175, 180, 200, 240, 280, 300, 360, 390, 480, 500, 540];
  function refreshRate(stamps) {
    if (!Array.isArray(stamps)) return 0;
    var gaps = [];
    for (var i = 1; i < stamps.length; i++) if (stamps[i] - stamps[i - 1] > 0) gaps.push(stamps[i] - stamps[i - 1]);
    if (gaps.length < 10) return 0;
    var sorted = gaps.slice().sort(function (a, b) { return a - b; }), middle = sorted[sorted.length >> 1];
    var near = gaps.filter(function (gap) { return Math.abs(gap - middle) <= middle * 0.25; });
    var value = 1000 * near.length / near.reduce(function (sum, gap) { return sum + gap; }, 0);
    var known = RATES.reduce(function (best, rate) { return Math.abs(rate - value) < Math.abs(best - value) ? rate : best; });
    return Math.abs(known - value) <= known * 0.035 ? known : Math.round(value);
  }

  return Object.freeze({
    nextIndex: nextIndex,
    validPlans: validPlans,
    refreshRate: refreshRate,
    validNews: validNews,
    latest: latest,
    validUpdate: validUpdate,
    donationPoller: donationPoller
  });
}));
