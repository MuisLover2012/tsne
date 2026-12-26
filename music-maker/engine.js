// The band: loads real recorded notes, plays a composed song live, and renders it to a file. Every sound is a recording; nothing is synthesised.
// Use: const e = new MusicEngine("samples/web/"); await e.load(); await e.prepare(notes, song); e.play(notes, song); const buf = await e.render(notes, song).
{
  const db = x => 10 ** (x / 20),
    clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PIECE = {
    kick: 0.95,
    snare: 0.7,
    rim: 0.5,
    hat: 0.26,
    hatfoot: 0.3,
    hatopen: 0.32,
    ride: 0.34,
    crash: 0.42,
    tomhi: 0.7,
    tomlo: 0.8,
    stir: 0.3,
    slap: 0.5,
    cajon: 0.85,
    clap: 0.4,
    swell: 0.35,
    gong: 0.5,
  };
  const KIT = { kit: 1, brushes: 0.9, hand: 0.85, orch: 0.9, rock: 1 };
  const SEND = {
    Drums: 0.45,
    Basses: 0.2,
    Strings: 1.15,
    Wind: 1.1,
    Brass: 1.1,
    "Bells and bars": 1.1,
    Keys: 0.8,
    Guitars: 0.75,
    Plucked: 0.9,
  };
  const RELEASE = {
    Keys: 0.28,
    Guitars: 0.13,
    Basses: 0.1,
    Plucked: 0.7,
    "Bells and bars": 1.2,
    Strings: 0.35,
    Wind: 0.16,
    Brass: 0.18,
  };
  const TRIM = { Basses: 0.66, dbass: 0.7, violin: 0.85, organ: 0.8 }; // instruments whose recordings come out stronger than their share
  const TAIL = 5;

  class MusicEngine {
    constructor(base) {
      this.base = base;
      this.packs = {};
      this.bufs = new Map();
      this.live = null;
      this.volume = 1;
    }
    async load() {
      const r = await fetch(this.base + "samples.json");
      if (!r.ok) throw Error("The instrument list didn't load.");
      return (this.cat = await r.json());
    }
    // ---- choosing and loading recordings
    // The recording that fits a note best: right loudness layer, nearest pitch, and a different take each time where there are several.
    pick(inst, n, i) {
      const c = this.cat[inst];
      if (c.kit) {
        const rows = c.p[n.p],
          L = Math.max(...rows.map(r => r[0])) + 1,
          l = clamp(Math.floor(((n.v - 0.1) / 0.8) * L), 0, L - 1),
          list = rows.filter(r => r[0] === l),
          row = (list.length ? list : rows)[i % (list.length || rows.length)];
        return { row, key: inst + "/" + n.p + row[0] + row[1], off: row[3], len: row[4], dur: row[2], rate: 1 };
      }
      const L = c.layers;
      let l = clamp(Math.floor(((n.v - 0.12) / 0.72) * L), 0, L - 1),
        best = null;
      for (const pass of [0, 1]) {
        for (const r of c.s) {
          if (!pass && r[1] !== l) continue;
          const d = Math.abs(r[0] - n.m) + (r[0] < n.m ? 0.2 : 0);
          if (!best || d < best.d - 1e-6) best = { d, m: r[0], l: r[1] };
        }
        if (best && best.d < 7) break;
        best = pass ? best : null;
      }
      const takes = c.s.filter(r => r[0] === best.m && r[1] === best.l),
        row = takes[i % takes.length];
      return {
        row,
        key: inst + "/" + row[0] + "_" + row[1] + "_" + row[2],
        off: row[6],
        len: row[7],
        dur: row[5],
        rate: 2 ** ((n.m - row[0] - row[3] / 100) / 12),
      };
    }
    wanted(comp, song) {
      const w = new Map();
      for (const p of song.parts)
        (comp.parts[p.id] || []).forEach((n, i) => {
          const s = this.pick(p.inst, n, i);
          if (!this.bufs.has(s.key)) w.set(s.key, { inst: p.inst, ...s });
        });
      return w;
    }
    async pack(inst, tell) {
      return (this.packs[inst] ??= (async () => {
        const r = await fetch(this.base + inst + ".mp3");
        if (!r.ok) throw Error(this.cat[inst].name + " didn't load.");
        const size = this.cat[inst].bytes,
          out = new Uint8Array(size);
        let at = 0;
        if (r.body?.getReader) {
          const rd = r.body.getReader();
          for (;;) {
            const { done, value } = await rd.read();
            if (done) break;
            if (at + value.length > size) throw Error("The recordings changed. Reload the page.");
            out.set(value, at);
            at += value.length;
            tell?.(value.length);
          }
        } else out.set(new Uint8Array(await r.arrayBuffer()));
        return out.buffer;
      })().catch(e => {
        delete this.packs[inst];
        throw e;
      }));
    }
    async prepare(comp, song, progress) {
      const w = this.wanted(comp, song);
      if (!w.size) return;
      const insts = [...new Set([...w.values()].map(s => s.inst))],
        fresh = insts.filter(i => !this.packs[i]),
        total = fresh.reduce((a, i) => a + this.cat[i].bytes, 0) || 1;
      let got = 0;
      const packs = Object.fromEntries(
        await Promise.all(
          insts.map(async i => [
            i,
            await this.pack(i, n => {
              got += n;
              progress?.((got / total) * 0.8);
            }),
          ]),
        ),
      );
      const dec = (this.dec ??= new OfflineAudioContext(2, 1, 44100)),
        list = [...w.entries()];
      let done = 0;
      const work = async () => {
        for (let e; (e = list.pop()); ) {
          const [k, s] = e;
          this.bufs.set(k, await dec.decodeAudioData(packs[s.inst].slice(s.off, s.off + s.len)));
          progress?.(0.8 + (0.2 * ++done) / w.size);
        }
      };
      await Promise.all([work(), work(), work(), work()]);
    }
    // ---- the mixing desk
    room(ctx, size) {
      // an echo pattern for the space around the players
      const secs = 0.5 + size * 4,
        n = Math.floor(ctx.sampleRate * secs),
        b = ctx.createBuffer(2, n, ctx.sampleRate);
      let s = 12345;
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        let lp = 0;
        for (let i = 0; i < n; i++) {
          s = (Math.imul(s, 1664525) + 1013904223) | 0;
          const t = i / n,
            k = 0.55 - 0.45 * t;
          lp += k * (s / 2147483648 - lp);
          d[i] = lp * (1 - t) ** 2 * Math.exp(-4.2 * t) * Math.min(1, i / (ctx.sampleRate * 0.004));
        }
      }
      return b;
    }
    level(comp, song) {
      let e = 0;
      for (const p of song.parts) {
        const c = this.cat[p.inst];
        if (!p.mute)
          for (const n of comp.parts[p.id] || []) e += (p.vol * n.v ** 1.5) ** 2 * Math.min(n.d, 2) * (c.kit ? 0.5 : 1);
      }
      return clamp(0.62 / Math.sqrt(e / comp.beats + 0.002), 0.8, 3.4);
    }
    desk(ctx, comp, song, stem) {
      const N = (t, o) => Object.assign(ctx["create" + t](), o),
        inp = ctx.createGain(),
        wet = ctx.createGain(),
        conv = N("Convolver", { buffer: this.room(ctx, song.room) }),
        out = ctx.createGain();
      let end = inp;
      inp.gain.value = this.level(comp, song);
      const chain = n => {
        end.connect(n);
        end = n;
      };
      wet.gain.value = 0.25 + song.room * 1.3;
      const hp = N("BiquadFilter", { type: "highpass" });
      hp.frequency.value = 180;
      const wetIn = ctx.createGain();
      wetIn.connect(hp);
      hp.connect(conv);
      conv.connect(wet);
      wet.connect(inp);
      const lp = N("BiquadFilter", { type: "lowpass" });
      lp.frequency.value = Math.min(19000, 19000 * 0.15 ** song.warm);
      lp.Q.value = 0.4;
      const sh = N("BiquadFilter", { type: "lowshelf" });
      sh.frequency.value = 220;
      sh.gain.value = song.warm * 3;
      chain(lp);
      chain(sh);
      if (song.wear > 0.01) {
        const dl = ctx.createDelay(0.1);
        dl.delayTime.value = 0.02;
        for (const [f, a] of [
          [0.55, 0.0017],
          [6.3, 0.00009],
        ]) {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.frequency.value = f;
          g.gain.value = a * song.wear;
          o.connect(g);
          g.connect(dl.delayTime);
          o.start();
        }
        chain(dl); // a tape that runs a little unevenly
        const ws = ctx.createWaveShaper(),
          k = 1 + song.wear * 1.6,
          cv = new Float32Array(1025);
        for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * k) / k;
        ws.curve = cv;
        chain(ws);
        const h2 = N("BiquadFilter", { type: "highpass" });
        h2.frequency.value = 30 + song.wear * 70;
        chain(h2);
      }
      if (!stem) {
        const cp = ctx.createDynamicsCompressor();
        cp.threshold.value = -16;
        cp.ratio.value = 2.4;
        cp.attack.value = 0.012;
        cp.release.value = 0.22;
        cp.knee.value = 14;
        chain(cp);
      }
      chain(out);
      out.connect(ctx.destination);
      const solo = song.parts.some(p => p.solo),
        strips = {};
      for (const p of song.parts) {
        const g = ctx.createGain(),
          pan = ctx.createStereoPanner?.() ?? ctx.createGain(),
          send = ctx.createGain();
        g.gain.value = stem ? (p.id === stem ? p.vol : 0) : p.mute || (solo && !p.solo) ? 0 : p.vol;
        if (pan.pan) pan.pan.value = p.pan;
        send.gain.value = SEND[this.cat[p.inst].fam] ?? 0.8;
        g.connect(pan);
        pan.connect(inp);
        pan.connect(send);
        send.connect(wetIn);
        strips[p.id] = g;
      }
      return { out, strips };
    }
    // One note: the recording, bent to pitch, shaped to its length. Long bowed or blown notes change bow or breath when the recording runs out.
    note(ctx, dest, inst, n, i, when, secs) {
      const c = this.cat[inst],
        s = this.pick(inst, n, i),
        buf = this.bufs.get(s.key);
      if (!buf) return [];
      const nodes = [];
      const hit = (at, from, len, vol, inT, outT) => {
        const src = ctx.createBufferSource(),
          g = ctx.createGain();
        src.buffer = buf;
        src.playbackRate.value = s.rate;
        at = Math.max(at, ctx.currentTime);
        g.gain.setValueAtTime(inT ? 0 : vol, at);
        if (inT) g.gain.linearRampToValueAtTime(vol, at + inT);
        const off = Math.max(at + inT, at + len);
        g.gain.setValueAtTime(vol, off);
        g.gain.linearRampToValueAtTime(vol * 0.3, off + outT * 0.35);
        g.gain.linearRampToValueAtTime(0, off + outT);
        src.connect(g);
        g.connect(dest);
        src.start(at, from);
        src.stop(off + outT + 0.02);
        nodes.push(src);
        src.onended = () => g.disconnect();
      };
      if (c.kit) {
        hit(when, 0, Math.max(0, s.dur - 0.05), PIECE[n.p] * KIT[inst] * n.v ** 1.35 * 1.05, 0, 0.04);
        return nodes;
      }
      const vol = db(s.row[4]) * n.v ** 1.35 * 1.9 * (TRIM[inst] ?? TRIM[c.fam] ?? 1),
        rel = RELEASE[c.fam] ?? 0.2,
        real = s.dur / s.rate;
      if (!c.sus) {
        hit(when, 0, Math.min(secs, real - 0.02), vol, 0, Math.min(rel, Math.max(0.02, real - secs)));
        return nodes;
      }
      const lag = c.lag || 0.05,
        short = secs < 0.45,
        from = short ? lag * 0.6 : 0.01,
        soft = short ? 0.025 : Math.min(0.08, secs * 0.1),
        early = Math.min(short ? 0.04 : 0.17, lag * (short ? 0.4 : 0.75));
      let at = when - early,
        left = secs + early,
        start = from,
        room = real - from / s.rate - 0.9;
      if (room < 0.8) room = Math.max(0.3, real - from / s.rate - 0.25);
      let first = true;
      while (left > 0) {
        const len = Math.min(left, room),
          more = left > room;
        hit(at, start, len, vol, first ? soft : 0.5, more ? 0.8 : rel);
        at += len - 0.05;
        left -= len - (more ? 0.05 : 0);
        if (!more) break;
        start = Math.min(0.35, s.dur * 0.15);
        room = Math.max(0.3, real - start / s.rate - 0.9);
        first = false;
      }
      return nodes;
    }
    events(comp, song, clock) {
      const ev = [];
      for (const p of song.parts)
        (comp.parts[p.id] || []).forEach((n, i) => {
          const t = clock.at(n.t);
          ev.push({ t, d: clock.at(n.t + n.d) - t, n, i, p });
        });
      return ev.sort((a, b) => a.t - b.t);
    }
    // ---- live playing
    play(comp, song, clock, from = 0, onEnd) {
      this.stop();
      const ctx = (this.ctx ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" }));
      ctx.resume();
      const L = {
        comp,
        song,
        clock,
        ev: this.events(comp, song, clock),
        desk: this.desk(ctx, comp, song),
        t0: ctx.currentTime + 0.12 - from,
        lap: 0,
        k: 0,
        nodes: new Set(),
      };
      this.live = L;
      L.desk.out.gain.value = this.volume;
      while (L.k < L.ev.length && L.ev[L.k].t < from - 0.001) L.k++;
      const tick = () => {
        if (this.live !== L) return;
        const now = ctx.currentTime;
        for (;;) {
          if (L.k >= L.ev.length) {
            if (song.loop) {
              L.k = 0;
              L.lap++;
              continue;
            }
            if (now > L.t0 + clock.total + 2.5) {
              this.stop();
              onEnd?.();
            }
            return;
          }
          const e = L.ev[L.k],
            at = L.t0 + L.lap * clock.total + e.t;
          if (at > now + 0.7) return;
          if (at > now - 0.05)
            for (const s of this.note(ctx, L.desk.strips[e.p.id], e.p.inst, e.n, e.i + L.lap, at, e.d)) {
              L.nodes.add(s);
              s.addEventListener("ended", () => L.nodes.delete(s));
            }
          L.k++;
        }
      };
      tick();
      L.timer = setInterval(tick, 120);
    }
    stop() {
      const L = this.live;
      if (!L) return;
      this.live = null;
      clearInterval(L.timer);
      const t = this.ctx.currentTime,
        g = L.desk.out.gain;
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 0.06);
      setTimeout(() => {
        for (const s of L.nodes)
          try {
            s.stop();
          } catch {}
        L.desk.out.disconnect();
      }, 120);
    }
    pos() {
      const L = this.live;
      if (!L) return null;
      const t = this.ctx.currentTime - L.t0;
      return Math.max(0, L.song.loop ? t % L.clock.total : Math.min(t, L.clock.total));
    }
    mix(song) {
      const L = this.live;
      if (!L) return;
      const solo = song.parts.some(p => p.solo),
        t = this.ctx.currentTime;
      for (const p of song.parts) L.desk.strips[p.id]?.gain.setTargetAtTime(p.mute || (solo && !p.solo) ? 0 : p.vol, t, 0.03);
    }
    setVolume(v) {
      this.volume = v;
      if (this.live) this.live.desk.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
    }
    // ---- to a file
    async render(comp, song, clock, { stem } = {}) {
      const rate = 44100,
        body = Math.round(clock.total * rate),
        ctx = new OfflineAudioContext(2, body + TAIL * rate, rate),
        desk = this.desk(ctx, comp, song, stem);
      for (const e of this.events(comp, song, clock))
        if (!stem || e.p.id === stem) this.note(ctx, desk.strips[e.p.id], e.p.inst, e.n, e.i, e.t + (song.loop ? 0 : 0), e.d);
      const b = await ctx.startRendering(),
        ch = [b.getChannelData(0), b.getChannelData(1)];
      let out;
      if (song.loop)
        out = ch.map(c => {
          const o = c.slice(0, body);
          for (let i = body; i < c.length; i++) o[(i - body) % body] += c[i];
          return o;
        }); // the ringing tail folds onto the start, so the repeat has no gap
      else {
        let end = b.length;
        while (end > body && Math.abs(ch[0][end - 1]) < 0.0006 && Math.abs(ch[1][end - 1]) < 0.0006) end--;
        out = ch.map(c => {
          const o = c.slice(0, end),
            f = Math.min(end, rate * 0.4);
          for (let i = 0; i < f; i++) o[end - 1 - i] *= i / f;
          return o;
        });
      }
      if (!stem) MusicEngine.finish(out);
      return { rate, ch: out, loop: song.loop };
    }
    // Brings a track to an even loudness and keeps peaks under the ceiling.
    static finish(ch) {
      const n = ch[0].length,
        k = 4410 * 4;
      const w = [];
      for (let i = 0; i < n; i += k) {
        let s = 0;
        const e = Math.min(n, i + k);
        for (let j = i; j < e; j += 2) s += ch[0][j] ** 2 + ch[1][j] ** 2;
        w.push(s / Math.max(1, e - i));
      }
      const top = Math.max(...w),
        loud = w.filter(x => x > top * 0.05),
        rms = Math.sqrt(loud.reduce((a, b) => a + b, 0) / loud.length),
        g = clamp(db(-17.5) / (rms + 1e-9), 0.2, 12),
        knee = 0.72,
        ceil = 0.94;
      for (const c of ch)
        for (let i = 0; i < n; i++) {
          const x = c[i] * g,
            a = Math.abs(x);
          c[i] = a <= knee ? x : Math.sign(x) * (knee + (ceil - knee) * Math.tanh((a - knee) / (ceil - knee)));
        }
    }
    static wav({ rate, ch, loop }) {
      const n = ch[0].length,
        extra = loop ? 68 : 0,
        b = new DataView(new ArrayBuffer(44 + n * 4 + extra)),
        str = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
      str(0, "RIFF");
      b.setUint32(4, 36 + n * 4 + extra, true);
      str(8, "WAVEfmt ");
      b.setUint32(16, 16, true);
      b.setUint16(20, 1, true);
      b.setUint16(22, 2, true);
      b.setUint32(24, rate, true);
      b.setUint32(28, rate * 4, true);
      b.setUint16(32, 4, true);
      b.setUint16(34, 16, true);
      str(36, "data");
      b.setUint32(40, n * 4, true);
      for (let i = 0, o = 44; i < n; i++)
        for (const c of ch) {
          b.setInt16(o, clamp(Math.round(c[i] * 32767 + Math.random() - Math.random()), -32768, 32767), true);
          o += 2;
        }
      if (loop) {
        const o = 44 + n * 4;
        str(o, "smpl");
        b.setUint32(o + 4, 60, true);
        b.setUint32(o + 16, Math.round(1e9 / rate), true);
        b.setUint32(o + 20, 60, true);
        b.setUint32(o + 36, 1, true);
        b.setUint32(o + 56, n - 1, true);
      } // tells game engines where to loop
      return new Blob([b.buffer], { type: "audio/wav" });
    }
    // A MIDI file of the notes, for opening in other music programs.
    static midi(comp, song, clock, cat) {
      const Q = 480,
        vl = n => {
          const o = [n & 127];
          while ((n >>= 7)) o.unshift((n & 127) | 128);
          return o;
        },
        trk = ev => {
          let last = 0;
          const d = [];
          ev.sort((a, b) => a[0] - b[0] || a[2] - b[2]).forEach(([t, bytes]) => {
            d.push(...vl(Math.max(0, t - last)), ...bytes);
            last = Math.max(t, last);
          });
          d.push(0, 255, 47, 0);
          return [
            77,
            84,
            114,
            107,
            (d.length >>> 24) & 255,
            (d.length >>> 16) & 255,
            (d.length >>> 8) & 255,
            d.length & 255,
            ...d,
          ];
        };
      const GM = {
          grand: 0,
          upright: 1,
          parlour: 3,
          harpsichord: 6,
          organ: 19,
          nylon: 24,
          steel: 25,
          clean: 27,
          emily: 26,
          strumstick: 105,
          ubass: 32,
          ebass: 33,
          cello: 42,
          viola: 41,
          violins: 48,
          violin: 40,
          dbass: 43,
          pizz: 45,
          pizzlow: 45,
          spic: 48,
          trem: 44,
          harp: 46,
          folkharp: 46,
          dantranh: 107,
          kalimba: 108,
          flute: 73,
          clarinet: 71,
          oboe: 68,
          sax: 66,
          harmonica: 22,
          recorder: 74,
          horn: 60,
          mutetrumpet: 59,
          trumpet: 56,
          trombone: 57,
          vibes: 11,
          marimba: 12,
          glock: 9,
          chimes: 14,
          glasses: 92,
          bowedvibes: 92,
        },
        DR = {
          kick: 36,
          snare: 38,
          rim: 37,
          hat: 42,
          hatfoot: 44,
          hatopen: 46,
          ride: 51,
          crash: 49,
          tomhi: 48,
          tomlo: 43,
          stir: 40,
          slap: 39,
          cajon: 35,
          clap: 39,
          swell: 55,
          gong: 52,
        };
      const tempo = b => {
          const us = Math.round((clock.at(b + 1) - clock.at(b)) * 1e6);
          return [255, 81, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255];
        },
        t0 = [[0, [255, 88, 4, song.meter, song.meter === 6 ? 3 : 2, 24, 8], 0]];
      for (let b = 0; b < comp.beats; b++)
        if (!b || clock.at(b + 1) - clock.at(b) !== clock.at(b) - clock.at(b - 1)) t0.push([b * Q, tempo(b), 0]);
      let chn = 0;
      const tracks = [trk(t0)];
      for (const p of song.parts) {
        const c = cat[p.inst],
          ch = c.kit ? 9 : (chn === 9 ? ++chn : chn) % 16;
        if (!c.kit) chn++;
        const nm = [...c.name].map(q => q.charCodeAt(0) & 127),
          ev = [[0, [255, 3, nm.length, ...nm], 0]];
        if (!c.kit) ev.push([0, [192 | ch, GM[p.inst] ?? 0], 0]);
        for (const n of comp.parts[p.id] || []) {
          const k = c.kit ? (DR[n.p] ?? 38) : n.m,
            t = Math.round(n.t * Q);
          ev.push(
            [t, [144 | ch, k, clamp(Math.round(n.v * 120), 1, 127)], 2],
            [t + Math.max(20, Math.round(Math.min(n.d, 8) * Q)), [128 | ch, k, 0], 1],
          );
        }
        tracks.push(trk(ev));
      }
      return new Blob(
        [
          new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 1, tracks.length >> 8, tracks.length & 255, Q >> 8, Q & 255, ...[]]),
          ...tracks.map(t => new Uint8Array(t)),
        ],
        { type: "audio/midi" },
      );
    }
    // Several files in one plain zip.
    static async zip(files) {
      const T = new Uint32Array(256).map((_, i) => {
          for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1;
          return i;
        }),
        enc = new TextEncoder(),
        parts = [],
        dir = [];
      let at = 0;
      for (const [name, blob] of files) {
        const d = new Uint8Array(await blob.arrayBuffer()),
          nm = enc.encode(name);
        let c = -1;
        for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ (c >>> 8);
        c = (c ^ -1) >>> 0;
        const h = (sig, cen) => {
          const v = new DataView(new ArrayBuffer(cen ? 46 : 30));
          let o = 0;
          const u4 = x => {
              v.setUint32(o, x, true);
              o += 4;
            },
            u2 = x => {
              v.setUint16(o, x, true);
              o += 2;
            };
          u4(sig);
          if (cen) u2(20);
          u2(20);
          u2(2048);
          u2(0);
          u2(0);
          u2(33);
          u4(c);
          u4(d.length);
          u4(d.length);
          u2(nm.length);
          u2(0);
          if (cen) {
            u2(0);
            u2(0);
            u2(0);
            u4(0);
            u4(at);
          }
          return new Uint8Array(v.buffer);
        };
        parts.push(h(0x04034b50), nm, d);
        dir.push(h(0x02014b50, 1), nm);
        at += 30 + nm.length + d.length;
      }
      const size = dir.reduce((a, b) => a + b.length, 0),
        e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true);
      e.setUint16(8, files.length, true);
      e.setUint16(10, files.length, true);
      e.setUint32(12, size, true);
      e.setUint32(16, at, true);
      return new Blob([...parts, ...dir, e.buffer], { type: "application/zip" });
    }
  }
  window.MusicEngine = MusicEngine;
}
