// Web Audio API BGM + SFX + Zero-Block Chinese TTS (decodes /api/tts via AudioContext so iOS Safari/Chrome NEVER blocks after async fetch!)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmTimer = null;
    this.bgmNoteIdx = 0;
    this.muted = false;
    this.bufferCache = new Map(); // cacheKey -> AudioBuffer
    this.rawCache = new Map(); // cacheKey -> ArrayBuffer (when prefetched before AudioContext exists)
    this.inFlight = new Map(); // cacheKey -> Promise<ArrayBuffer | null>
    this.prefetchQueue = [];
    this.prefetchActive = 0;
    this.activeSource = null;
    this._speakSeq = 0;
    this._currentUtterance = null;
    this._speakTimer = null;
    this.settings = {
      bgmVol: 0.6,
      sfxVol: 0.85,
      ttsVol: 1.0,
      ttsRate: 0.95,
      vibrate: true,
    };
    this.zhVoice = null;
    this._initVoices();
  }

  _initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      this.zhVoice =
        voices.find((v) => /zh[-_]CN/i.test(v.lang) && /Tingting|Xiaoxiao|Google|Siri|Meijia/i.test(v.name)) ||
        voices.find((v) => /zh[-_]CN/i.test(v.lang)) ||
        voices.find((v) => /^zh/i.test(v.lang)) ||
        null;
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    // Silent 1-sample unlock tick for strict iOS Safari audio unlocking
    if (this.ctx && !this._iosUnlocked) {
      try {
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
        this._iosUnlocked = true;
      } catch {}
    }
    if (!this.muted && this.settings.bgmVol > 0.01 && !this.bgmTimer) {
      this.startBgm();
    }
    return this.ctx;
  }

  applySettings(partial) {
    Object.assign(this.settings, partial || {});
    if (this.muted || this.settings.bgmVol <= 0.01) {
      this.stopBgm();
    } else if (this.ctx) {
      this.startBgm();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
      this._stopActiveTts();
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    } else {
      this.ensureCtx();
      if (this.settings.bgmVol > 0.01) this.startBgm();
      this.play('click');
    }
    return this.muted;
  }

  _stopActiveTts() {
    this._speakSeq++;
    if (this.activeSource) {
      try { this.activeSource.stop(); } catch {}
      this.activeSource = null;
    }
  }

  // Warm Chinatown pentatonic plucked melody (Guzheng-style)
  startBgm() {
    if (this.muted || this.settings.bgmVol <= 0.01 || this.bgmTimer) return;
    const melody = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 523.25, 440.0, 523.25, 587.33, 0,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      523.25, 659.25, 587.33, 440.0, 523.25, 0, 523.25, 0,
    ];
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || this.settings.bgmVol <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const freq = melody[this.bgmNoteIdx % melody.length];
      this.bgmNoteIdx++;
      if (!freq) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.18, now);

      const peak = Math.max(0.001, this.settings.bgmVol * 0.2);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.39);

      osc.connect(gain);
      harmonic.connect(hGain);
      hGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.41);
      harmonic.stop(now + 0.41);
    }, 420);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _tone(freq, dur, type = 'triangle', volScale = 0.36, delay = 0) {
    if (this.muted || this.settings.sfxVol <= 0.01) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const schedule = () => {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      const v = Math.max(0.001, this.settings.sfxVol * volScale);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(v, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(schedule).catch(() => {});
    } else {
      schedule();
    }
  }

  play(name) {
    this.ensureCtx();
    if (name === 'click') {
      this._tone(620, 0.08, 'triangle', 0.3);
    } else if (name === 'correct') {
      this._tone(523.25, 0.13, 'triangle', 0.36, 0);
      this._tone(659.25, 0.13, 'triangle', 0.36, 0.08);
      this._tone(783.99, 0.24, 'triangle', 0.4, 0.16);
    } else if (name === 'wrong') {
      this._tone(220, 0.16, 'sawtooth', 0.24, 0);
      this._tone(165, 0.22, 'sawtooth', 0.24, 0.11);
      if (this.settings.vibrate && navigator.vibrate) navigator.vibrate(70);
    } else if (name === 'coin') {
      this._tone(987.77, 0.1, 'sine', 0.34, 0);
      this._tone(1318.5, 0.25, 'sine', 0.38, 0.07);
    } else if (name === 'register') {
      this._tone(880, 0.09, 'triangle', 0.34, 0);
      this._tone(1174.66, 0.11, 'triangle', 0.34, 0.06);
      this._tone(1567.98, 0.26, 'sine', 0.38, 0.12);
    } else if (name === 'stamp') {
      this._tone(160, 0.13, 'square', 0.32, 0);
      this._tone(98, 0.18, 'triangle', 0.36, 0.04);
    } else if (name === 'fanfare') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        this._tone(f, 0.28, 'triangle', 0.38, idx * 0.09)
      );
    } else if (name === 'thief') {
      this._tone(440, 0.11, 'sawtooth', 0.26, 0);
      this._tone(587, 0.11, 'sawtooth', 0.26, 0.12);
      this._tone(440, 0.14, 'sawtooth', 0.26, 0.24);
    }
  }

  // Shared deduplicated fetch: prefetch() and speak() for the SAME text share ONE request!
  // Never permanently disables TTS on a single transient error; retries once automatically.
  _fetchAudioBytes(zhText, rate, retries = 1) {
    const key = `${rate}:${zhText}`;
    if (this.rawCache.has(key)) return Promise.resolve(this.rawCache.get(key));
    if (this.inFlight.has(key)) return this.inFlight.get(key);

    const job = (async () => {
      const url = `/api/tts?text=${encodeURIComponent(zhText)}&rate=${encodeURIComponent(rate)}`;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 11000);
          const res = await fetch(url, { signal: ctrl.signal });
          clearTimeout(timer);
          if (res.ok && res.headers.get('content-type')?.startsWith('audio/')) {
            const ab = await res.arrayBuffer();
            if (ab.byteLength >= 256) {
              if (this.rawCache.size > 90) {
                const firstKey = this.rawCache.keys().next().value;
                this.rawCache.delete(firstKey);
              }
              this.rawCache.set(key, ab);
              return ab;
            }
          }
        } catch {
          // Transient timeout or network blip -> retry once
        }
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 260));
        }
      }
      return null;
    })().finally(() => {
      this.inFlight.delete(key);
    });

    this.inFlight.set(key, job);
    return job;
  }

  async _getDecodedBuffer(zhText, rate, ctx) {
    const key = `${rate}:${zhText}`;
    if (this.bufferCache.has(key)) return this.bufferCache.get(key);

    const raw = await this._fetchAudioBytes(zhText, rate, 1);
    if (!raw || !ctx) return null;

    try {
      const decoded = await ctx.decodeAudioData(raw.slice(0));
      if (this.bufferCache.size > 90) {
        const firstKey = this.bufferCache.keys().next().value;
        this.bufferCache.delete(firstKey);
      }
      this.bufferCache.set(key, decoded);
      return decoded;
    } catch {
      // Drop potentially corrupted raw entry so next click refetches cleanly
      this.rawCache.delete(key);
      return null;
    }
  }

  // Throttled background prefetch (max 2 concurrent fetches) so opening Market/Exam never floods server
  prefetch(zhText) {
    if (!zhText) return;
    const rate = this.settings.ttsRate || 0.95;
    const key = `${rate}:${zhText}`;
    if (this.bufferCache.has(key) || this.rawCache.has(key) || this.inFlight.has(key)) return;
    if (this.prefetchQueue.some((item) => item.key === key)) return;
    this.prefetchQueue.push({ key, zhText, rate });
    this._drainPrefetchQueue();
  }

  _drainPrefetchQueue() {
    while (this.prefetchActive < 2 && this.prefetchQueue.length > 0) {
      const job = this.prefetchQueue.shift();
      this.prefetchActive++;
      this._fetchAudioBytes(job.zhText, job.rate, 0)
        .then((raw) => {
          if (raw && this.ctx && !this.bufferCache.has(job.key)) {
            this.ctx
              .decodeAudioData(raw.slice(0))
              .then((decoded) => this.bufferCache.set(job.key, decoded))
              .catch(() => {});
          }
        })
        .finally(() => {
          this.prefetchActive--;
          this._drainPrefetchQueue();
        });
    }
  }

  _playBuffer(audioBuffer, seq) {
    const ctx = this.ensureCtx();
    if (!ctx || !audioBuffer || this.muted) return;
    if (seq !== this._speakSeq) return; // superseded by newer speak()

    if (this.activeSource) {
      try { this.activeSource.stop(); } catch {}
      this.activeSource = null;
    }

    const startNow = () => {
      if (seq !== this._speakSeq || this.muted) return;
      const src = ctx.createBufferSource();
      src.buffer = audioBuffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(Math.min(1.4, Math.max(0.01, this.settings.ttsVol * 1.15)), ctx.currentTime);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.onended = () => {
        if (this.activeSource === src) this.activeSource = null;
      };
      this.activeSource = src;
      src.start(0);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(startNow).catch(() => {});
    } else {
      startNow();
    }
  }

  async speak(zhText) {
    if (!zhText || this.muted || this.settings.ttsVol <= 0.01) return;
    const ctx = this.ensureCtx();
    const rate = this.settings.ttsRate || 0.95;
    const key = `${rate}:${zhText}`;
    const seq = ++this._speakSeq;

    // 1. Instant playback from decoded AudioBuffer cache (0ms latency, never blocked on iOS!)
    if (ctx && this.bufferCache.has(key)) {
      this._playBuffer(this.bufferCache.get(key), seq);
      return;
    }

    // 2. Deduplicated fetch + Web Audio decode (never races with prefetch(), retries once on blip!)
    if (ctx) {
      const decoded = await this._getDecodedBuffer(zhText, rate, ctx);
      if (seq !== this._speakSeq) return; // superseded while fetching
      if (decoded) {
        this._playBuffer(decoded, seq);
        return;
      }
    }

    // 3. Fallback: Browser Web Speech API (if server TTS failed after retry)
    if (seq === this._speakSeq) {
      this._speakBrowser(zhText);
    }
  }

  _speakBrowser(zhText) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      if (!this.zhVoice) {
        const voices = synth.getVoices() || [];
        this.zhVoice =
          voices.find((v) => /zh[-_]CN/i.test(v.lang)) ||
          voices.find((v) => /^zh/i.test(v.lang)) ||
          null;
      }

      clearTimeout(this._speakTimer);
      const needsCancel = synth.speaking || synth.pending;
      if (needsCancel) synth.cancel();
      if (synth.paused) synth.resume();

      const fire = () => {
        const u = new SpeechSynthesisUtterance(zhText);
        u.lang = 'zh-CN';
        if (this.zhVoice) u.voice = this.zhVoice;
        u.volume = Math.min(1, Math.max(0, this.settings.ttsVol));
        u.rate = this.settings.ttsRate || 0.95;
        this._currentUtterance = u;
        u.onend = () => { this._currentUtterance = null; };
        synth.speak(u);
      };

      if (needsCancel) {
        this._speakTimer = setTimeout(fire, 60);
      } else {
        fire();
      }
    } catch {
      // Ignore speech errors
    }
  }
}

export const sound = new SoundEngine();
