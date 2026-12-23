(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* Menu mobile */
  const burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    const setOpen = (o) => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); };
    burger.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* Vidéos de démo : à l'arrêt si l'utilisateur limite les animations */
  const vids = $$('video[autoplay]');
  const syncVideos = () => vids.forEach((v) => { if (reduce.matches) { v.pause(); v.removeAttribute('autoplay'); } else { v.play().catch(() => {}); } });
  syncVideos(); reduce.addEventListener && reduce.addEventListener('change', syncVideos);

  /* Apparitions au scroll : CSS animation-timeline si dispo, sinon IntersectionObserver */
  if (!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-io');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.rd, .rl, .rr, .drip').forEach((el) => io.observe(el));
  }

  /* Titre du héros : effet d'eau qu'on effleure */
  const zone = $('#hero-zone'), title = $('#hero-title'), turb = $('#fe-turb'), disp = $('#fe-disp'), ripple = $('#ripple');
  if (zone && title && turb && disp) {
    let cur = 0, target = 0, t = 0, last = null, raf = null;
    const tick = () => {
      cur += (target - cur) * 0.14; target *= 0.93; t += 0.035;
      const fx = (0.006 + 0.003 * Math.sin(t)).toFixed(4), fy = (0.03 + 0.012 * Math.cos(t * 1.3)).toFixed(4);
      turb.setAttribute('baseFrequency', fx + ' ' + fy);
      disp.setAttribute('scale', cur.toFixed(2));
      title.style.filter = cur > 0.3 ? 'url(#eau)' : 'none';
      if (ripple) {
        ripple.style.opacity = Math.min(cur / 14, 1).toFixed(2);
        ripple.style.transform = `translate(-50%,-50%) scale(${(0.6 + Math.min(cur / 22, 1) * 0.5).toFixed(2)})`;
      }
      if (cur > 0.2 || target > 0.2) raf = requestAnimationFrame(tick);
      else { raf = null; cur = 0; disp.setAttribute('scale', '0'); title.style.filter = 'none'; if (ripple) ripple.style.opacity = '0'; }
    };
    zone.addEventListener('mousemove', (e) => {
      if (reduce.matches) return;
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (last) target = Math.min(target + Math.hypot(x - last.x, y - last.y) * 0.2, 22);
      last = { x, y };
      if (ripple) { ripple.style.left = x + 'px'; ripple.style.top = y + 'px'; }
      if (!raf) raf = requestAnimationFrame(tick);
    });
    zone.addEventListener('mouseleave', () => { last = null; });
  }

  /* Onglets de groupe (démos, contact) */
  const tabs = (sel, onPick) => {
    const list = $$(sel);
    list.forEach((b, i) => {
      b.addEventListener('click', () => onPick(b, list));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
        n.focus(); n.click();
      });
    });
  };
  tabs('.dtab', (b, list) => {
    list.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  });
  const showPane = (which) => {
    $$('.ctab').forEach((x) => { const on = x.id === 'ctab-' + which; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  };
  tabs('.ctab', (b) => showPane(b.id.replace('ctab-', '')));

  /* Choix d'offre (cartes « Parler de mon projet » + pastilles du formulaire) */
  const pickOffer = (o) => {
    const field = $('#offre'); if (field) field.value = o;
    $$('[data-pick-offer]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.pickOffer === o));
  };
  $$('[data-offer]').forEach((a) => a.addEventListener('click', () => { pickOffer(a.dataset.offer); showPane('msg'); }));
  $$('[data-pick-offer]').forEach((b) => b.addEventListener('click', () => pickOffer(b.dataset.pickOffer)));
  $$('a[href="#contact"]').forEach((a) => { if (/appel/i.test(a.textContent)) a.addEventListener('click', () => showPane('call')); });

  /* Réservation d'appel : jour + créneau */
  const slot = $('#slot-label');
  const updateSlot = () => { const h = $('#heure'); if (slot) slot.textContent = h && h.value ? '· ' + $('#jour').value + ' à ' + h.value : ''; };
  $$('[data-day]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-day]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#jour').value = b.dataset.day; updateSlot();
  }));
  $$('[data-time]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-time]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#heure').value = b.dataset.time; updateSlot();
  }));

  /* Pop-up de confirmation */
  const dlg = $('#form-dialog');
  const popup = (ok, title, text) => {
    if (!dlg || typeof dlg.showModal !== 'function') { alert(title + '\n' + text); return; }
    dlg.classList.toggle('is-error', !ok);
    $('#fd-title').textContent = title;
    $('#fd-text').textContent = text;
    dlg.showModal();
    $('#fd-close').focus();
  };
  if (dlg) {
    $('#fd-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* Envoi des formulaires (Netlify Forms, sans rechargement) */
  $$('form[data-netlify]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = $('.form-status', f);
    const btn = $('button[type=submit]', f);
    status.textContent = '';
    if (f.name === 'rappel' && !$('#heure').value) { status.textContent = 'Choisissez un créneau avant de réserver.'; status.style.color = '#B8321F'; return; }
    if (btn) { btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.textContent = 'Envoi…'; }
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() });
      if (!r.ok) throw new Error(r.status);
      if (f.name === 'rappel') {
        popup(true, 'Appel réservé', `C’est noté : je vous appelle ${$('#jour').value} à ${$('#heure').value}.`);
      } else {
        popup(true, 'Demande envoyée', 'Merci ! Votre demande est bien partie, je vous recontacte rapidement.');
      }
      f.reset(); pickOffer('Medium'); $$('[data-time]').forEach((x) => x.setAttribute('aria-pressed', 'false')); updateSlot();
    } catch (err) {
      popup(false, 'Envoi impossible', 'L’envoi n’a pas abouti. Appelez‑moi directement au 07 82 04 85 52.');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label; }
    }
  }));
})();
