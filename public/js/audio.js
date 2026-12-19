// Web Audio API BGM + SFX + Chinese TTS (/api/tts native Tingting + fixed Web Speech zh-CN fallback)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmTimer = null;
    this.bgmNoteIdx = 0;
    this.muted = false;
    this.ttsBackendAvailable = true;
    this.currentAudio = null;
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
      if (this.currentAudio) {
        try { this.currentAudio.pause(); } catch {}
      }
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

      const peak = Math.max(0.001, this.settings.bgmVol * 0.19);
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

  _tone(freq, dur, type = 'triangle', volScale = 0.34, delay = 0) {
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
      this._tone(620, 0.08, 'triangle', 0.28);
    } else if (name === 'correct') {
      this._tone(523.25, 0.13, 'triangle', 0.34, 0);
      this._tone(659.25, 0.13, 'triangle', 0.34, 0.08);
      this._tone(783.99, 0.24, 'triangle', 0.38, 0.16);
    } else if (name === 'wrong') {
      this._tone(220, 0.16, 'sawtooth', 0.22, 0);
      this._tone(165, 0.22, 'sawtooth', 0.22, 0.11);
      if (this.settings.vibrate && navigator.vibrate) navigator.vibrate(70);
    } else if (name === 'coin') {
      this._tone(987.77, 0.1, 'sine', 0.32, 0);
      this._tone(1318.5, 0.25, 'sine', 0.36, 0.07);
    } else if (name === 'register') {
      this._tone(880, 0.09, 'triangle', 0.32, 0);
      this._tone(1174.66, 0.11, 'triangle', 0.32, 0.06);
      this._tone(1567.98, 0.26, 'sine', 0.36, 0.12);
    } else if (name === 'stamp') {
      this._tone(160, 0.13, 'square', 0.3, 0);
      this._tone(98, 0.18, 'triangle', 0.34, 0.04);
    } else if (name === 'fanfare') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        this._tone(f, 0.28, 'triangle', 0.36, idx * 0.09)
      );
    } else if (name === 'thief') {
      this._tone(440, 0.11, 'sawtooth', 0.25, 0);
      this._tone(587, 0.11, 'sawtooth', 0.25, 0.12);
      this._tone(440, 0.14, 'sawtooth', 0.25, 0.24);
    }
  }

  async speak(zhText) {
    if (!zhText || this.muted || this.settings.ttsVol <= 0.01) return;
    this.ensureCtx();

    // 1. Try native backend TTS (/api/tts) first for crystal-clear zh-CN audio across all browsers/webviews
    if (this.ttsBackendAvailable) {
      try {
        const rate = this.settings.ttsRate || 0.95;
        const url = `/api/tts?text=${encodeURIComponent(zhText)}&rate=${encodeURIComponent(rate)}`;
        const res = await fetch(url);
        if (res.ok && res.headers.get('content-type')?.startsWith('audio/')) {
          const blob = await res.blob();
          if (blob.size > 1000) {
            if (this.currentAudio) {
              try { this.currentAudio.pause(); } catch {}
            }
            const objUrl = URL.createObjectURL(blob);
            const audio = new Audio(objUrl);
            audio.volume = Math.min(1, Math.max(0, this.settings.ttsVol));
            audio.onended = () => URL.revokeObjectURL(objUrl);
            audio.onerror = () => URL.revokeObjectURL(objUrl);
            this.currentAudio = audio;
            await audio.play();
            return;
          }
        } else {
          this.ttsBackendAvailable = false;
        }
      } catch {
        this.ttsBackendAvailable = false;
      }
    }

    // 2. Fallback: Browser Web Speech API with Chromium/WebKit bug fixes
    this._speakBrowser(zhText);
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
        this._currentUtterance = u; // prevent GC mid-utterance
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
