/* Delegated click, change and input handlers for the whole app (data-act buttons). */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.tagName === 'INPUT') return;
  const a = b.dataset.act,
    v = b.dataset.v;
  const keep = ['itype', 'ipick', 'igenre', 'imood', 'itheme', 'iopen', 'ipage'].includes(a)
    ? '[data-act="' +
      a +
      '"]' +
      (v != null ? '[data-v="' + v + '"]' : '') +
      (b.dataset.ty ? '[data-ty="' + b.dataset.ty + '"]' : '') +
      (b.dataset.g ? '[data-g="' + b.dataset.g + '"]' : '')
    : null;
  const go = () => {
    const y = window.scrollY;
    render();
    if (keep) {
      const el = document.querySelector(keep);
      if (el && !el.disabled) el.focus({ preventScroll: true });
      window.scrollTo(0, y);
    } else if (/^(inext|iback|iskip|ifinish|au|editprefs)/.test(a)) window.scrollTo(0, 0);
  };
  const tab0 = ui.tab;
  if (
    ui.gs &&
    ui.gq &&
    ui.gq.trim().length > 1 &&
    ['open', 'logthis', 'pick', 'addnow', 'adddone'].includes(a)
  ) {
    S.recentQ = [
      ui.gq.trim(),
      ...(S.recentQ || []).filter((x) => x.toLowerCase() !== ui.gq.trim().toLowerCase()),
    ].slice(0, 5);
    save();
  }
  if (['open', 'logthis', 'tab', 'add', 'gotolog', 'edit'].includes(a)) ui.gs = false;
  switch (a) {
    case 'moreclose':
      ui.moreOpen = false;
      break;
    case 'tab':
      if (v === 'more') {
        ui.moreOpen = !ui.moreOpen;
        break;
      }
      if (v === ui.tab && !ui.moreOpen && !ui.trail.length && !ui.cr && !ui.friend)
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
      ui.moreOpen = false;
      ui.rcList = null;
      ui.ovList = null;
      ui.friend = null;
      ui.cr = null;
      ui.tab = v;
      ui.editing = null;
      ui.trail = [];
      ui.dtag = null;
      break;
    case 'orgtoggle':
      ui.orgOpen = !ui.orgOpen;
      break;
    case 'homemove': {
      const [k, d] = v.split(':'),
        o = homeOrder(),
        i = o.indexOf(k),
        j = d === 'up' ? i - 1 : i + 1;
      if (i >= 0 && j >= 0 && j < o.length) {
        [o[i], o[j]] = [o[j], o[i]];
        S.home.order = o;
        save();
      }
      break;
    }
    case 'homehide': {
      const h = S.home.hidden;
      S.home.hidden = h.includes(v) ? h.filter((x) => x !== v) : [...h, v];
      save();
      break;
    }
    case 'homereset':
      S.home = { order: [], hidden: [] };
      save();
      break;
    case 'actfriend':
      ui.act.friend = v;
      break;
    case 'actfmt':
      ui.act.fmt = v;
      break;
    case 'tagopen':
      ui.tagOpen = ui.tagOpen === v ? null : v;
      break;
    case 'moodopen':
      ui.moodOpen = ui.moodOpen === v ? null : v;
      break;
    case 'rclist':
      ui.rcList = ui.rcList === v ? null : v;
      break;
    case 'rcback':
      ui.rcList = null;
      break;
    case 'ovlist':
      ui.ovList = v;
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    case 'ovback':
      ui.ovList = null;
      break;
    case 'actwho':
      ui.act.who = v;
      break;
    case 'pmode':
      ui.pmode = v;
      ui.editFavs = false;
      ui.editSongs = false;
      break;
    case 'rvfmt':
      (ui.rvf = ui.rvf || { fmt: 'all', only: 'all' }).fmt = v;
      break;
    case 'rvonly':
      (ui.rvf = ui.rvf || { fmt: 'all', only: 'all' }).only = v;
      break;
    case 'brgrp':
      ui.br.grp = v;
      ui.br.cat = null;
      ui.br.fmt = 'all';
      break;
    case 'brcat':
      ui.br.cat = v;
      ui.br.fmt = 'all';
      break;
    case 'brfmt':
      ui.br.fmt = v;
      break;
    case 'genfmt': {
      const g = ui.gen;
      if (v === 'any') g.fmts = [];
      else g.fmts = g.fmts.includes(v) ? g.fmts.filter((x) => x !== v) : [...g.fmts, v];
      g.res = null;
      g.none = false;
      g.seen = [];
      break;
    }
    case 'gengenre': {
      const g = ui.gen;
      if (v === 'any') g.genres = [];
      else g.genres = g.genres.includes(v) ? g.genres.filter((x) => x !== v) : [...g.genres, v];
      g.res = null;
      g.none = false;
      g.seen = [];
      break;
    }
    case 'genmode':
      ui.gen.mode = v;
      break;
    case 'gendo':
      genRun();
      break;
    case 'friend':
      ui.friend = v;
      ui.cr = null;
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    case 'frclose':
      ui.friend = null;
      break;
    case 'copyfr': {
      const u = location.href.split('#')[0] + '#friend-' + v;
      ui.frCopied = v;
      try {
        navigator.clipboard.writeText(u).catch(() => {});
      } catch (e) {}
      break;
    }
    case 'gopick':
      ui.friend = null;
      ui.tab = 'together';
      ui.tg = ui.tg || {};
      ui.tg.friends = [v];
      ui.tg.pick = null;
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    case 'creator':
      ui.friend = null;
      ui.cr = v;
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    case 'crclose':
      ui.cr = null;
      break;
    case 'open': {
      ui.friend = null;
      ui.cr = null;
      ui.pick = null;
      ui.dtag = null;
      if (ui.trail[ui.trail.length - 1] !== v) ui.trail.push(v);
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    }
    case 'dback':
      ui.trail.pop();
      ui.dtag = null;
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    case 'dclose':
      ui.friend = null;
      ui.cr = null;
      ui.trail = [];
      ui.dtag = null;
      break;
    case 'trailto':
      ui.trail = ui.trail.slice(0, Number(v) + 1);
      ui.dtag = null;
      break;
    case 'dtag':
      ui.dtag = ui.dtag === v ? null : v;
      break;
    case 'dfmt':
      ui.dfmt =
        v === 'all' ? [] : ui.dfmt.includes(v) ? ui.dfmt.filter((x) => x !== v) : ui.dfmt.concat(v);
      break;
    case 'addpart': {
      const c = ITEM[v],
        g = (id) => {
          const e = document.getElementById(id);
          return e ? e.value.trim() : '';
        };
      const title = g('p-name').slice(0, 80);
      let name, season, ep;
      if (c.type === 'tv') {
        let sn = g('p-season');
        if (sn === '' || sn === '0') {
          sn = g('p-sn');
          ep = Number(g('p-en'));
        } else ep = Number(g('p-ep'));
        season = Number(sn);
        if (!season || !ep) break;
        name = 'S' + season + ' E' + ep + (title ? ' · ' + title : '');
      } else if (c.type === 'pod') {
        ep = Number(g('p-en')) || undefined;
        name = (ep ? 'Episode ' + ep : '') + (title ? (ep ? ' · ' : '') + title : '');
        if (!name) break;
      } else {
        name = title;
        if (!name) break;
      }
      const rv = g('p-rating'),
        arr = (S.parts[v] = S.parts[v] || []),
        ex = season && arr.find((x) => x.season === season && x.ep === ep),
        note = g('p-note').slice(0, 300);
      if (ex) {
        ex.rating = rv === '' ? null : Number(rv);
        ex.note = note;
        ex.name = name;
        ex.date = today();
      } else
        arr.push({
          id: 'p' + Date.now().toString(36),
          name,
          season,
          ep,
          rating: rv === '' ? null : Number(rv),
          note,
          date: today(),
        });
      save();
      break;
    }
    case 'bksave': {
      const [id, mode] = v.split('|');
      if (mode === 'audio') {
        const h = document.getElementById('bk-h-' + id),
          m = document.getElementById('bk-m-' + id),
          mins = Math.floor(+(h && h.value) || 0) * 60 + Math.floor(+(m && m.value) || 0);
        if (mins > 0) S.bk.audio[id] = mins;
        else delete S.bk.audio[id];
      } else {
        const e = document.getElementById('bk-p-' + id),
          n = Math.floor(+(e && e.value) || 0);
        if (n > 0) S.bk.pages[id] = n;
        else delete S.bk.pages[id];
      }
      save();
      break;
    }
    case 'plser':
      ui.plOpen = ui.plOpen === v ? null : v;
      break;
    case 'plserplan': {
      const x = SER_DEFS.find((y) => y.k === v);
      if (x) {
        const ids = serEnsure(x),
          d = (ui.pl = ui.pl || planDraft());
        if (x.type === 'film') d.items = ids.slice();
        else d.bsel = 'ids:' + ids.join(',');
        ui.plOpen = null;
        ui.plq = '';
      }
      break;
    }
    case 'plbsel': {
      const d = (ui.pl = ui.pl || planDraft());
      d.bsel = v;
      ui.plq = '';
      break;
    }
    case 'plbfr': {
      const d = (ui.pl = ui.pl || planDraft());
      d.bfr = d.bfr || [];
      const i = d.bfr.indexOf(v);
      i < 0 ? d.bfr.push(v) : d.bfr.splice(i, 1);
      break;
    }
    case 'plbfriend': {
      const [pid, f] = v.split('|'),
        p = S.plans.find((x) => x.id === pid);
      if (p) {
        const fr = (p.friends || []).find((x) => x.f === f);
        if (fr) {
          const span = Math.max(1, dayDiff(p.start, p.end) + 1);
          fr.done = Math.min(p.total, fr.done + Math.max(1, Math.round(p.total / span)));
          save();
        }
      }
      break;
    }
    case 'pwcust':
      ui.pwEdit = !ui.pwEdit;
      break;
    case 'pwmove': {
      const [k, d] = v.split(':'),
        o = pwOrder(),
        i = o.indexOf(k),
        j = d === 'up' ? i - 1 : i + 1;
      if (i >= 0 && j >= 0 && j < o.length) {
        [o[i], o[j]] = [o[j], o[i]];
        S.pw.order = o;
        save();
      }
      break;
    }
    case 'pwhide': {
      const h = S.pw.hidden;
      S.pw.hidden = h.includes(v) ? h.filter((x) => x !== v) : [...h, v];
      save();
      break;
    }
    case 'pwreset':
      S.pw = { order: [], hidden: [] };
      save();
      break;
    case 'lyadd':
      ui.lyForm = !ui.lyForm;
      ui.lyMsg = '';
      break;
    case 'lysave': {
      const sel = document.getElementById('ly-song').value.split('|'),
        txt = document.getElementById('ly-text').value;
      if (!lyClean(txt)) {
        ui.lyMsg = 'Type or paste a line first.';
        break;
      }
      if (!lySet(sel[0], Number(sel[1]), txt)) {
        ui.lyMsg = 'You already have 3 favorite lyrics from 3 songs. Remove one first.';
        break;
      }
      save();
      ui.lyForm = false;
      ui.lyMsg = '';
      break;
    }
    case 'lydel':
      S.lyrics = (S.lyrics || []).filter((x) => x.key !== v);
      save();
      break;
    case 'songrate': {
      const [i, n] = v.split('|');
      ui.song = { id: i, n: Number(n) };
      break;
    }
    case 'eprow': {
      const [i, sn, e] = v.split('|');
      ui.song = { id: i, s: Number(sn), e: Number(e) };
      break;
    }
    case 'songsave': {
      const sg = ui.song;
      if (sg) {
        {
          const le = document.getElementById('sg-len');
          if (le && sg.s == null) {
            const v = parseSong(le.value);
            S.rt = S.rt || {};
            if (v != null) S.rt[sg.id + '#' + sg.n] = v;
            else if (!le.value.trim()) delete S.rt[sg.id + '#' + sg.n];
          }
        }
        const x = document.getElementById('sg-r').value,
          note = document.getElementById('sg-note').value.trim().slice(0, 300),
          ep = sg.s != null,
          tt = ep ? document.getElementById('sg-title').value.trim().slice(0, 80) : '',
          a = (S.parts[sg.id] = S.parts[sg.id] || []).filter((q) =>
            ep ? !(q.season === sg.s && q.ep === sg.e) : q.track !== sg.n,
          );
        if (x !== '' || note || tt) {
          if (ep)
            a.push({
              id: 'p' + Date.now().toString(36),
              season: sg.s,
              ep: sg.e,
              name: 'S' + sg.s + ' E' + sg.e + (tt ? ' · ' + tt : ''),
              rating: x === '' ? null : Number(x),
              note,
              date: today(),
            });
          else
            a.push({
              id: 'trk' + sg.n,
              track: sg.n,
              name: TRACKS[sg.id][sg.n - 1],
              rating: x === '' ? null : Number(x),
              note,
            });
        }
        S.parts[sg.id] = a;
        {
          const ly = document.getElementById('sg-lyric');
          if (!ep && ly && !ly.disabled) lySet(sg.id, sg.n, ly.value);
        }
        save();
      }
      ui.song = null;
      break;
    }
    case 'songclear': {
      const sg = ui.song;
      if (sg) {
        const ep = sg.s != null;
        S.parts[sg.id] = (S.parts[sg.id] || []).filter((q) =>
          ep ? !(q.season === sg.s && q.ep === sg.e) : q.track !== sg.n,
        );
        save();
      }
      ui.song = null;
      break;
    }
    case 'rmpart': {
      const [iid, pid] = v.split('|');
      S.parts[iid] = (S.parts[iid] || []).filter((p) => p.id !== pid);
      save();
      break;
    }
    case 'ctagtoggle':
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      return;
    case 'libtag':
      ui.tab = 'library';
      ui.libTag = v;
      ui.libType = 'all';
      ui.libStatus = 'all';
      break;
    case 'libtagf':
      ui.libTag = v === '' ? null : v;
      break;
    case 'deltag': {
      if (ui.confirm !== 'deltag') {
        ui.confirm = 'deltag';
        setTimeout(() => {
          if (ui.confirm === 'deltag') {
            ui.confirm = null;
            render();
          }
        }, 4000);
        break;
      }
      ui.confirm = null;
      const t = ui.libTag;
      S.tagLib = S.tagLib.filter((x) => x !== t);
      S.records.forEach((r) => {
        r.ctags = (r.ctags || []).filter((x) => x !== t);
      });
      ui.libTag = null;
      save();
      break;
    }
    case 'rmcover':
      delete S.covers[v];
      save();
      break;
    case 'spclear':
      setSP(v, null);
      return;
    case 'aclear': {
      const h = document.getElementById('a-' + v),
        rg = document.getElementById('ar-' + v),
        o = document.getElementById('ao-' + v);
      if (h) h.value = '';
      if (rg) rg.value = 0;
      if (o) o.textContent = 'Not rated';
      return;
    }
    case 'again': {
      const r = rec(v);
      if (r && r.status === 'done' && ITEM[v].type !== 'music') {
        (r.rounds = r.rounds || []).push({ s: r.started || null, f: r.date || today() });
        r.status = 'progress';
        r.started = today();
        r.date = today();
        const d = (r.detail = r.detail || {});
        if (d.eps != null) d.eps = 0;
        d.epsFrom = undefined;
        delete d.pct;
        delete d.page;
        save();
        ui.prog = v;
        ui.progLast = null;
        ui.progBack = null;
      }
      break;
    }
    case 'flike': {
      const b = fbox(v);
      b.liked = !b.liked;
      save();
      break;
    }
    case 'fcom':
      ui.fopen = ui.fopen === v ? null : v;
      break;
    case 'fpost': {
      const i = document.getElementById('fc-input'),
        t = i ? i.value.trim().slice(0, 300) : '';
      if (t) {
        fbox(v).comments.push({ t, d: today() });
        save();
      }
      break;
    }
    case 'qrate':
      ui.qlog = v;
      ui.addRating = v;
      ui.qrate = null;
      ui.prog = null;
      ui.editing = null;
      break;
    case 'qratesave': {
      const r = rec(v),
        x = document.getElementById('qr-r').value;
      if (r) {
        if (x !== '') {
          keepPast(r, Number(x));
          r.rating = Number(x);
        }
        const n = document.getElementById('qr-note').value.trim().slice(0, 2000);
        r.note = n;
        save();
      }
      ui.qrate = null;
      break;
    }
    case 'prog':
      ui.prog = v;
      ui.progLast = null;
      ui.progBack = null;
      ui.pick = null;
      ui.qlog = null;
      break;
    case 'epfin': {
      const r = rec(v);
      if (r) {
        const d = (r.detail = r.detail || {});
        d.eps = (d.eps || 0) + 1;
        if (d.epsFrom === 'netflix') d.epsFrom = undefined;
        r.date = today();
        ui.progLast = d.eps;
        save();
      }
      break;
    }
    case 'epundo': {
      const r = rec(v);
      if (r && r.detail && r.detail.eps > 0) {
        r.detail.eps--;
        ui.progLast = null;
        save();
      }
      break;
    }
    case 'epset': {
      const r = rec(v);
      if (r) {
        const d = (r.detail = r.detail || {}),
          SE = SEASONS[v],
          sn = document.getElementById('pg-season'),
          n = document.getElementById('pg-n');
        if (sn) {
          const si = Number(sn.value),
            e = Number(document.getElementById('pg-ep').value);
          d.eps = SE.slice(0, si - 1).reduce((a, b) => a + b, 0) + e;
        } else if (n && n.value !== '') d.eps = Math.max(0, Math.floor(Number(n.value)));
        d.epsFrom = undefined;
        r.date = today();
        ui.progLast = null;
        save();
      }
      break;
    }
    case 'eprateopen':
      ui.progBack = v;
      ui.prog = null;
      ui.epRate = v;
      break;
    case 'progsave': {
      const r = rec(v);
      if (r) {
        const wasDone = r.status === 'done';
        if (!wasDone) finSnap(v);
        const d = (r.detail = r.detail || {}),
          pc = document.getElementById('pg-pct'),
          pg = document.getElementById('pg-page'),
          tt = document.getElementById('pg-total');
        d.pct = Math.max(0, Math.min(100, Math.round(Number(pc.value) || 0)));
        if (pg && pg.value !== '') d.page = Math.max(0, Math.floor(Number(pg.value)));
        if (tt && tt.value !== '') d.pages = Math.max(1, Math.floor(Number(tt.value)));
        r.date = today();
        if (d.pct >= 100 && !wasDone) {
          r.status = 'done';
          ui.qlog = v;
          celebrate();
        } else {
          ui.fin = null;
        }
        save();
      }
      ui.prog = null;
      break;
    }
    case 'progdone': {
      const r = rec(v);
      if (r) {
        finSnap(v);
        r.status = 'done';
        r.date = today();
        const d = (r.detail = r.detail || {});
        if (ITEM[v].type === 'book' || ITEM[v].type === 'film') d.pct = 100;
        save();
        ui.qlog = v;
        celebrate();
      }
      ui.prog = null;
      break;
    }
    case 'ptab':
      ui.ptab = v;
      ui.ovList = null;
      break;
    case 'histby':
      ui.hist.by = v;
      break;
    case 'histopen':
      ui.hist.open[v] = !ui.hist.open[v];
      break;
    case 'editprof':
      ui.editProf = !ui.editProf;
      break;
    case 'editfavs':
      ui.editFavs = !ui.editFavs;
      break;
    case 'picksseed': {
      S.profile.favs = S.profile.favs || {};
      S.profile.favs[v] = autoTop(v);
      save();
      break;
    }
    case 'songseed': {
      S.profile.favs = S.profile.favs || {};
      S.profile.favs.song = ratedSongs()
        .slice(0, 5)
        .map((x) => x.key);
      save();
      break;
    }
    case 'editsongs':
      ui.editSongs = !ui.editSongs;
      break;
    case 'saveprof': {
      const g = (id) => (document.getElementById(id) || { value: '' }).value.trim();
      S.profile.name = g('pf-name').slice(0, 40);
      S.profile.bio = g('pf-bio').slice(0, 300);
      ['instagram', 'spotify', 'letterboxd', 'goodreads', 'other'].forEach((k) => {
        const u = cleanUrl(g('pf-' + k));
        if (u) S.profile.links[k] = u;
        else delete S.profile.links[k];
      });
      ui.editProf = false;
      save();
      break;
    }
    case 'newlistsheet':
      ui.pick = [];
      break;
    case 'auprov':
      ui.au.method = v;
      ui.au.err = '';
      ui.au.step = 'username';
      break;
    case 'auemail':
      ui.au.method = 'email';
      ui.au.err = '';
      ui.au.step = 'email';
      break;
    case 'aumail': {
      const em = (ui.au.email || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
        ui.au.err = 'Enter an email address like name@example.com.';
        break;
      }
      ui.au.err = '';
      ui.au.code = String(Math.floor(100000 + Math.random() * 900000));
      ui.au.codeIn = '';
      ui.au.step = 'code';
      break;
    }
    case 'aucode': {
      if ((ui.au.codeIn || '').trim() !== ui.au.code) {
        ui.au.err = 'That code doesn’t match. Use the demo code shown above.';
        break;
      }
      ui.au.err = '';
      if (ui.au.returning) {
        S.session = true;
        ui.au = freshAu();
        save();
      } else ui.au.step = 'username';
      break;
    }
    case 'auuser': {
      const u = (ui.au.username || '').toLowerCase().trim();
      if (!u || unameErr(u)) {
        ui.au.err = unameErr(u) || 'Choose a username.';
        break;
      }
      ui.au.username = u;
      ui.au.err = '';
      ui.au.step = 'profile';
      break;
    }
    case 'auprof':
      ui.au.name = (ui.au.name || '').trim().slice(0, 40) || ui.au.username;
      ui.au.err = '';
      ui.au.step = 'privacy';
      break;
    case 'aunophoto':
      ui.au.photo = '';
      break;
    case 'auback':
      ui.au.err = '';
      ui.au.returning = false;
      ui.au.step = v;
      break;
    case 'auhelp':
      ui.au.step = 'help';
      break;
    case 'aucreate': {
      const A = ui.au;
      S.acct = {
        method: A.method,
        email: A.method === 'email' ? (A.email || '').trim() : '',
        username: A.username,
        name: A.name || A.username,
        photo: A.photo || '',
        privacy: A.privacy || 'private',
        created: today(),
      };
      S.profile.name = S.acct.name;
      S.session = true;
      if (!S.onboarded) ui.intro = freshIntro();
      ui.au = freshAu();
      ui.tab = 'recs';
      save();
      break;
    }
    case 'aurelogin': {
      const A = S.acct;
      if (A.method === 'email') {
        ui.au = Object.assign(freshAu(), {
          step: 'code',
          method: 'email',
          email: A.email,
          returning: true,
          code: String(Math.floor(100000 + Math.random() * 900000)),
        });
      } else {
        S.session = true;
        save();
      }
      break;
    }
    case 'replay':
      S.acct = null;
      S.session = false;
      S.onboarded = false;
      S.prefs = { tags: [], moodByType: {}, picks: [] };
      ui.au = freshAu();
      ui.intro = freshIntro();
      ui.intro.start = S.records.length ? 'keep' : 'sample';
      ui.confirm = null;
      ui.trail = [];
      ui.friend = null;
      ui.cr = null;
      save();
      break;
    case 'logout':
      S.session = false;
      ui.au = freshAu();
      ui.confirm = null;
      ui.trail = [];
      ui.friend = null;
      ui.cr = null;
      save();
      break;
    case 'itype':
      ui.intro.ty = ui.intro.ty === v ? null : v;
      break;
    case 'ipick':
      capT(ui.intro.picks[b.dataset.ty] || (ui.intro.picks[b.dataset.ty] = []), v);
      break;
    case 'igenre':
      capT(ui.intro.genres, v, Infinity);
      break;
    case 'imood':
      capT(ui.intro.mood[b.dataset.ty] || (ui.intro.mood[b.dataset.ty] = []), v);
      break;
    case 'itheme':
      capT(ui.intro.themes[b.dataset.g], v, Infinity);
      break;
    case 'ipage':
      ui.intro.pg[v] = (ui.intro.pg[v] || 0) + 1;
      break;
    case 'inext': {
      const I = ui.intro,
        st = iSteps(I);
      if (st[I.i] === 'media' && I.ty !== TK[TK.length - 1]) {
        const k = I.ty ? TK.indexOf(I.ty) + 1 : 0;
        I.ty = TK[k];
        break;
      }
      I.ty = null;
      I.i = Math.min(I.i + 1, st.length - 1);
      I.open = null;
      break;
    }
    case 'iback':
      ui.intro.i = Math.max(0, ui.intro.i - 1);
      ui.intro.open = null;
      break;
    case 'iskip':
      ui.intro.i = iSteps(ui.intro).indexOf('more');
      ui.intro.open = null;
      break;
    case 'iopen':
      ui.intro.open = ui.intro.open === v ? null : v;
      break;
    case 'ifinish':
      ui.intro.busy = true;
      setTimeout(() => {
        if (ui.intro.busy && S.session) {
          introFinish();
          render();
        }
      }, 2600);
      break;
    case 'editprefs':
      ui.intro = introFromPrefs();
      S.onboarded = false;
      break;
    case 'fam':
      S.fam = v;
      save();
      break;
    case 'rectype':
      ui.recType = v;
      break;
    case 'libtype':
      ui.libType = v;
      break;
    case 'logtype':
      ui.logType = v;
      break;
    case 'proftype':
      ui.profType = v;
      break;
    case 'libstatus':
      ui.libStatus = v;
      break;
    case 'contplat':
      ui.contPlat = v;
      break;
    case 'conttype':
      ui.contType = v;
      break;
    case 'contall':
      ui.contAll = !ui.contAll;
      break;
    case 'rtsave': {
      const el = document.getElementById('rt-' + v),
        n = el ? Number(el.value) : NaN;
      if (n > 0 && n <= 3000) {
        S.rt = S.rt || {};
        S.rt[v] = n;
        save();
      }
      break;
    }
    case 'rtclear': {
      delete S.rt[v];
      save();
      break;
    }
    case 'plkind':
      ui.pl = ui.pl || planDraft();
      ui.pl.kind = v;
      break;
    case 'plchip': {
      const l = (ui.pl = ui.pl || planDraft()).items,
        i = l.indexOf(v);
      if (i >= 0) l.splice(i, 1);
      else l.push(v);
      break;
    }
    case 'plday': {
      const d = (ui.pl = ui.pl || planDraft());
      d.days[+v] = !d.days[+v];
      break;
    }
    case 'plview':
      ui.plv = v;
      break;
    case 'eptick': {
      const [pid, ns] = v.split('|'),
        p = S.plans.find((x) => x.id === pid),
        n = +ns;
      if (!p || p.kind !== 'show') break;
      const g = planGoal(p);
      if (!g || n < 1 || n > g.goal) break;
      p.ticks = p.ticks || [];
      const cur = epsDone(p.itemId),
        i = p.ticks.indexOf(n),
        inLib = n > (p.startEps || 0) && n <= cur;
      if (i >= 0 || inLib) {
        if (i >= 0) p.ticks.splice(i, 1);
        if (inLib && n === cur && !p.ticks.includes(n)) schSetDone(p, n - 1);
      } else {
        p.ticks.push(n);
        if (n > cur) {
          schSetDone(p, n);
          if (epsDone(p.itemId) >= g.goal) {
            p.doneOn = p.doneOn || today();
            celebrate();
          }
        } else {
          const r = rec(p.itemId);
          if (r) r.date = today();
        }
      }
      save();
      break;
    }
    case 'plseas': {
      ui.plSeas = ui.plSeas || {};
      ui.plSeas[v] = !ui.plSeas[v];
      break;
    }
    case 'plshow': {
      const d = (ui.pl = ui.pl || planDraft());
      d.itemId = v;
      d.through = 99;
      ui.plsq = '';
      break;
    }
    case 'plexp':
      ui.plExp = ui.plExp === v ? null : v;
      break;
    case 'plnew':
      ui.pl = ui.pl || planDraft();
      ui.plNew = true;
      break;
    case 'plnewclose':
      ui.plNew = false;
      break;
    case 'plnoend': {
      const d = (ui.pl = ui.pl || planDraft());
      if (d.end) d.end = '';
      else {
        const y = new Date().getFullYear(),
          x = new Date(y, 11, 25);
        d.end = (x < new Date() ? y + 1 : y) + '-12-25';
      }
      break;
    }
    case 'cljoinpl': {
      const [cid, it] = v.split('|'),
        c = (S.clubs || []).find((x) => x.id === cid),
        src = c && clubPlanFor(c, it, false);
      if (src) ui.clJoin = { c: cid, p: src.id, it };
      break;
    }
    case 'cljoinx':
      ui.clJoin = null;
      break;
    case 'clopenmine': {
      ui.plExp = v;
      ui.plv = 'active';
      ui.tab = 'plans';
      ui.trail = [];
      break;
    }
    case 'cladd': {
      const [id, w] = v.split('|'),
        c = (S.clubs || []).find((x) => x.id === id),
        el = document.getElementById('cl-sel-' + id),
        it = el && el.value;
      if (!c || !it) break;
      c.now = c.now || [];
      c.next = c.next || [];
      if (c.now.includes(it) || c.next.includes(it)) {
        ui.clMsg = [id, 'That pick is already on the schedule.'];
        break;
      }
      (w === 'now' ? c.now : c.next).push(it);
      ui.clMsg = null;
      save();
      break;
    }
    case 'clmv': {
      const [id, it] = v.split('|'),
        c = (S.clubs || []).find((x) => x.id === id);
      if (!c) break;
      c.next = (c.next || []).filter((x) => x !== it);
      c.now = c.now || [];
      if (!c.now.includes(it)) c.now.push(it);
      save();
      break;
    }
    case 'clrm': {
      const [id, it] = v.split('|'),
        c = (S.clubs || []).find((x) => x.id === id);
      if (!c) break;
      c.now = (c.now || []).filter((x) => x !== it);
      c.next = (c.next || []).filter((x) => x !== it);
      save();
      break;
    }
    case 'clstart': {
      const [id, it] = v.split('|'),
        c = ITEM[it],
        d = planDraft();
      d.club = id;
      if (c.type === 'tv') {
        d.kind = 'show';
        d.itemId = it;
      } else if (c.type === 'book') {
        d.kind = 'book';
        d.bsel = it;
      } else {
        d.kind = 'marathon';
        d.spread = true;
        d.items = [it];
      }
      ui.pl = d;
      ui.plNew = true;
      ui.clJoin = null;
      ui.plv = 'active';
      ui.moreOpen = false;
      ui.trail = [];
      ui.cr = null;
      ui.friend = null;
      ui.tab = 'plans';
      break;
    }
    case 'cljoin': {
      const d = DISC.find((x) => x.id === v);
      if (!d || (S.clubs || []).some((c) => c.from === v)) break;
      S.clubs.push({
        id: 'cj_' + v,
        from: v,
        name: d.name,
        owner: d.owner,
        members: [],
        count: d.count + 1,
        pub: true,
        now: d.now.slice(),
        next: d.next.slice(),
        sample: true,
      });
      save();
      break;
    }
    case 'clnew': {
      const n = (ui.clNew || '').trim();
      if (!n) {
        ui.clErr = true;
        break;
      }
      ui.clErr = false;
      S.clubs = S.clubs || [];
      S.clubs.push({
        id: 'c' + Date.now(),
        name: n.slice(0, 40),
        owner: 'me',
        members: [],
        pub: false,
      });
      ui.clNew = '';
      save();
      break;
    }
    case 'clren':
      ui.clEdit = v;
      ui.clRen = ((S.clubs || []).find((c) => c.id === v) || {}).name || '';
      break;
    case 'clrensave': {
      const c = (S.clubs || []).find((x) => x.id === v),
        n = (ui.clRen || '').trim();
      if (c && n) {
        c.name = n.slice(0, 40);
        save();
      }
      ui.clEdit = null;
      break;
    }
    case 'clshare': {
      const c = (S.clubs || []).find((x) => x.id === v);
      if (!c) break;
      try {
        navigator.clipboard.writeText(location.href.split('#')[0] + '#club-' + v).catch(() => {});
      } catch (e) {}
      const nx = CLUBMEM.find((m) => !c.members.includes(m));
      if (nx) {
        c.members.push(nx);
        ui.clMsg = [
          v,
          'Link copied. ' + FRIENDS[nx] + ' accepted (simulated, this is a sample friend).',
        ];
      } else ui.clMsg = [v, 'Link copied. All the sample friends are already in.'];
      save();
      break;
    }
    case 'clleave': {
      const c = (S.clubs || []).find((x) => x.id === v);
      if (!c) break;
      S.plans = S.plans.filter((p) => !(p.club === v && p.by !== 'me'));
      S.plans.forEach((p) => {
        if (p.club === v) p.club = null;
      });
      S.clubs = S.clubs.filter((x) => x.id !== v);
      save();
      break;
    }
    case 'plsug': {
      (ui.pl = ui.pl || planDraft()).from = v;
      break;
    }
    case 'plfin': {
      const d = (ui.pl = ui.pl || planDraft());
      d.end = v;
      break;
    }
    case 'plfast': {
      const d = (ui.pl = ui.pl || planDraft());
      d.pace = +v;
      d.from = today();
      break;
    }
    case 'plspread': {
      (ui.pl = ui.pl || planDraft()).spread = v === '1';
      break;
    }

    case 'plunit': {
      (ui.pl = ui.pl || planDraft()).unit = v;
      break;
    }
    case 'chapsave': {
      const id = v,
        e = document.getElementById('ch-' + id),
        tot = bkPages(id),
        nums = ((e && e.value) || '')
          .split(/[^0-9]+/)
          .filter(Boolean)
          .map(Number)
          .filter((n) => n > 0);
      if (tot && nums.length) {
        S.bk.chap = S.bk.chap || {};
        S.bk.chapEst = S.bk.chapEst || {};
        if (nums.length === 1) {
          const N = Math.min(300, nums[0]);
          S.bk.chap[id] = Array.from({ length: N }, (_, i) => Math.round((i * tot) / N) + 1);
          S.bk.chapEst[id] = true;
        } else {
          const a = [...new Set(nums)].filter((x) => x <= tot).sort((x, y) => x - y);
          if (a[0] !== 1) a.unshift(1);
          S.bk.chap[id] = a;
          delete S.bk.chapEst[id];
        }
        save();
      }
      break;
    }
    case 'chapclear': {
      if (S.bk.chap) {
        delete S.bk.chap[v];
        if (S.bk.chapEst) delete S.bk.chapEst[v];
        save();
      }
      break;
    }
    case 'schcheck': {
      const [pid, i] = v.split('|'),
        p = S.plans.find((x) => x.id === pid);
      if (p && p.sch) {
        const st = schState(p),
          x = st.ses[+i];
        if (x && !x.done) {
          schSetDone(p, x.to);
          save();
          if (schUnits(p).D >= st.T) {
            p.doneOn = p.doneOn || today();
            celebrate();
          }
        }
      }
      break;
    }
    case 'schundo': {
      const [pid, i] = v.split('|'),
        p = S.plans.find((x) => x.id === pid);
      if (p && p.sch) {
        const x = schState(p).ses[+i];
        if (x) {
          schSetDone(p, x.from);
          p.sch.ackA = 0;
          delete p.doneOn;
          save();
        }
      }
      break;
    }
    case 'schlog': {
      const e = document.getElementById('sl-' + v),
        n = Math.floor(+(e && e.value) || 0),
        p = S.plans.find((x) => x.id === v);
      if (p && p.sch && n > 0) {
        const U = schUnits(p);
        schSetDone(p, Math.min(U.T, U.D + n));
        p.sch.ackA = 0;
        save();
        if (schUnits(p).D >= U.T) {
          p.doneOn = p.doneOn || today();
          celebrate();
        }
      }
      break;
    }
    case 'schkeep': {
      const p = S.plans.find((x) => x.id === v);
      if (p && p.sch) {
        const st = schState(p);
        p.sch.ack = st.behind;
        p.sch.ackA = st.ahead;
        save();
      }
      break;
    }
    case 'schadjust': {
      const p = S.plans.find((x) => x.id === v);
      if (p && p.sch) {
        const st = schState(p),
          dates = p.sch.dates.filter((d) => d >= today());
        if (dates.length) {
          p.sch.dropped = (p.sch.dropped || 0) + (p.sch.dates.length - dates.length);
          p.sch.adj = p.sch.adj || [];
          p.sch.adj.push({ on: today(), behind: st.behind });
          p.sch.dates = dates;
          p.sch.base = st.D;
          p.sch.targets = schTargets(st.D, st.T, dates.length);
          p.sch.ack = 0;
          p.sch.ackA = 0;
          save();
        }
      }
      break;
    }
    case 'schextend': {
      const e = document.getElementById('se-' + v),
        p = S.plans.find((x) => x.id === v);
      if (p && p.sch && e && e.value >= today()) {
        const st = schState(p),
          dates = schDates(today(), e.value, p.sch.days);
        if (dates.length) {
          p.end = e.value;
          p.sch.dates = dates;
          p.sch.base = st.D;
          p.sch.targets = schTargets(st.D, st.T, dates.length);
          p.sch.ack = 0;
          p.sch.ackA = 0;
          (p.sch.adj = p.sch.adj || []).push({ on: today(), behind: st.behind, ext: true });
          save();
        }
      }
      break;
    }
    case 'plseen': {
      const [pid, fid] = v.split('|'),
        p = S.plans.find((x) => x.id === pid);
      if (p) {
        p.seen = p.seen || [];
        const i = p.seen.indexOf(fid);
        if (i >= 0) p.seen.splice(i, 1);
        else {
          p.seen.push(fid);
          libWatch(fid);
        }
        save();
        if (p.items.every((x) => p.seen.includes(x))) {
          p.doneOn = p.doneOn || today();
          celebrate();
        } else delete p.doneOn;
      }
      break;
    }
    case 'pldel':
      S.plans = S.plans.filter((p) => p.id !== v);
      save();
      break;
    case 'plfriend': {
      const p = S.plans.find((x) => x.id === v);
      if (p) {
        p.fEps = (p.fEps || 0) + 1;
        save();
      }
      break;
    }
    case 'plsave':
    case 'cljoinyes': {
      const d = a === 'cljoinyes' ? clJoinDraft() : ui.pl;
      if (!d) break;
      if (d.kind === 'show') {
        const g = planGoal({ itemId: d.itemId, through: d.through });
        if (!g || (d.end && dayDiff(today(), d.end) < 0) || !schDraftOK(d)) break;
        let r = rec(d.itemId);
        const fr = d.friend || null;
        if (!r)
          S.records.push({
            id: 'r_' + d.itemId,
            itemId: d.itemId,
            status: 'progress',
            rating: null,
            date: today(),
            detail: { eps: 0 },
            stood: [],
            note: '',
            source: 'manual',
          });
        else if (r.status === 'planned' || r.status === 'stopped') {
          r.status = 'progress';
          r.detail = r.detail || {};
        }
        const se = epsDone(d.itemId),
          h = [...(fr || 'x')].reduce((a, ch) => a + ch.charCodeAt(0), 0);
        S.plans.push({
          id: 'p' + Date.now(),
          club: d.club || null,
          shared: d.club ? [] : (d.sh || []).slice(),
          by: 'me',
          kind: 'show',
          sch: mkSch(d, g.goal, se, 'ep'),
          itemId: d.itemId,
          through: Math.min(d.through, g.SE.length),
          end: d.end,
          start: d.from,
          startEps: se,
          friend: fr,
          fEps: fr ? Math.min(g.goal, se + (h % 5)) : 0,
        });
      } else if (d.kind === 'book') {
        const c = bkCalc(bkItems(d.bsel), d.bmode, d.end);
        if (!c.known || (d.end && c.late) || !schDraftOK(d)) break;
        const first = c.rows.find((r) => r.done < r.tot);
        if (first && !rec(first.id))
          S.records.push({
            id: 'r_' + first.id,
            itemId: first.id,
            status: 'progress',
            rating: null,
            date: today(),
            detail: d.bmode === 'audio' ? { format: 'Audiobook' } : {},
            stood: [],
            note: '',
            source: 'manual',
          });
        S.plans.push({
          id: 'p' + Date.now(),
          club: d.club || null,
          shared: d.club ? [] : (d.sh || []).slice(),
          by: 'me',
          kind: 'book',
          sch: mkSch(
            d,
            c.total,
            c.done,
            d.unit === 'ch' && d.bmode !== 'audio' && hasChap(c.ids) ? 'ch' : 'pg',
          ),
          ids: c.ids,
          mode: d.bmode,
          end: d.end,
          start: d.from,
          startDone: c.done,
          total: c.total,
          friends: (d.bfr || []).map((f) => {
            const h = [...f].reduce((a, ch) => a + ch.charCodeAt(0), 0);
            return { f, done: Math.min(c.total, Math.round(c.total * (0.04 + (h % 5) * 0.06))) };
          }),
        });
      } else if (d.spread) {
        const T = d.items.length;
        if (!T || !schDraftOK(d) || (d.end && d.end < today())) break;
        S.plans.push({
          id: 'p' + Date.now(),
          kind: 'films',
          items: d.items.slice(),
          end: d.end,
          start: d.from,
          sch: mkSch(d, T, 0, 'film'),
          seen: [],
          club: d.club || null,
          shared: d.club ? [] : (d.sh || []).slice(),
          by: 'me',
        });
      } else {
        if (!d.items.length) break;
        S.plans.push({
          id: 'p' + Date.now(),
          club: d.club || null,
          shared: d.club ? [] : (d.sh || []).slice(),
          by: 'me',
          kind: 'marathon',
          items: d.items.slice(),
          date: d.date,
          startTime: d.startTime,
          brk: d.brk,
          friend: d.friend || null,
        });
      }
      {
        const lp = S.plans[S.plans.length - 1];
        if (lp && !lp.end && lp.sch && lp.sch.dates.length)
          lp.end = lp.sch.dates[lp.sch.dates.length - 1];
        if (lp) {
          ui.plExp = lp.id;
          ui.plv = 'active';
        }
      }
      ui.pl = a === 'plsave' ? null : ui.pl;
      if (a === 'cljoinyes') {
        ui.tab = 'plans';
        ui.trail = [];
      }
      ui.plNew = false;
      ui.clJoin = null;
      save();
      break;
    }
    case 'ep': {
      const r = rec(v);
      if (r) {
        r.detail = r.detail || {};
        r.detail.eps = (r.detail.eps || 0) + 1;
        r.date = today();
        if (r.detail.epsFrom === 'netflix') r.detail.epsFrom = undefined;
        save();
        ui.epRate = v;
      }
      break;
    }
    case 'eprate': {
      const r = rec(v),
        e = document.getElementById('er-ep').value,
        sh = document.getElementById('er-show').value,
        en = document.getElementById('er-ep-note').value.trim().slice(0, 300),
        sn = document.getElementById('er-show-note').value.trim().slice(0, 2000);
      if (r) {
        if (e !== '' || en)
          (S.parts[v] = S.parts[v] || []).push({
            id: 'p' + Date.now().toString(36),
            name:
              ITEM[v].type === 'tv'
                ? epLabel(v, (r.detail || {}).eps || 0)
                : 'Episode ' + ((r.detail || {}).eps || ''),
            rating: e === '' ? null : Number(e),
            note: en,
            date: today(),
          });
        if (sh !== '') r.rating = Number(sh);
        r.note = sn;
        save();
      }
      ui.epRate = null;
      if (ui.progBack) {
        ui.prog = ui.progBack;
        ui.progBack = null;
      }
      break;
    }
    case 'epdone': {
      const r = rec(v);
      if (r) {
        r.status = 'done';
        r.date = today();
        save();
        celebrate();
      }
      ui.epRate = null;
      ui.progBack = null;
      break;
    }
    case 'saveall':
      ui.pick = v.split(',').filter((i) => ITEM[i]);
      break;
    case 'pick':
      ui.pick = [v];
      break;
    case 'closepick':
      ui.pick = null;
      break;
    case 'toggleinlist': {
      const ids = ui.pick || [],
        l = getList(v);
      if (!l) break;
      ids.every((i) => l.items.includes(i)) ? removeFromList(v, ids) : addToList(v, ids);
      save();
      break;
    }
    case 'newlist':
    case 'quicklist': {
      const inp = document.getElementById('newlist');
      const name = (a === 'quicklist' ? v : inp ? inp.value : '').trim().slice(0, 40);
      if (!name) break;
      let l = allLists().find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (!l) {
        l = { id: 'l' + Date.now().toString(36), name, items: [] };
        S.lists.push(l);
      }
      addToList(l.id, ui.pick || []);
      save();
      break;
    }
    case 'mklist': {
      const inp = document.getElementById('mk-name');
      const name = (inp ? inp.value : '').trim().slice(0, 40);
      if (!name) break;
      let l = allLists().find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (!l) {
        l = { id: 'l' + Date.now().toString(36), name, items: [] };
        S.lists.push(l);
      }
      ui.savedList = l.id;
      save();
      break;
    }
    case 'tgbk':
      ui.tgBk = ui.tgBk === v ? null : v;
      break;
    case 'ltadd': {
      if (ui.savedList !== 'all') {
        addToList(ui.savedList, [v]);
        save();
      }
      ui.ltq = '';
      break;
    }
    case 'addtolist': {
      const sel = document.getElementById('add-title');
      if (sel && sel.value && ui.savedList !== 'all') {
        addToList(ui.savedList, [sel.value]);
        save();
      }
      break;
    }
    case 'savedlist':
      ui.savedList = v;
      ui.renaming = false;
      break;
    case 'rmfrom': {
      if (ui.savedList === 'all') allLists().forEach((l) => removeFromList(l.id, [v]));
      else removeFromList(ui.savedList, [v]);
      save();
      break;
    }
    case 'renamelist': {
      const inp = document.getElementById('listname');
      const n = inp ? inp.value.trim().slice(0, 40) : '';
      const l = (S.lists || []).find((x) => x.id === ui.savedList);
      if (l && n) l.name = n;
      save();
      break;
    }
    case 'dellist': {
      if (ui.confirm !== 'dellist') {
        ui.confirm = 'dellist';
        setTimeout(() => {
          if (ui.confirm === 'dellist') {
            ui.confirm = null;
            render();
          }
        }, 4000);
        break;
      }
      ui.confirm = null;
      S.lists = S.lists.filter((x) => x.id !== ui.savedList);
      ui.savedList = 'all';
      save();
      break;
    }
    case 'save':
      if (!isSaved(v)) S.saved.push(v);
      save();
      break;
    case 'unsave':
      S.saved = S.saved.filter((x) => x !== v);
      save();
      break;
    case 'gsopen':
      ui.gs = true;
      ui.gsFocus = true;
      ui.gq = ui.gq || '';
      setTimeout(() => window.scrollTo(0, 0), 0);
      break;
    case 'gsclose':
      ui.gs = false;
      break;
    case 'gsfilter':
      ui.gsFilter = !ui.gsFilter;
      ui.gsFocus = false;
      break;
    case 'gstype':
      ui.gsType = v;
      ui.gsFocus = false;
      break;
    case 'gsq':
      ui.gq = v;
      ui.gsFocus = true;
      break;
    case 'gsclear':
      S.recentQ = [];
      save();
      ui.gsFocus = false;
      break;
    case 'ringfmt':
      ui.ringFmt = v;
      break;
    case 'ringmonth':
      ui.period = v;
      break;
    case 'tgfriend': {
      const g = ui.tg;
      const nx = g.friends.includes(v)
        ? g.friends.length > 1
          ? g.friends.filter((x) => x !== v)
          : g.friends
        : [...g.friends, v];
      g.friends = Object.keys(FRIENDS).filter((k) => nx.includes(k));
      g.pick = null;
      g.seen = [];
      break;
    }
    case 'tgfmt':
      ui.tg.fmt = v;
      ui.tg.pick = null;
      ui.tg.seen = [];
      break;
    case 'tgpick': {
      const g = ui.tg,
        all = blend(g.friends, g.fmt);
      if (!all.length) {
        g.pick = 'none';
        break;
      }
      let pool = all.slice(0, 6).filter((x) => !g.seen.includes(x.c.id));
      if (!pool.length) {
        g.seen = [];
        pool = all.slice(0, 6);
      }
      const w = pool.map((x) => Math.max(0.1, x.score)),
        tot = w.reduce((a, b) => a + b, 0);
      let r = Math.random() * tot,
        i = 0;
      for (; i < pool.length - 1 && r > w[i]; i++) r -= w[i];
      g.pick = pool[i].c.id;
      g.seen.push(g.pick);
      break;
    }
    case 'tgsave': {
      const fs = ui.tg.friends,
        ids = blend(fs, ui.tg.fmt)
          .filter((x) => !x.c.album)
          .slice(0, 10)
          .map((x) => x.c.id),
        name = 'Blend: you and ' + joinN(fs.map((f) => FRIENDS[f]));
      let l = allLists().find((x) => x.name === name);
      if (!l) {
        l = { id: 'l' + Date.now().toString(36), name, items: [] };
        S.lists.push(l);
      }
      addToList(l.id, ids);
      ui.tab = 'saved';
      ui.savedList = l.id;
      save();
      break;
    }
    case 'songmood':
      ui.songMood = ui.songMood === v ? null : v;
      break;
    case 'dismiss':
      ui.nfm = v;
      ui.nfmTags = [];
      break;
    case 'nfmtag': {
      const a = ui.nfmTags || (ui.nfmTags = []),
        i = a.indexOf(v);
      if (i > -1) a.splice(i, 1);
      else a.push(v);
      break;
    }
    case 'nfmhide': {
      if (ui.nfm && !S.dismissed.includes(ui.nfm)) S.dismissed.push(ui.nfm);
      ui.nfm = null;
      ui.nfmTags = [];
      ui.change = null;
      save();
      break;
    }
    case 'nfmsave': {
      const id = ui.nfm,
        tg = (ui.nfmTags || []).slice();
      if (id) {
        const c = ITEM[id],
          before = recs()
            .slice(0, 9)
            .map((x) => x.c.id);
        if (!S.dismissed.includes(id)) S.dismissed.push(id);
        if (tg.length) (S.notFor = S.notFor || []).push({ id, tags: tg, date: today() });
        const after = recs()
            .slice(0, 9)
            .map((x) => x.c.id),
          out = before.filter((i) => i !== id && !after.includes(i)),
          inn = after.filter((i) => !before.includes(i));
        ui.change = { id, tags: tg, type: c.type, out, inn: inn.slice(0, 3) };
        save();
      }
      ui.nfm = null;
      ui.nfmTags = [];
      break;
    }
    case 'nfmundo': {
      const ch = ui.change;
      if (ch) {
        S.dismissed = S.dismissed.filter((i) => i !== ch.id);
        S.notFor = (S.notFor || []).filter((n) => n.id !== ch.id);
        ui.change = null;
        save();
      }
      break;
    }
    case 'finundo': {
      const f = ui.fin,
        r = f && rec(f.id);
      if (r) {
        r.status = f.prev.status;
        r.date = f.prev.date;
        r.detail = f.prev.detail;
        if (ui.qlog === f.id) ui.qlog = null;
        ui.addRating = null;
      }
      ui.fin = null;
      save();
      break;
    }
    case 'finclose':
      ui.fin = null;
      break;
    case 'wkdismiss':
      S.weekSeen = ymd(weekDue());
      save();
      break;
    case 'wkopen':
      S.weekSeen = ymd(weekDue());
      ui.period = 'week';
      ui.rcList = null;
      ui.tab = 'recap';
      save();
      break;
    case 'ntest':
      ui.ntest = !ui.ntest;
      break;
    case 'wcimg':
      wcImage();
      return;
    case 'mode':
      if (['system', 'light', 'dark'].includes(v)) {
        S.mode = v;
        save();
      }
      break;
    case 'pal':
      if (PALS.some((x) => x[0] === v)) {
        S.palette = v;
        save();
      }
      break;
    case 'chgclose':
      ui.change = null;
      break;
    case 'nfmremove': {
      S.notFor = (S.notFor || []).filter((n) => n.id !== v);
      S.dismissed = S.dismissed.filter((i) => i !== v);
      save();
      break;
    }
    case 'logthis':
    case 'adddone':
      ui.add = false;
      ui.qlog = v;
      ui.qlogDone = a === 'adddone' ? v : null;
      ui.editing = null;
      ui.pick = null;
      break;
    case 'addnow':
      markInProgress(v);
      save();
      break;
    case 'gotolog':
    case 'add':
      ui.add = true;
      ui.pick = null;
      ui.qlog = null;
      break;
    case 'addcont': {
      const r = rec(v);
      if (r) {
        r.status = 'progress';
        r.detail = r.detail || {};
        r.date = today();
        save();
      }
      break;
    }
    case 'edit':
      ui.add = false;
      ui.qlog = v;
      ui.qlogDone = null;
      ui.editing = null;
      ui.pick = null;
      break;
    case 'cancel':
      ui.nfm = null;
      ui.next = null;
      ui.song = null;
      ui.add = false;
      ui.qrate = null;
      ui.addRating = null;
      ui.prog = (ui.epRate && ui.progBack) || null;
      ui.progBack = null;
      ui.editing = null;
      ui.qlog = null;
      ui.qlogDone = null;
      ui.epRate = null;
      break;
    case 'remove':
      S.records = S.records.filter((r) => r.itemId !== v);
      save();
      break;
    case 'selmode':
      ui.libSelMode = !ui.libSelMode;
      ui.libSel = [];
      ui.libSelMsg = '';
      ui.confirm = null;
      break;
    case 'selrec': {
      const l = ui.libSel || (ui.libSel = []);
      const i = l.indexOf(v);
      if (i >= 0) l.splice(i, 1);
      else l.push(v);
      ui.confirm = null;
      break;
    }
    case 'selnone':
      ui.libSel = [];
      ui.confirm = null;
      break;
    case 'selmove': {
      const sel = ui.libSel || [];
      S.records.forEach((r) => {
        if (sel.includes(r.itemId)) {
          r.status = v;
        }
      });
      ui.libSel = [];
      ui.libSelMsg =
        'Moved ' +
        sel.length +
        ' to ' +
        {
          planned: 'Planned',
          progress: 'In progress',
          done: 'Finished',
          stopped: 'Did not finish',
        }[v] +
        '.';
      save();
      break;
    }
    case 'selall': {
      ui.libSel = S.records
        .filter(
          (r) =>
            (ui.libType === 'all' || ITEM[r.itemId].type === ui.libType) &&
            (ui.libStatus === 'all' || r.status === ui.libStatus) &&
            (!ui.libTag || (r.ctags || []).includes(ui.libTag)),
        )
        .map((r) => r.itemId);
      ui.confirm = null;
      break;
    }
    case 'selremove': {
      const sel = ui.libSel || [];
      if (!sel.length) break;
      if (ui.confirm !== 'selremove') {
        ui.confirm = 'selremove';
        setTimeout(() => {
          if (ui.confirm === 'selremove') {
            ui.confirm = null;
            render();
          }
        }, 4000);
        break;
      }
      ui.confirm = null;
      S.records = S.records.filter((r) => !sel.includes(r.itemId));
      S.extra = (S.extra || []).filter((x) => {
        if (S.records.some((r) => r.itemId === x.id)) return true;
        const i = CATALOG.indexOf(x);
        if (i >= 0) CATALOG.splice(i, 1);
        delete ITEM[x.id];
        return false;
      });
      ui.libSel = [];
      save();
      break;
    }
    case 'saverec': {
      const it = ITEM[v];
      const st = document.getElementById('f-status').value;
      const nr = document.getElementById('f-norating').checked || st === 'planned';
      const d = {};
      const fd = document.getElementById('f-detail');
      if (fd && fd.value !== '') {
        if (it.type === 'book') d.format = fd.value;
        else if (it.type === 'music') d.plays = Number(fd.value);
        else d.eps = Number(fd.value);
      }
      const pf = document.getElementById('f-platform');
      if (pf && pf.value) d.platform = pf.value;
      const old = rec(v);
      S.records = S.records.filter((r) => r.itemId !== v);
      if (old && old.detail) {
        if (old.detail.playsFrom && d.plays === old.detail.plays) {
          d.playsFrom = old.detail.playsFrom;
          d.ms = old.detail.ms;
        }
        if (old.detail.epsFrom && d.eps === old.detail.eps) d.epsFrom = old.detail.epsFrom;
        ['pct', 'page', 'pages'].forEach((k) => {
          if (old.detail[k] != null) d[k] = old.detail[k];
        });
      }
      S.records.push({
        id: 'r_' + v,
        itemId: v,
        status: st,
        rating:
          nr || document.getElementById('f-rating').value === ''
            ? null
            : Number(document.getElementById('f-rating').value),
        date: st === 'planned' ? null : document.getElementById('f-date').value || today(),
        started:
          st === 'planned' ? undefined : document.getElementById('f-started').value || undefined,
        detail: d,
        stood: [...document.querySelectorAll('.stood:checked')].map((x) => x.value),
        note: document.getElementById('f-note').value.slice(0, 2000),
        attrs: Object.fromEntries(
          ATTRS.map((a) => [a[0], document.getElementById('a-' + a[0])])
            .filter(([_k, e]) => e && e.value !== '')
            .map(([k, e]) => [k, Number(e.value)]),
        ),
        ctags: [...document.querySelectorAll('#ctagbox [aria-pressed="true"]')]
          .map((x) => x.dataset.ctag)
          .slice(0, 12),
        source: old && old.source === 'import' ? 'import' : 'manual',
        sourceDetail: old && old.source === 'import' ? old.sourceDetail : undefined,
      });
      {
        const nrec = S.records[S.records.length - 1],
          pr = document.getElementById('f-prior');
        if (old) {
          nrec.history = (old.history || []).map((x) => Object.assign({}, x));
          nrec.ratedOn = old.ratedOn;
          nrec.ratedPass = old.ratedPass;
          if (nrec.rating != null && old.rating != null && nrec.rating !== old.rating) {
            nrec.history.push(mkPast(old));
            nrec.ratedOn = today();
            nrec.ratedPass = (old.rounds || []).length;
          } else if (nrec.rating != null && old.rating == null) {
            nrec.ratedOn = today();
            nrec.ratedPass = (old.rounds || []).length;
          }
        } else if (nrec.rating != null) {
          nrec.ratedOn = today();
          nrec.ratedPass = 0;
        }
        if (!nrec.history || !nrec.history.length) delete nrec.history;
        if (old && old.rounds && old.rounds.length) nrec.rounds = old.rounds;
        if (pr) {
          if (pr.value !== '' && Number(pr.value) > 0)
            nrec.prior = Math.min(99, Math.floor(Number(pr.value)));
        } else if (old && old.prior) nrec.prior = old.prior;
      }
      {
        const nv = rec(v),
          vi = document.getElementById('f-vlink'),
          vl = vi ? vlNorm(vi.value) : null;
        if (nv && vl) nv.vlink = vl.url;
      }
      {
        const nr = rec(v);
        if (nr && nr.status === 'done' && !(old && old.status === 'done') && nextPicks(v).length)
          ui.next = v;
      }
      ui.editing = null;
      if (!ui.qlog) ui.tab = 'recs';
      ui.fin = null;
      ui.qlog = null;
      ui.qlogDone = null;
      ui.addRating = null;
      save();
      break;
    }
    case 'pin':
      S.over[v] = Object.assign({}, ov(v), { pinned: !ov(v).pinned });
      save();
      break;
    case 'block':
      S.over[v] = Object.assign({}, ov(v), { blocked: true });
      save();
      break;
    case 'unblock':
      S.over[v] = Object.assign({}, ov(v), { blocked: false });
      save();
      break;
    case 'notransfer':
      S.over[v] = Object.assign({}, ov(v), { noTransfer: !ov(v).noTransfer });
      save();
      break;
    case 'samplecsv':
      importCSV(SAMPLE_CSV, 'SAMPLE file');
      markImp('csvfile', 'sample file', true);
      break;
    case 'samplesp':
      importSpotify([sampleSpotify()], 'SAMPLE file');
      markImp('spfiles', 'sample file', true);
      break;
    case 'samplenf':
      importNetflix(SAMPLE_NF, 'SAMPLE file');
      markImp('nffile', 'sample file', true);
      break;
    case 'samplegr':
      importGoodreads(SAMPLE_GR, 'SAMPLE file');
      markImp('grfile', 'sample file', true);
      break;
    case 'pairtype':
      ui.pairType = v;
      break;
    case 'vibe':
      ui.vibe = v;
      break;
    case 'bwpick':
      ui.bw = v;
      break;
    case 'pairpick':
      ui.pairFrom = v;
      ui.tab = 'pairs';
      break;
    case 'spconnect':
      S.spotify = { on: true, since: today(), syncs: 0 };
      save();
      ui.importMsg = {
        title: 'Connected (simulated)',
        lines: [
          'No real connection was made. In a real build you would approve access on Spotify’s own page, and plays from that moment on would be collected. Plays from before today only come from the history file.',
        ],
      };
      break;
    case 'spdisc':
      S.spotify = { on: false, syncs: 0 };
      save();
      ui.importMsg = {
        title: 'Disconnected',
        lines: [
          'Syncing stopped. Plays already imported stay until you delete imported data below.',
        ],
      };
      break;
    case 'spsync': {
      if (!S.spotify || !S.spotify.on) break;
      const n = (S.spotify.syncs || 0) + 1;
      S.spotify.syncs = n;
      const id = ['m6', 'm8', 'm3'][(n - 1) % 3];
      for (let i = 0; i < 3; i++) S.playKeys.push('sim|' + n + '|' + i);
      const ok = applyPlays(id, 3, 3 * 210000, today(), 'simulated', 'SAMPLE sync');
      save();
      ui.importMsg = {
        title: 'Simulated sync #' + n,
        lines: [
          ok
            ? `3 invented new plays were added to <b>${esc(ITEM[id].title)}</b>.`
            : `<b>${esc(ITEM[id].title)}</b>: you entered plays yourself, so your number was kept.`,
          'A real sync would fetch up to the 50 most recent plays, skip any already counted, and add the rest.',
        ],
      };
      break;
    }
    case 'delsample':
    case 'delimport':
    case 'resetall':
    case 'delacct':
      if (ui.confirm !== a) {
        ui.confirm = a;
        setTimeout(() => {
          if (ui.confirm === a) {
            ui.confirm = null;
            render();
          }
        }, 4000);
        break;
      }
      ui.confirm = null;
      if (a === 'delsample') S.records = S.records.filter((r) => r.source !== 'sample');
      if (a === 'delimport') {
        S.records = S.records.filter((r) => r.source !== 'import' && r.source !== 'simulated');
        S.records.forEach((r) => {
          const d = r.detail || {};
          if (d.playsFrom) {
            delete d.plays;
            delete d.ms;
            delete d.playsFrom;
          }
          if (d.epsFrom) {
            delete d.eps;
            delete d.epsFrom;
          }
        });
        S.batches = [];
        S.playKeys = [];
        S.imports = {};
        S.spotify = { on: false, syncs: 0 };
        S.extra = (S.extra || []).filter((x) => {
          if (S.records.some((r) => r.itemId === x.id)) return true;
          const i = CATALOG.indexOf(x);
          if (i >= 0) CATALOG.splice(i, 1);
          delete ITEM[x.id];
          return false;
        });
      }
      if (a === 'resetall' || a === 'delacct') {
        S = blank();
        ui.au = freshAu();
        ui.intro = freshIntro();
        ui.tab = 'recs';
      }
      ui.importMsg = null;
      save();
      break;
    case 'copyshare': {
      const t = ui.share || '';
      const box = document.getElementById('sharebox');
      const show = () => {
        box.innerHTML =
          '<pre class="share" tabindex="0">' +
          esc(t) +
          '</pre><p class="note">Select and copy the text above.</p>';
      };
      try {
        navigator.clipboard.writeText(t).then(() => {
          box.innerHTML = '<p class="good">Copied.</p>';
        }, show);
      } catch (x) {
        show();
      }
      return;
    }
  }
  if (ui.tab !== tab0) ui.trail = [];
  go();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id && t.id.indexOf('cl-pub-') === 0) {
    const c = (S.clubs || []).find((x) => x.id === t.id.slice(7));
    if (c) {
      c.pub = t.checked;
      save();
      render();
    }
    return;
  }
  if (t.dataset && t.dataset.act === 'schrem') {
    const p = S.plans.find((x) => x.id === t.dataset.v);
    if (p && p.sch) {
      p.sch.remind = p.sch.remind || { on: false, time: '08:00' };
      p.sch.remind.on = t.checked;
      save();
    }
    render();
    return;
  }
  if (t.id === 'au-priv') {
    ui.au.privacy = t.value;
    render();
    return;
  }
  if (t.dataset && t.dataset.act === 'rvpriv') {
    if (S.acct) {
      S.acct.revPriv = t.value;
      save();
    }
    render();
    return;
  }
  if (t.dataset && t.dataset.act === 'acpriv') {
    S.acct.privacy = t.value;
    save();
    render();
    return;
  }
  if (t.id === 'au-photo') {
    const f = t.files[0];
    if (f) {
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => {
          const sq = Math.min(im.width, im.height),
            cv = document.createElement('canvas');
          cv.width = cv.height = 160;
          cv.getContext('2d').drawImage(
            im,
            (im.width - sq) / 2,
            (im.height - sq) / 2,
            sq,
            sq,
            0,
            0,
            160,
            160,
          );
          ui.au.photo = cv.toDataURL('image/jpeg', 0.8);
          ui.au.err = '';
          render();
        };
        im.onerror = () => {
          ui.au.err = 'That file isn’t an image we can read.';
          render();
        };
        im.src = String(rd.result);
      };
      rd.readAsDataURL(f);
    }
    return;
  }

  if (t.id && t.id.indexOf('pl-') === 0 && t.id !== 'pl-q' && t.id !== 'pl-sq' && ui.pl) {
    const d = ui.pl;
    if (t.id === 'pl-item') {
      d.itemId = t.value;
      d.through = 99;
    } else if (t.id === 'pl-through') d.through = +t.value;
    else if (t.id === 'pl-end' && t.value) d.end = t.value;
    else if (t.id === 'pl-gap') d.gap = +t.value || 1;
    else if (t.id === 'pl-from' && t.value) {
      d.from = t.value;
      if (d.end && d.end < d.from) d.end = d.from;
    } else if (t.id === 'pl-rem') d.remind = t.checked;
    else if (t.id === 'pl-club') {
      d.club = t.value;
      if (t.value) {
        d.friend = '';
        d.bfr = [];
        d.sh = [];
      }
    } else if (t.id.indexOf('pl-sh-') === 0) {
      const f = t.id.slice(6);
      d.sh = (d.sh || []).filter((x) => x !== f);
      if (t.checked) d.sh.push(f);
    } else if (t.id === 'pl-pace') {
      d.pace = Math.max(0, Math.floor(+t.value || 0)) || null;
      const td = draftTD(d),
        sg = td && d.pace && d.end ? schSuggest(d, td.T, td.D) : null;
      d.from = sg && sg.ok ? sg.start : today();
    } else if (t.id === 'pl-rtime' && t.value) d.rtime = t.value;
    else if (t.id === 'pl-friend') d.friend = t.value;
    else if (t.id === 'pl-date' && t.value) d.date = t.value;
    else if (t.id === 'pl-start' && t.value) d.startTime = t.value;
    else if (t.id === 'pl-brk') d.brk = Math.max(0, Math.min(120, +t.value || 0));
    else if (t.id === 'pl-bsel') d.bsel = t.value;
    else if (t.id === 'pl-bmode') d.bmode = t.value;
    render();
    return;
  }
  if (t.id === 'bk-speed') {
    S.bk.speed = Math.max(0, Math.min(500, +t.value || 0)) || null;
    save();
    render();
    return;
  }
  if (t.id && t.id.indexOf('sfav-') === 0) {
    const ids = [0, 1, 2, 3, 4]
      .map((i) => document.getElementById('sfav-' + i).value)
      .filter(Boolean);
    S.profile.favs.song = [...new Set(ids)];
    save();
    render();
    return;
  }
  if (t.id && t.id.indexOf('fav-') === 0) {
    const ids = [0, 1, 2, 3, 4]
      .map((i) => document.getElementById('fav-' + i).value)
      .filter(Boolean);
    S.profile.favs[ui.ptab] = [...new Set(ids)];
    save();
    render();
    return;
  }
  if (t.id === 'cover-file') {
    const f = t.files[0],
      id = t.dataset.v;
    if (f) {
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => {
          const sc = Math.min(1, 300 / im.width),
            cv = document.createElement('canvas');
          cv.width = Math.round(im.width * sc);
          cv.height = Math.round(im.height * sc);
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
          S.covers[id] = cv.toDataURL('image/jpeg', 0.8);
          save();
          render();
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    }
  } else if (t.id === 'ep-season') {
    ui.sel[t.dataset.id] = Number(t.value);
    render();
  } else if (t.id === 'pg-season') {
    const id = ui.prog,
      SE = SEASONS[id] || [],
      c = SE[Number(t.value) - 1] || 0;
    document.getElementById('pg-ep').innerHTML = Array.from(
      { length: c },
      (_, i) => `<option value="${i + 1}">Episode ${i + 1}</option>`,
    ).join('');
  } else if (t.id === 'p-season') {
    const id = ui.trail[ui.trail.length - 1],
      sn = Number(t.value),
      other = sn === 0,
      ep = document.getElementById('p-ep');
    document.getElementById('w-other').hidden = !other;
    document.getElementById('w-ep').hidden = other;
    if (!other && ep && ep.tagName === 'SELECT') ep.innerHTML = epOpts(id, sn);
  } else if (t.id === 'f-status') {
    const v = t.value,
      plan = v === 'planned',
      fs = document.getElementById('f-started'),
      fd = document.getElementById('f-date');
    document.getElementById('w-started').hidden = plan;
    document.getElementById('w-date').hidden = plan;
    document.getElementById('l-date').textContent =
      v === 'done' ? 'Date finished' : v === 'stopped' ? 'Date stopped' : 'Last activity';
    if (!plan) {
      if (v === 'progress' && !fs.value) fs.value = today();
      fd.value = today();
    }
  } else if (t.id === 'period') {
    ui.period = t.value;
    render();
  } else if (t.id === 'mgoal') {
    S.monthGoal = Math.max(1, Math.min(99, +t.value || 10));
    save();
    render();
  } else if (t.id === 'nwk') {
    S.notif = Object.assign({}, S.notif, { weekly: t.checked });
    save();
    render();
  } else if (t.id === 'nday') {
    S.notif = Object.assign({}, S.notif, { day: +t.value });
    save();
    render();
  } else if (t.id === 'ntime') {
    if (/^\d{2}:\d{2}$/.test(t.value)) {
      S.notif = Object.assign({}, S.notif, { time: t.value });
      save();
      render();
    }
  } else if (t.id === 'autocov') {
    S.autoCovers = t.checked;
    save();
    if (t.checked) {
      covOff = false;
      covSeen.clear();
    }
    render();
  } else if (t.id === 'celeb') {
    S.celebrate = t.checked;
    save();
    render();
  } else if (t.id === 'datefmt') {
    S.dateFmt = t.value;
    save();
    render();
  } else if (t.id === 'pat-fmt') {
    ui.patFmt = t.value;
    render();
  } else if (t.id === 'f-norating') {
    const sp = document.getElementById('sp-f-rating');
    sp.classList.toggle('off', t.checked);
    if (t.checked) setSP('f-rating', null);
    else if (document.getElementById('f-rating').value === '') setSP('f-rating', 4);
  } else if (t.id === 'br-sort') {
    ui.br.sort = t.value;
    render();
  } else if (t.id === 'gen-skip') {
    ui.gen.skip = t.checked;
    ui.gen.res = null;
    ui.gen.none = false;
    ui.gen.seen = [];
    render();
  } else if (t.id === 'crossOnly') {
    ui.recCross = t.checked;
    render();
  } else if (t.dataset && t.dataset.act === 'istart') {
    ui.intro.start = t.value;
  } else if (t.id === 'pairfrom') {
    ui.pairFrom = t.value;
    render();
  } else if (t.id === 'pairCross') {
    ui.pairCross = t.checked;
    render();
  } else if (['spfiles', 'grfile', 'nffile', 'csvfile'].includes(t.id) && t.files.length) {
    const nm = [...t.files].map((f) => f.name).join(', '),
      id = t.id,
      done = () => {
        markImp(id, nm);
        render();
      };
    if (id === 'spfiles')
      Promise.all([...t.files].map((f) => f.text())).then((tx) => {
        importSpotify(tx, 'your files');
        done();
      });
    else if (id === 'grfile')
      t.files[0].text().then((x) => {
        importGoodreads(x, 'your file');
        done();
      });
    else if (id === 'nffile')
      t.files[0].text().then((x) => {
        importNetflix(x, 'your file');
        done();
      });
    else {
      const rd = new FileReader();
      rd.onload = () => {
        importCSV(String(rd.result), 'your file');
        done();
      };
      rd.readAsText(t.files[0]);
    }
  }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'f-vlink') {
    const el = document.getElementById('vl-note');
    if (el) el.textContent = vlMsg(t.value);
    return;
  }
  if (t.id === 'pl-q') {
    ui.plq = t.value;
    drawPlSug();
    return;
  }
  if (t.id === 'pl-sq') {
    ui.plsq = t.value;
    drawShowSug();
    return;
  }
  if (t.id === 'cl-new') {
    ui.clNew = t.value;
    return;
  }
  if (t.id === 'lt-q') {
    ui.ltq = t.value;
    const cur = allLists().find((l) => l.id === ui.savedList),
      el = document.getElementById('lt-res');
    if (cur && el) el.innerHTML = ltHTML(cur);
    return;
  }
  if (t.id === 'cl-dq') {
    ui.clDq = t.value;
    const el = document.getElementById('cl-disc');
    if (el) el.innerHTML = discHTML();
    return;
  }
  if (t.id === 'cl-ren') {
    ui.clRen = t.value;
    return;
  }
  if (t.id === 'gs-q') {
    ui.gq = t.value;
    drawGs();
    return;
  }
  if (t.id && t.id.indexOf('au-') === 0) {
    const k = {
      'au-email': 'email',
      'au-code': 'codeIn',
      'au-user': 'username',
      'au-name': 'name',
    }[t.id];
    if (k) ui.au[k] = t.value;
    if (t.id === 'au-user') {
      const u = t.value.toLowerCase().trim(),
        er = unameErr(u),
        m = document.getElementById('au-user-msg'),
        g = document.getElementById('au-user-go');
      if (m) {
        m.textContent = !u ? '' : er || '@' + u + ' is available.';
        m.className = er ? 'bad' : 'good';
      }
      if (g) g.disabled = !u || !!er;
    }
    return;
  }
  if (t.id === 'logq') {
    ui.logQ = t.value;
    drawLogResults();
  } else if (t.classList && t.classList.contains('attr-range')) {
    const k = t.dataset.k;
    document.getElementById('a-' + k).value = t.value;
    document.getElementById('ao-' + k).textContent = t.value + ' / 5';
  } else if (t.id === 'pg-pct' || t.id === 'pg-page' || t.id === 'pg-total') {
    const pc = document.getElementById('pg-pct'),
      pg = document.getElementById('pg-page'),
      tt = document.getElementById('pg-total'),
      tot = tt ? Number(tt.value) || 0 : 0;
    if (t.id === 'pg-pct') {
      if (pg && tot) pg.value = Math.round((Number(pc.value) * tot) / 100);
    } else if (tot && pg && pg.value !== '') {
      pc.value = Math.max(0, Math.min(100, Math.round((Number(pg.value) / tot) * 100)));
    }
    document.getElementById('pg-out').textContent = pc.value + '%';
  }
});
