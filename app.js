/* LukeOptimizer — static site. No changes are made to the visitor's PC. */
(function () {
  'use strict';
  const M = window.LukeModel;
  if (!M) return;
  const doc = document;
  const en = /^en/i.test(doc.documentElement.lang || '');
  const lang = en ? 'en' : 'pt-BR';
  const T = (pt, english) => en ? english : pt;
  const root = en ? '../' : '';
  const assets = root + 'assets/';
  const $ = selector => doc.querySelector(selector);
  const all = selector => Array.from(doc.querySelectorAll(selector));
  const setText = (id, text) => { const element = doc.getElementById(id); if (element) element.textContent = text; };
  const query = text => window.matchMedia ? window.matchMedia(text) : { matches: false, addEventListener() {} };
  const media = query('(max-width: 1000px)');
  const small = query('(max-width: 640px)');
  setText('year', String(new Date().getFullYear()));

  const menu = $('#menu-toggle');
  const nav = $('#main-nav');
  function setMenu(open, returnFocus) {
    if (!menu || !nav) return;
    const expanded = media.matches && open;
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? T('Fechar menu', 'Close menu') : T('Abrir menu', 'Open menu'));
    nav.classList.toggle('is-open', expanded);
    nav.inert = media.matches && !expanded;
    if (media.matches && !expanded) nav.setAttribute('aria-hidden', 'true');
    else nav.removeAttribute('aria-hidden');
    if (returnFocus) menu.focus({ preventScroll: true });
  }
  if (menu && nav) {
    menu.hidden = false;
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    doc.addEventListener('click', event => {
      if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
    });
    doc.addEventListener('focusin', event => {
      if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
    });
    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false, true);
      }
    });
    if (media.addEventListener) media.addEventListener('change', () => setMenu(false));
    else if (media.addListener) media.addListener(() => setMenu(false));
    setMenu(false);
  }
  // O interruptor do topo é do prova.js. Se ele não carregou, os dois lados ficam à vista.
  const flip = doc.getElementById('virada');
  if (flip && flip.dataset && !flip.dataset.state) flip.dataset.state = 'on';

  // Telas do app: no celular, a imagem é um recorte que dá para ler; ampliar abre sempre a tela inteira.
  const image = $('#hero-image');
  const source = $('#hero-source');
  const tabs = all('[data-shot]');
  let shotRequest = 0;
  let shown = tabs[0] || null;
  const shotUrl = tab => (small.matches && tab.dataset.imageSmall) || tab.dataset.image;
  function applyShot(tab) {
    if (!image || !tabs.includes(tab)) return;
    const current = ++shotRequest;
    image.setAttribute('aria-busy', 'true');
    const install = () => {
      if (current !== shotRequest) return;
      if (source && tab.dataset.imageSmall) source.srcset = tab.dataset.imageSmall;
      image.src = tab.dataset.image;
      image.alt = tab.dataset.alt;
      shown = tab;
      tabs.forEach(button => {
        const active = button === tab;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      const panel = $('#screen-panel');
      if (panel) panel.setAttribute('aria-labelledby', tab.id);
      setText('shot-caption', tab.dataset.caption);
      image.setAttribute('aria-busy', 'false');
    };
    if (tab === shown && image.complete && image.naturalWidth) {
      install();
      return;
    }
    const preload = new Image();
    preload.onload = install;
    preload.onerror = () => {
      if (current !== shotRequest) return;
      image.setAttribute('aria-busy', 'false');
      setText('shot-caption', T('Não foi possível abrir esta tela. Tente outra opção.', 'This screen could not be loaded. Try another option.'));
    };
    preload.src = shotUrl(tab);
  }
  tabs.forEach((tab, index) => {
    tab.disabled = false;
    tab.addEventListener('click', () => applyShot(tab));
    tab.addEventListener('keydown', event => {
      const next = M.nextIndex(index, event.key, tabs.length);
      if (next === null) return;
      event.preventDefault();
      applyShot(tabs[next]);
      tabs[next].focus();
    });
  });
  all('[data-go-shot]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const tab = tabs.find(t => t.dataset.shot === button.dataset.goShot);
      if (!tab) return;
      applyShot(tab);
      const target = $('#aplicativo');
      if (target) target.scrollIntoView({ block: 'start', behavior: 'auto' });
      tab.focus({ preventScroll: true });
    });
  });
  // As três partes dos 100 ajustes viram abas. Sem JavaScript, são três blocos seguidos e cada número leva ao seu.
  const partTabs = all('[data-part-tabs] a');
  const partPanels = partTabs.map(tab => doc.getElementById((tab.getAttribute('href') || '').slice(1)));
  if (partTabs.length > 1 && partPanels.every(Boolean)) {
    const list = partTabs[0].parentElement;
    const showPart = index => partTabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      partPanels[i].hidden = i !== index;
    });
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', T('As três partes dos 100 ajustes', 'The three parts of the 100 settings'));
    list.parentElement.classList.add('is-tabs');
    partTabs.forEach((tab, index) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', partPanels[index].id);
      partPanels[index].setAttribute('role', 'tabpanel');
      partPanels[index].setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', event => { event.preventDefault(); showPart(index); });
      tab.addEventListener('keydown', event => {
        if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); showPart(index); return; }
        const next = M.nextIndex(index, event.key, partTabs.length);
        if (next === null) return;
        event.preventDefault();
        showPart(next);
        partTabs[next].focus();
      });
    });
    showPart(0);
  }

  // Botões que acompanham a rolagem: a barra de compra do celular (o CSS só a mostra até 800 px)
  // aparece quando nenhum ponto de compra está à vista (os botões do topo, o cartão de preço e o
  // fecho), e o botão flutuante do WhatsApp (só no computador) quando nenhum outro botão do
  // WhatsApp está à vista. Sem esses pontos (página de novidades), ficam sempre à vista. Sem
  // IntersectionObserver, a barra não aparece e o botão flutuante fica sempre à vista.
  function watchSpots(selector, onChange) {
    const spots = all(selector);
    if (!spots.length) { onChange(true); return; }
    const inView = new Set();
    const observer = new window.IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) inView.add(entry.target); else inView.delete(entry.target); });
      onChange(inView.size === 0);
    });
    spots.forEach(spot => observer.observe(spot));
  }
  if (typeof window.IntersectionObserver === 'function') {
    const html = doc.documentElement;
    const buyBar = $('#buy-bar');
    if (buyBar) {
      buyBar.hidden = false;
      html.classList.add('buy-watch');
      watchSpots('[data-buy-spot]', away => buyBar.classList.toggle('is-visible', away));
    }
    if ($('.whats-float')) {
      html.classList.add('whats-watch');
      watchSpots('[data-whats-spot]', away => html.classList.toggle('whats-away', away));
    }
  }

  const dialogTriggers = new Map();
  function openDialog(dialog, trigger) {
    if (!dialog || typeof dialog.showModal !== 'function' || dialog.open) return;
    dialogTriggers.set(dialog, trigger);
    dialog.showModal();
    doc.body.classList.add('dialog-open');
  }
  all('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      if (!doc.querySelector('dialog[open]')) doc.body.classList.remove('dialog-open');
      const trigger = dialogTriggers.get(dialog);
      if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
      dialogTriggers.delete(dialog);
    });
  });
  const zoom = $('#zoom-dialog');
  all('[data-zoom-open]').forEach(button => {
    if (!zoom || typeof zoom.showModal !== 'function' || !image) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      const target = $('#zoom-image');
      if (!target) return;
      target.src = shown ? shown.dataset.image : image.src;
      target.alt = image.alt;
      openDialog(zoom, button);
    });
  });

  // Doação por Pix (MisticPay) de R$ 2 a R$ 50. Quem gera o Pix é o servidor de doação
  // (servidor-doacao/worker.js, na Cloudflare), que guarda a chave da MisticPay; o site manda
  // só valor, nome e CPF e mostra o QR. Sem o endereço em data-doacao-api, a seção fica escondida.
  const pixCode = doc.getElementById('pix-code');
  if (pixCode) pixCode.addEventListener('focus', () => pixCode.select());
  const donate = $('#apoiar');
  const donateApi = donate ? (donate.dataset.doacaoApi || '').trim().replace(/\/+$/, '') : '';
  const money = new Intl.NumberFormat(lang, { style: 'currency', currency: 'BRL' });
  const cpfDigits = value => String(value || '').replace(/\D/g, '');
  const cpfOk = cpf => {
    if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
    const digit = n => { let sum = 0; for (let i = 0; i < n; i++) sum += Number(cpf[i]) * (n + 1 - i); const rest = (sum * 10) % 11; return rest === 10 ? 0 : rest; };
    return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
  };
  if (donate && /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(donateApi) && typeof window.fetch === 'function') {
    donate.hidden = false;
    all('[data-pix-link]').forEach(link => { link.hidden = false; });
    const form = $('#donate-form');
    const range = $('#pix-range');
    const submit = $('#donate-submit');
    const result = $('#donate-result');
    const error = $('#donate-error');
    const qrBox = $('#donate-qr-box');
    const qr = $('#pix-qr');
    const nameInput = $('#donate-name');
    const cpfInput = $('#donate-cpf');
    let amount = 10, busy = false;
    const setAmount = value => {
      amount = Math.min(50, Math.max(2, Math.round(Number(value)) || 10));
      const label = money.format(amount);
      setText('pix-value', label);
      range.value = String(amount);
      range.setAttribute('aria-valuetext', label);
      submit.textContent = T('Gerar Pix de ', 'Create ') + label + T('', ' Pix');
      all('[data-pix-value]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.pixValue) === amount)));
    };
    const showError = text => { error.textContent = text; error.hidden = !text; };
    // O-02: a consulta do pagamento é do modelo (LukeModel.donationPoller): em sequência e com
    // número de geração. Antes era um setInterval: a resposta lenta de um Pix antigo podia parar a
    // consulta do Pix novo e pôr a confirmação errada na tela, e duas consultas podiam se sobrepor.
    let poller = null;
    const stopPoll = () => { if (poller) poller.stop(); };
    // Depois de confirmado, o código e o botão de copiar saem da tela: não há mais o que pagar.
    const showPayment = visible => {
      pixCode.hidden = !visible;
      all('label[for="pix-code"], [data-copy-pix]').forEach(element => { element.hidden = !visible || (element.matches('[data-copy-pix]') && !(navigator.clipboard && window.isSecureContext)); });
    };
    range.addEventListener('input', () => setAmount(range.value));
    nameInput.addEventListener('input', () => showError(''));
    all('[data-pix-value]').forEach(button => button.addEventListener('click', () => setAmount(button.dataset.pixValue)));
    cpfInput.addEventListener('input', () => {
      showError('');
      const digits = cpfDigits(cpfInput.value).slice(0, 11);
      cpfInput.value = digits.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
    });
    // A promessa devolvida tem .abort(), para a consulta em andamento poder ser cancelada.
    const request = (path, options) => {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = window.setTimeout(() => { if (controller) controller.abort(); }, 15000);
      const answer = (async () => {
        try {
          const response = await window.fetch(donateApi + path, { credentials: 'omit', cache: 'no-store', ...(options || {}), ...(controller ? { signal: controller.signal } : {}) });
          let data = null;
          try { data = await response.json(); } catch { data = null; }
          return { status: response.status, data };
        } finally { window.clearTimeout(timer); }
      })();
      answer.abort = () => { if (controller) controller.abort(); };
      return answer;
    };
    poller = M.donationPoller({
      interval: 5000,
      limit: 20 * 60 * 1000,
      now: () => Date.now(),
      schedule: (fn, ms) => window.setTimeout(fn, ms),
      cancel: id => window.clearTimeout(id),
      // O token de consulta veio na criação: o servidor só responde por uma doação que ele criou.
      check: session => {
        const pending = request('/doar/' + session.id + '?c=' + encodeURIComponent(session.token));
        const state = pending.then(check => check.data && check.data.estado);
        state.abort = pending.abort;
        return state;
      },
      onTimeout: () => setText('donate-status', T('Ainda não vimos o pagamento. Se você já pagou, está tudo certo: obrigado!', 'We have not seen the payment yet. If you already paid, all is well: thank you!')),
      onFinal: (session, state) => {
        if (state === 'COMPLETO') {
          qrBox.hidden = true;
          showPayment(false);
          setText('donate-status', T('Obrigado pelo apoio! Sua doação foi confirmada.', 'Thank you for your support! Your donation was confirmed.'));
        } else setText('donate-status', T('Este Pix foi cancelado ou expirou. Você pode gerar outro.', 'This Pix was cancelled or expired. You can create another one.'));
      }
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy) return;
      const name = nameInput.value.replace(/\s+/g, ' ').trim();
      const cpf = cpfDigits(cpfInput.value);
      if (name.length < 3) { showError(T('Escreva seu nome como está no banco.', 'Enter your name as registered at your bank.')); nameInput.focus(); return; }
      if (!cpfOk(cpf)) { showError(T('Confira o CPF: ele não parece válido.', 'Check the CPF: it does not look valid.')); cpfInput.focus(); return; }
      showError('');
      busy = true; submit.disabled = true;
      const label = submit.textContent;
      submit.textContent = T('Gerando o Pix…', 'Creating the Pix…');
      try {
        const answer = await request('/doar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor: amount, nome: name, cpf }) });
        const data = answer.data || {};
        if (answer.status !== 200 || typeof data.pix !== 'string' || !data.pix.startsWith('000201') || !/^[0-9a-f-]{36}$/.test(data.id || '') || !/^[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43}$/.test(data.consulta || '')) {
          const reasons = {
            cpf: T('Confira o CPF: ele não parece válido.', 'Check the CPF: it does not look valid.'),
            nome: T('Escreva seu nome como está no banco.', 'Enter your name as registered at your bank.'),
            limite: T('Muitas tentativas seguidas. Espere alguns minutos e tente de novo.', 'Too many attempts. Wait a few minutes and try again.')
          };
          showError(reasons[data.erro] || T('Não foi possível gerar o Pix agora. Tente de novo em alguns minutos.', 'The Pix could not be created right now. Try again in a few minutes.'));
          return;
        }
        pixCode.value = data.pix;
        const validQr = typeof data.qr === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(data.qr);
        qrBox.hidden = !validQr;
        if (validQr) { qr.src = data.qr; qr.alt = T('QR code do Pix de ', 'Pix QR code for ') + money.format(amount); }
        setText('donate-paid-value', money.format(amount));
        setText('donate-status', T('Aguardando o pagamento… esta tela atualiza sozinha.', 'Waiting for payment… this screen updates by itself.'));
        showPayment(true);
        form.hidden = true; result.hidden = false;
        result.scrollIntoView({ block: 'nearest' });
        poller.start({ id: data.id, token: data.consulta });
      } catch {
        showError(T('Não foi possível gerar o Pix agora. Tente de novo em alguns minutos.', 'The Pix could not be created right now. Try again in a few minutes.'));
      } finally {
        busy = false; submit.disabled = false;
        if (submit.textContent === T('Gerando o Pix…', 'Creating the Pix…')) submit.textContent = label;
      }
    });
    $('#donate-again').addEventListener('click', () => {
      stopPoll();
      result.hidden = true; form.hidden = false;
      pixCode.value = ''; qr.removeAttribute('src');
      setAmount(amount);
      nameInput.focus();
    });
    setAmount(10);

    // Aviso antes de baixar: pergunta uma vez por navegador se a pessoa quer ajudar o projeto.
    // Os dois botões baixam o app; fechar o aviso não baixa, e o próximo clique baixa direto.
    const prompt = $('#donate-dialog');
    const seenKey = 'luke-aviso-doacao';
    let seenNow = false, pendingUrl = '';
    const seen = () => { if (seenNow) return true; try { return window.localStorage.getItem(seenKey) === '1'; } catch { return false; } };
    const markSeen = () => { seenNow = true; try { window.localStorage.setItem(seenKey, '1'); } catch { /* Sem armazenamento: vale só nesta visita. */ } };
    if (prompt && typeof prompt.showModal === 'function') {
      all('[data-release-download]').forEach(link => link.addEventListener('click', event => {
        if (seen() || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        pendingUrl = link.href;
        markSeen();
        openDialog(prompt, link);
      }));
      all('[data-download-choice]').forEach(button => button.addEventListener('click', () => {
        const url = pendingUrl;
        pendingUrl = '';
        if (button.dataset.downloadChoice === 'ajudar') {
          // Roda depois do fechamento comum (que devolve o foco ao botão de baixar).
          prompt.addEventListener('close', () => {
            donate.scrollIntoView({ block: 'start' });
            nameInput.focus({ preventScroll: true });
          }, { once: true });
        }
        prompt.close();
        if (url) window.location.href = url;
      }));
    }
  }
  all('[data-copy-pix]').forEach(button => {
    if (!pixCode || !navigator.clipboard || !window.isSecureContext) return;
    button.hidden = false;
    const label = button.textContent;
    let timer;
    button.addEventListener('click', () => {
      const done = text => {
        button.textContent = text;
        setText('pix-status', text);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { button.textContent = label; }, 2500);
      };
      navigator.clipboard.writeText(pixCode.value.trim())
        .then(() => done(T('Código Pix copiado', 'Pix code copied')))
        .catch(() => { pixCode.focus(); done(T('Selecionado: copie com Ctrl+C', 'Selected: copy with Ctrl+C')); });
    });
  });

  async function fetchJson(url) {
    if (typeof window.fetch !== 'function') throw new Error('Fetch unavailable');
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timeout;
    try {
      const request = window.fetch(url, { credentials: 'omit', cache: 'no-store', ...(controller ? { signal: controller.signal } : {}) })
        .then(response => { if (!response.ok) throw new Error('Public data unavailable'); return response.json(); });
      const deadline = new Promise((_, reject) => {
        timeout = window.setTimeout(() => { if (controller) controller.abort(); reject(new Error('Request timeout')); }, 5000);
      });
      return await Promise.race([request, deadline]);
    } finally { if (timeout) window.clearTimeout(timeout); }
  }
  // Everything below is static: the site works with no server behind it.
  // releases.json lists the versions; atualizacao.json (the signed notice the app
  // reads) gives the current version, the download link and the SHA256.
  let releasesPromise;
  function getReleases(force) {
    if (force) releasesPromise = null;
    if (!releasesPromise) releasesPromise = (async () => {
      const data = await fetchJson(assets + 'releases.json');
      const versions = M.validNews(data, lang);
      if (!versions.length) throw new Error('No releases');
      // Paid releases have no public download URL. The dated news is already sorted.
      return { versions, current: M.latest(data, lang) || versions[0] };
    })();
    return releasesPromise;
  }
  fetchJson(root + 'atualizacao.json').then(M.validUpdate).then(info => {
    if (!info) return;
    all('[data-published-version]').forEach(label => { label.textContent = info.version; });
    if (info.url) all('[data-release-download]').forEach(link => { link.href = info.url; });
    all('[data-release-sha]').forEach(code => { code.textContent = info.sha256; });
    all('[data-release-sha-row]').forEach(row => { row.hidden = false; });
  }).catch(() => { /* The version written in the page remains. */ });

  // Plans: read from the store itself, so a price changed in the panel shows here too. Without the
  // server (or with an odd reply) the list written in the page stays. Each card opens the store with
  // its plan already chosen (?plano=); the store ignores a plan that is no longer on sale.
  const SHOP = 'https://licencas.lukeoptimizer.online/comprar';
  const plansList = $('[data-plans]');
  const plansFrom = all('[data-plans-from]');
  const node = (tag, className, text) => {
    const element = doc.createElement(tag);
    if (className) element.className = className;
    if (text != null) element.textContent = text;
    return element;
  };
  function planCard(plan) {
    const row = node('li', plan.tag ? 'is-best' : '');
    const card = node('a', 'plan');
    card.href = SHOP + (plan.code ? '?plano=' + plan.code : '');
    const name = node('span', 'plan-name');
    name.append(node('b', '', plan.label));
    if (plan.tag) name.append(node('em', 'plan-tag', plan.tag));
    card.append(name, node('strong', '', plan.price), node('small', 'plan-note', plan.note));
    if (plan.save) card.append(node('small', 'plan-save', plan.save));
    card.append(node('span', 'plan-go', T('Comprar', 'Buy')));
    row.append(card);
    return row;
  }
  if (plansList || plansFrom.length) {
    fetchJson('https://licencas.lukeoptimizer.online/api/v2/ofertas').then(data => M.validPlans(data, lang)).then(plans => {
      if (!plans) return;
      if (!plans.length) {
        if (plansList) plansList.replaceChildren(node('li', 'plans-closed', T('As vendas estão fechadas no momento. Fale com o vendedor no WhatsApp.', 'Sales are closed right now. Talk to the seller on WhatsApp.')));
        // Sem venda, some também o resto da frase ("no Pix, chave na hora").
        plansFrom.forEach(label => { label.textContent = T('Vendas fechadas no momento.', 'Sales are closed right now.'); label.parentElement.replaceChildren(label); });
        return;
      }
      if (plansList) plansList.replaceChildren(...plans.map(planCard));
      plansFrom.forEach(label => { label.textContent = T('A partir de ', 'From ') + plans[0].price; });
    }).catch(() => { /* The plans written in the page remain. */ });
  }

  const news = $('#news-list');
  const newsRetry = $('#news-retry');
  if (news) {
    let newsRequest = 0;
    let rendered = false;
    const fmt = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long', day: 'numeric' });
    async function loadNews(force) {
      const ticket = ++newsRequest;
      news.setAttribute('aria-busy', 'true');
      if (newsRetry) newsRetry.disabled = true;
      try {
        const result = await getReleases(force);
        if (ticket !== newsRequest) return;
        const current = result.current;
        const ordered = current ? [current, ...result.versions.filter(version => version.version !== current.version)] : result.versions;
        // Só a versão mais nova já vem aberta; as anteriores abrem com um clique.
        const entries = ordered.map((version, index) => {
          const isCurrent = !!current && version.version === current.version;
          const open = index === 0;
          const entry = node(open ? 'article' : 'details', open ? 'news-item' : 'news-old');
          const heading = node(open ? 'header' : 'summary');
          const time = node('time', '', fmt.format(new Date(version.timestamp * 1000)));
          time.dateTime = new Date(version.timestamp * 1000).toISOString();
          heading.append(node(open ? 'h2' : 'h3', '', 'LukeOptimizer ' + version.version), time);
          if (isCurrent) heading.append(node('span', 'news-tag', T('Versão atual', 'Current version')));
          const ul = node('ul');
          const summary = [];
          // Linha curta sem pontuação final é o subtítulo de um grupo de notas (por exemplo "Menu").
          // Só vale quando a versão tem dois ou mais desses subtítulos; senão a linha é um item comum.
          const short = line => line.length <= 48 && !/[.:;!?)"”]$/.test(line);
          const lines = version.notes.split(/\r?\n/).map(line => line.replace(/^[•\-\s]+/, '').trim())
            .filter(line => line && line !== 'LukeOptimizer ' + version.version).slice(0, 40);
          const grouped = lines.filter(short).length >= 2;
          const group = line => grouped && short(line);
          lines.forEach(line => {
            if (line.startsWith('LukeOptimizer ' + version.version + ' ')) { summary.push(node(open ? 'p' : 'span', 'news-summary', line.slice(('LukeOptimizer ' + version.version).length).replace(/^[\s—–-]+/, '').replace(/^./, c => c.toUpperCase()))); return; }
            ul.append(node('li', group(line) ? 'news-group' : '', line));
          });
          // The paid edition is downloaded from the order page after payment, not from here.
          if (open) entry.append(heading, ...summary, ul);
          else { heading.append(...summary); entry.append(heading, ul); }
          return entry;
        });
        if (entries.length > 1) entries.splice(1, 0, node('h2', 'news-before', T('Versões anteriores', 'Previous releases')));
        news.replaceChildren(...entries);
        rendered = true;
        if (newsRetry) newsRetry.hidden = true;
      } catch {
        if (ticket !== newsRequest) return;
        if (!rendered) {
          const failure = node('p', 'news-empty', T('Não foi possível carregar as novidades. Você pode tentar novamente.', 'Release notes could not be loaded. You can try again.'));
          failure.setAttribute('role', 'alert');
          news.replaceChildren(failure);
        }
        if (newsRetry) newsRetry.hidden = false;
      } finally {
        if (ticket === newsRequest) {
          news.setAttribute('aria-busy', 'false');
          if (newsRetry) newsRetry.disabled = false;
        }
      }
    }
    if (newsRetry) newsRetry.addEventListener('click', () => loadNews(true));
    loadNews(false);
  }
})();

