/* ============================================
   Sound Manager - Procedural Web Audio API
   ============================================ */

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.initialized = false;
    this.masterVolume = 0.5;
    
    // Load actual MP3 sounds safely
    this.audios = {
      combo5: new Audio('sound/first_combo.mp3'),
      combo10: new Audio('sound/10_combo.mp3'),
      fail5: new Audio('sound/fail_combo.mp3'),
      fail10: new Audio('sound/fail_10_combo.mp3'),
      mini67: new Audio('sound/67.mp3'),
      startGame: new Audio('sound/startgame.mp3'),
      wrongMiniGame: new Audio('sound/wrongMiniGame.mp3'),
      betatester: new Audio('sound/betatester.mp3'),
      random1: new Audio('sound/random/maiwaileawww.mp3'),
      random2: new Audio('sound/random/sorrybrother.mp3'),
      random3: new Audio('sound/random/yuuaimaihw-uuon.mp3'),
      random4: new Audio('sound/random/bruh.mp3'),
      random5: new Audio('sound/random/chanmatumarai.mp3'),
      yamee2: new Audio('sound/Fail_combo/yamee2.mp3'),
      yamee3: new Audio('sound/Fail_combo/yamee3.mp3'),
      yamee4: new Audio('sound/Fail_combo/yamee4.mp3')
    };

    this.audios.combo5.volume = 1.0;
    this.audios.combo10.volume = 0.5;
    this.audios.mini67.volume = 0.15;
    this.audios.wrongMiniGame.volume = 0.7;
    
    // Set volumes for new sounds
    this.audios.betatester.volume = 0.8;
    this.audios.random1.volume = 0.8;
    this.audios.random2.volume = 0.8;
    this.audios.random3.volume = 0.4;
    this.audios.random4.volume = 0.8;
    this.audios.random5.volume = 0.4;
    this.audios.yamee2.volume = 1;
    this.audios.yamee3.volume = 1;
    this.audios.yamee4.volume = 1;
  }

  playWrongMiniGame() { this._playAudio('wrongMiniGame'); }

  playBetatester() { this._playAudio('betatester'); }

  playMinigameWrong(wrongCount) {
    if (wrongCount === 2) {
      this._playAudio('yamee2');
    } else if (wrongCount === 3) {
      this._playAudio('yamee3');
    } else if (wrongCount === 4) {
      this._playAudio('yamee4');
    } else {
      // Random from 1 to 5
      const rand = Math.floor(Math.random() * 5) + 1;
      this._playAudio('random' + rand);
    }
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  
  _playAudio(key) {
    if (this.audios && this.audios[key]) {
      this.audios[key].currentTime = 0;
      this.audios[key].play().catch(e => console.warn('Audio play failed:', e));
    }
  }

  _tone(freq, duration, type = 'sine', vol = 0.3, delay = 0) {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  // --- Game Sounds ---

  /** Tap positive circle */
  playTapPositive(score) {
    if (score === 3) {
      this._tone(880, 0.12, 'sine', 0.25);
      this._tone(1100, 0.12, 'sine', 0.18, 0.03);
      this._tone(1320, 0.15, 'sine', 0.15, 0.06);
    } else if (score === 2) {
      this._tone(700, 0.1, 'sine', 0.2);
      this._tone(880, 0.12, 'sine', 0.15, 0.04);
    } else if (score === 1) {
      this._tone(500, 0.1, 'triangle', 0.15);
    } else {
      this._tone(300, 0.1, 'triangle', 0.1);
    }
  }

  playPositive() {
    this.playTapPositive(3);
  }

  /** Tap negative circle */
  playTapNegative() {
    this._tone(200, 0.2, 'sawtooth', 0.12);
    this._tone(150, 0.2, 'sawtooth', 0.1, 0.08);
  }

  /** Circle expired without tap */
  playMiss() {
    this._tone(250, 0.15, 'triangle', 0.08);
  }

  /** Countdown beep */
  playCountdownBeep() {
    this._tone(800, 0.08, 'sine', 0.15);
  }

  /** Final countdown beep */
  playCountdownFinal() {
    this._tone(1200, 0.12, 'sine', 0.2);
  }

  /** Calibration complete */
  playCalibrated() {
    this._tone(440, 0.12, 'sine', 0.2);
    this._tone(554, 0.12, 'sine', 0.2, 0.1);
    this._tone(659, 0.2, 'sine', 0.25, 0.2);
  }

  /** Victory fanfare */
  playFanfare() {
    const notes = [
      { f: 523.25, d: 0.2, t: 0 },
      { f: 659.25, d: 0.2, t: 0.15 },
      { f: 783.99, d: 0.2, t: 0.3 },
      { f: 1046.50, d: 0.4, t: 0.45 },
    ];
    notes.forEach(n => {
      this._tone(n.f, n.d, 'sine', 0.22, n.t);
      this._tone(n.f * 1.5, n.d, 'triangle', 0.08, n.t);
    });
  }

  playClockTick() {
    this._tone(800, 0.05, 'square', 0.05);
    this._tone(1200, 0.05, 'square', 0.03, 0.05);
  }

  playTimeBonus() {
    this._tone(880, 0.1, 'sine', 0.15);
    this._tone(1108, 0.1, 'sine', 0.15, 0.1);
    this._tone(1318, 0.2, 'sine', 0.2, 0.2);
  }

  playIceFreeze() {
    this._tone(1200, 0.1, 'sine', 0.1);
    this._tone(1500, 0.1, 'sine', 0.15, 0.05);
    this._tone(2000, 0.3, 'sine', 0.2, 0.1);
  }

  playComboGold() {
    this._playAudio('combo5');
  }

  playComboRainbow() {
    this._playAudio('combo10');
  }
  
  playComboFail5() {
    this._playAudio('fail5');
  }
  
  playComboFail10() {
    this._playAudio('fail10');
  }

  playMiniGameStart() {
    this._playAudio('mini67');
  }

  playStartGame() {
    this._playAudio('startGame');
  }

  /** UI tick */
  playTick() {
    this._tone(1200, 0.025, 'sine', 0.08);
  }

  /** Near expiry warning tick */
  playWarningTick() {
    this._tone(600, 0.05, 'square', 0.06);
  }

  // --- NEW FEATURES ---

  playClockTick() {
    this._tone(800, 0.05, 'square', 0.05);
    this._tone(1200, 0.05, 'square', 0.03, 0.05);
  }

  playTimeBonus() {
    this._tone(880, 0.1, 'sine', 0.15);
    this._tone(1108, 0.1, 'sine', 0.15, 0.1);
    this._tone(1318, 0.2, 'sine', 0.2, 0.2);
  }

  playIceFreeze() {
    this._tone(1200, 0.1, 'sine', 0.1);
    this._tone(1500, 0.1, 'sine', 0.15, 0.05);
    this._tone(2000, 0.3, 'sine', 0.2, 0.1);
  }

  playComboGold() {
    this._playAudio('combo5');
  }

  playComboRainbow() {
    this._playAudio('combo10');
  }

  playMiniGameStart() {
    this._playAudio('mini67');
  }

  playMiniGameCount() {
    this._tone(1200, 0.1, 'sine', 0.2);
  }
}
