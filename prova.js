/* LukeOptimizer — a prova na página inicial: o interruptor do topo (o Windows de fábrica e o Windows com o app)
   e os três testes que rodam no navegador (Hz do monitor, espera dos menus e atalho do Shift). Só mexe nesta
   página: nada é instalado, guardado nem enviado. Sem este arquivo, os dois lados do interruptor ficam à vista. */
(function () {
  'use strict';
  const doc = document;
  const $ = selector => doc.querySelector(selector);
  const en = /^en/i.test(doc.documentElement.lang || '');
  const T = (pt, english) => en ? english : pt;
  const M = window.LukeModel;
  const calm = !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = () => window.performance && window.performance.now ? window.performance.now() : Date.now();
  // Roda uma vez, quando o elemento aparece na tela. O que o CSS esconde (os testes do PC no celular) nunca roda.
  function whenSeen(element, part, action) {
    if (typeof window.IntersectionObserver !== 'function') { action(); return; }
    const observer = new window.IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      action();
    }, { threshold: part });
    observer.observe(element);
  }

  // O interruptor: nasce desligado (o Windows de fábrica) e liga uma vez sozinho, a não ser que a pessoa mexa antes.
  // Com "reduzir movimento" no sistema, já nasce ligado e só muda no clique.
  const flip = $('#virada');
  const flipSwitch = flip && flip.querySelector('.flip-switch');
  if (flipSwitch) {
    const TOTAL = 100, TIME = 1100;
    const count = flip.querySelector('[data-flip-count]');
    const status = flip.querySelector('[data-flip-status]');
    const meter = flip.querySelector('.flip-meter i');
    const words = {
      off: T('Assim o Windows sai de fábrica.', 'This is how Windows ships.'),
      on: T('Aplicados e conferidos um a um.', 'Applied and checked one by one.'),
      undone: T('Desfeito. Cada valor voltou a ser o de antes.', 'Undone. Every value went back to what it was.')
    };
    let shown = TOTAL, frame = 0, touched = false;
    const paint = value => {
      shown = value;
      count.textContent = String(value);
      if (meter) meter.style.setProperty('--p', value + '%');
    };
    const countTo = (goal, animated) => {
      window.cancelAnimationFrame(frame);
      if (!animated) { paint(goal); return; }
      const from = shown, start = now();
      const step = () => {
        const part = Math.min(1, (now() - start) / TIME);
        paint(Math.round(from + (goal - from) * part));
        if (part < 1) frame = window.requestAnimationFrame(step);
      };
      frame = window.requestAnimationFrame(step);
    };
    const set = (on, animated, text) => {
      flip.dataset.state = on ? 'on' : 'off';
      flipSwitch.setAttribute('aria-checked', String(on));
      status.textContent = text;
      countTo(on ? TOTAL : 0, animated);
    };
    flipSwitch.hidden = false;
    flipSwitch.addEventListener('click', () => {
      touched = true;
      const on = flip.dataset.state !== 'on';
      set(on, !calm, on ? words.on : words.undone);
    });
    if (calm) set(true, false, words.on);
    else {
      set(false, false, words.off);
      whenSeen(flip, .35, () => window.setTimeout(() => { if (!touched) set(true, true, words.on); }, 1000));
    }
  }

  // Teste 1: quantas imagens por segundo o navegador recebe do monitor, contadas por 1,3 s (LukeModel.refreshRate).
  const hzValue = $('#hz-value');
  if (hzValue && M && typeof window.requestAnimationFrame === 'function') {
    const card = hzValue.closest('.test');
    const text = $('#hz-text');
    const again = $('#hz-again');
    const trail = (element, hz) => {
      const dots = Math.max(2, Math.round(hz / 10));
      element.replaceChildren(...Array.from({ length: dots }, () => doc.createElement('b')));
      element.style.setProperty('--ponto', Math.max(3, Math.min(9, Math.floor(190 / dots))) + 'px');
    };
    const advice = hz => {
      if (hz < 50) return T('O navegador está recebendo só ' + hz + ' imagens por segundo. Notebook na bateria costuma fazer isso: ligue na tomada e meça de novo.',
        'The browser is only getting ' + hz + ' images per second. Laptops on battery often do this: plug it in and measure again.');
      if (hz < 65) return T('Seu monitor é de 120, 144 ou 165 Hz? Então ele está preso, e você joga vendo metade das imagens que pagou, ou menos.',
        'Is your monitor 120, 144 or 165 Hz? Then it is stuck, and you are playing with half the images you paid for, or less.');
      if (hz < 100) return T('Se o seu monitor é de 120, 144 ou 165 Hz, ele ainda não está no máximo.', 'If your monitor is 120, 144 or 165 Hz, it is not at its maximum yet.');
      return T('Este está solto. Confira na caixa ou no site do fabricante se ' + hz + ' Hz é o máximo dele.', 'This one is running free. Check the box or the maker’s website to see if ' + hz + ' Hz is its maximum.');
    };
    let measuring = false;
    const measure = () => {
      if (measuring) return;
      measuring = true;
      card.classList.add('is-measuring');
      again.disabled = true;
      text.textContent = T('Medindo o seu monitor…', 'Measuring your monitor…');
      const stamps = [];
      const step = stamp => {
        // Aba escondida no meio: a contagem recomeça quando ela volta.
        if (stamps.length && stamp - stamps[stamps.length - 1] > 500) stamps.length = 0;
        stamps.push(stamp);
        if (stamp - stamps[0] < 1300) { window.requestAnimationFrame(step); return; }
        const hz = M.refreshRate(stamps);
        measuring = false;
        card.classList.remove('is-measuring');
        again.disabled = false;
        if (!hz) { text.textContent = T('Não deu para medir agora. Tente de novo.', 'It could not be measured right now. Try again.'); return; }
        const other = hz < 100 ? 144 : 60;
        hzValue.textContent = String(hz);
        $('#hz-mine').textContent = hz + ' Hz';
        $('#hz-other').textContent = other + ' Hz';
        trail($('#hz-trail'), hz);
        trail($('#hz-trail-other'), other);
        text.textContent = advice(hz);
      };
      window.requestAnimationFrame(step);
    };
    again.hidden = false;
    again.addEventListener('click', measure);
    text.textContent = T('Medindo o seu monitor…', 'Measuring your monitor…');
    whenSeen(card, .3, () => window.setTimeout(measure, 250));
  }

  // Teste 2: o mesmo menu com a espera de fábrica do Windows (400 ms) e sem ela. O tempo mostrado é medido aqui.
  const demos = Array.from(doc.querySelectorAll('[data-menu-demo]')).map(box => {
    const delay = Number(box.dataset.delay) || 0;
    const trigger = box.querySelector('button');
    const output = box.querySelector('output');
    const idle = output.textContent;
    let timer = 0, started = 0, hovering = false;
    box.dataset.ready = '';
    box.style.setProperty('--espera', delay + 'ms');
    const close = () => {
      window.clearTimeout(timer);
      timer = 0;
      box.classList.remove('is-open', 'is-waiting');
      trigger.setAttribute('aria-expanded', 'false');
      output.textContent = idle;
    };
    const show = () => {
      timer = 0;
      box.classList.remove('is-waiting');
      box.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      output.textContent = T('abriu em ', 'opened in ') + Math.round(now() - started) + ' ms';
    };
    const open = () => {
      if (timer || box.classList.contains('is-open')) return;
      started = now();
      if (!delay) { show(); return; }
      box.classList.add('is-waiting');
      timer = window.setTimeout(show, delay);
    };
    trigger.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; open(); } });
    box.querySelector('.ctx-stage').addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') { hovering = false; close(); } });
    // No toque e no teclado, o mesmo botão abre e fecha; com o mouse em cima, ele já abriu sozinho, como no Windows.
    trigger.addEventListener('click', () => { if (!hovering && (timer || box.classList.contains('is-open'))) close(); else open(); });
    trigger.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    return { open, close };
  });
  const both = $('#menu-both');
  if (both && demos.length) {
    let wait = 0;
    both.hidden = false;
    both.addEventListener('click', () => {
      window.clearTimeout(wait);
      demos.forEach(demo => demo.close());
      wait = window.setTimeout(() => demos.forEach(demo => demo.open()), 350);
    });
  }

  // Teste 3: cinco Shift seguidos. O aviso é do próprio Windows; a página só percebe que perdeu o foco.
  const keys = Array.from(doc.querySelectorAll('#shift-keys kbd'));
  const shiftText = $('#shift-text');
  if (keys.length && shiftText) {
    const agent = window.navigator || {};
    const windows = /windows/i.test((agent.userAgentData && agent.userAgentData.platform) || agent.userAgent || '');
    let hits = 0, last = 0, waiting = 0;
    const light = () => keys.forEach((key, index) => key.classList.toggle('is-down', index < hits));
    const finish = opened => {
      window.clearTimeout(waiting);
      waiting = 0;
      shiftText.textContent = opened
        ? T('Foi isso: o Windows abriu um aviso e tirou você desta página. No meio da partida, é o jogo que perde o foco. No aviso, clique em Não.',
          'That’s it: Windows opened a prompt and pulled you out of this page. Mid-match, it’s the game that loses focus. In the prompt, click No.')
        : windows ? T('Nada abriu: neste PC o atalho já está desligado. Um freio a menos.', 'Nothing opened: the shortcut is already off on this PC. One brake less.')
          : T('Este computador não parece ter Windows, então nada abre aqui. No PC do jogo, o aviso aparece por cima da partida.',
            'This computer doesn’t seem to run Windows, so nothing opens here. On your gaming PC, the prompt shows up on top of the match.');
    };
    window.addEventListener('keydown', event => {
      if (event.repeat) return;
      if (event.key !== 'Shift') { if (hits && !waiting) { hits = 0; light(); } return; }
      const moment = now();
      if (hits >= keys.length || moment - last > 3000) hits = 0;
      last = moment;
      hits += 1;
      light();
      const left = keys.length - hits;
      if (left) { shiftText.textContent = T((left === 1 ? 'Falta ' : 'Faltam ') + left + '.', left + ' to go.'); return; }
      shiftText.textContent = T('Cinco. Esperando o Windows…', 'Five. Waiting for Windows…');
      window.clearTimeout(waiting);
      waiting = window.setTimeout(() => finish(false), 1600);
    });
    window.addEventListener('blur', () => { if (waiting) finish(true); });
  }
})();
