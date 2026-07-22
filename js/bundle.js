/* ============================================
   Sound Manager - Procedural Web Audio API
   ============================================ */

class SoundManager {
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


// ============================================

/* ============================================
   Camera Manager - getUserMedia Wrapper
   ============================================ */

class CameraManager {
  constructor() {
    this.video = null;
    this.stream = null;
    this.running = false;
    this.facingMode = 'user'; // 'user' = front, 'environment' = back
    this.settings = null;
  }

  /**
   * Start camera stream
   * @param {HTMLVideoElement} videoElement - Video element to bind stream to
   * @param {boolean} preferBack - Prefer rear camera (mobile)
   * @returns {Promise<boolean>} Success
   */
  async start(videoElement, preferBack = false, deviceId = null) {
    this.video = videoElement;
    this.facingMode = preferBack ? 'environment' : 'user';

    let targetW = 640;
    let targetH = 480;
    const res = parseInt(this.resolution || 640);
    if (res === 1280) {
      targetW = 1280;
      targetH = 720;
    } else if (res === 320) {
      targetW = 320;
      targetH = 240;
    }

    const constraints = {
      video: {
        width: { ideal: targetW, min: 320 },
        height: { ideal: targetH, min: 240 },
        frameRate: { ideal: 30, max: 60 }
      },
      audio: false
    };
    
    if (deviceId) {
      constraints.video.deviceId = { exact: deviceId };
    } else {
      constraints.video.facingMode = this.facingMode;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.video.srcObject = this.stream;
      this.video.setAttribute('playsinline', '');
      this.video.setAttribute('autoplay', '');
      await this.video.play();
      this.running = true;
      console.log('[Camera] Started:', this.getVideoSize());
      return true;
    } catch (err) {
      console.warn('[Camera] Primary attempt failed:', err.message);
      // Try fallback with opposite camera
      try {
        constraints.video.facingMode = preferBack ? 'user' : 'environment';
        this.facingMode = constraints.video.facingMode;
        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
        this.video.srcObject = this.stream;
        await this.video.play();
        this.running = true;
        console.log('[Camera] Fallback started:', this.getVideoSize());
        return true;
      } catch (err2) {
        console.warn('[Camera] Fallback failed:', err2.message);
        // Last resort: no constraints
        try {
          this.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          this.video.srcObject = this.stream;
          await this.video.play();
          this.running = true;
          console.log('[Camera] Basic fallback started');
          return true;
        } catch (err3) {
          console.error('[Camera] All attempts failed:', err3);
          return false;
        }
      }
    }
  }

  /** Stop camera and release resources */
  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
    this.running = false;
    console.log('[Camera] Stopped');
  }

  /** Get the video element */
  getVideo() {
    return this.video;
  }

  /** Check if camera is running */
  isRunning() {
    return this.running && this.video && !this.video.paused;
  }

  /** Get video dimensions */
  getVideoSize() {
    if (!this.video) return { width: 0, height: 0 };
    return {
      width: this.video.videoWidth || 0,
      height: this.video.videoHeight || 0
    };
  }

  /** Check if using front camera (needs mirroring) */
  isFrontCamera() {
    return this.facingMode === 'user';
  }

  /**
   * Draw mirrored camera frame to canvas
   * @param {CanvasRenderingContext2D} ctx
   * @param {HTMLCanvasElement} canvas
   */
  drawToCanvas(ctx, canvas) {
    if (!this.video || !this.isRunning() || canvas.width === 0 || canvas.height === 0) return;

    const vw = this.video.videoWidth;
    const vh = this.video.videoHeight;
    if (!vw || !vh) return;

    // Cover-fit: fill canvas while maintaining aspect ratio
    const canvasRatio = canvas.width / canvas.height;
    const videoRatio = vw / vh;

    let drawW, drawH, drawX, drawY;
    if (videoRatio > canvasRatio) {
      drawH = canvas.height;
      drawW = drawH * videoRatio;
      drawX = (canvas.width - drawW) / 2;
      drawY = 0;
    } else {
      drawW = canvas.width;
      drawH = drawW / videoRatio;
      drawX = 0;
      drawY = (canvas.height - drawH) / 2;
    }

    ctx.save();
    
    // Apply brightness
    const bright = this.settings?.bright ?? 100;
    if(bright !== 100) {
      ctx.filter = `brightness(${bright}%)`;
    }

    // Move to center to apply transforms
    ctx.translate(canvas.width / 2, canvas.height / 2);

    // Apply pan
    const panX = this.settings?.panX ?? 0;
    const panY = this.settings?.panY ?? 0;
    ctx.translate(panX, panY);

    // Apply zoom
    const zoom = this.settings?.zoom ?? 1;
    ctx.scale(zoom, zoom);

    // Apply rotation
    const rot = this.settings?.rot ?? 0;
    if(rot !== 0) {
      ctx.rotate(rot * Math.PI / 180);
    }

    // Move back to top-left of the draw rect, relative to center
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    if (this.isFrontCamera()) {
      // Mirror horizontally for front camera
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(this.video, -(drawX + drawW) + canvas.width, drawY, drawW, drawH);
    } else {
      ctx.drawImage(this.video, drawX, drawY, drawW, drawH);
    }
    ctx.restore();
  }
}


// ============================================

/* ============================================
   History Manager - LocalStorage + Export
   ============================================ */

class HistoryManager {
  constructor() {
    this.STORAGE_KEY = 'ar_copyright_osu_history';
    this.selectedIds = new Set();
  }

  _genId() { return Date.now().toString(36) + Math.random().toString(36).substr(2, 6); }

  getAll() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  }

  _saveAll(records) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        const trimmed = records.slice(-50);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmed));
      }
    }
  }

  addRecord(gameResult) {
    const record = {
      id: this._genId(),
      playerName: gameResult.playerName,
      date: gameResult.date,
      time: gameResult.time,
      score: gameResult.score,
      rounds: gameResult.rounds,
      taps: gameResult.taps,
      hits: gameResult.hits,
      maxCombo: gameResult.combo,
      timeLimit: gameResult.timeLimit,
      duration: gameResult.duration,
      timestamp: gameResult.timestamp
    };
    const records = this.getAll();
    records.push(record);
    this._saveAll(records);
    return record;
  }

  getGroupedByDate() {
    const records = this.getAll();
    const grouped = {};
    records.sort((a, b) => b.timestamp - a.timestamp);
    for (const r of records) {
      if (!grouped[r.date]) grouped[r.date] = [];
      grouped[r.date].push(r);
    }
    return grouped;
  }

  getByDateRange(startDate, endDate) {
    return this.getAll().filter(r => r.date >= startDate && r.date <= endDate);
  }

  isNewHighScore(record) {
    if (!record || !record.timeLimit || typeof record.score !== 'number') return false;
    const records = this.getAll().filter(r => parseInt(r.timeLimit) === parseInt(record.timeLimit));
    const others = records.filter(r => r.id !== record.id);
    if (others.length === 0 && record.score > 0) return true; // First score is a high score if > 0
    if (others.length === 0) return false;
    const maxScore = Math.max(...others.map(r => r.score));
    return record.score > maxScore;
  }

  toggleSelection(id) {
    if (this.selectedIds.has(id)) this.selectedIds.delete(id);
    else this.selectedIds.add(id);
  }

  selectAll(records = null) {
    (records || this.getAll()).forEach(r => this.selectedIds.add(r.id));
  }

  deselectAll() { this.selectedIds.clear(); }

  deleteSelected() {
    if (this.selectedIds.size === 0) return false;
    const records = this.getAll().filter(r => !this.selectedIds.has(r.id));
    this._saveAll(records);
    this.deselectAll();
    this._toast('ลบข้อมูลสำเร็จ 🗑️');
    return true;
  }

  getSelected() { return this.getAll().filter(r => this.selectedIds.has(r.id)); }

  hasSelection() { return this.selectedIds.size > 0; }

  _recordsToTable(records) {
    return records.map(r => ({
      'ชื่อผู้เล่น': r.playerName,
      'วันที่': r.date,
      'เวลา': r.time,
      'คะแนน': r.score,
      'จำนวนรอบ': r.rounds,
      'แตะทั้งหมด': r.taps,
      'Perfect': r.hits?.perfect || 0,
      'Great': r.hits?.great || 0,
      'Good': r.hits?.good || 0,
      'Trap (-1)': r.hits?.trap || 0,
      'Max Combo': r.maxCombo || 0,
      'เวลาจำกัด (วิ)': r.timeLimit,
      'ระยะเวลา': r.duration,
    }));
  }

  exportCSV(records) {
    if (!records?.length) { this._toast('ไม่มีข้อมูลให้ส่งออก'); return; }
    const table = this._recordsToTable(records);
    const headers = Object.keys(table[0]);
    let csv = '\uFEFF' + headers.join(',') + '\n';
    for (const row of table) {
      csv += headers.map(h => {
        const v = (row[h] || '').toString();
        return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g,'""')}"` : v;
      }).join(',') + '\n';
    }
    this._download(csv, `osu_scores_${this._ds()}.csv`, 'text/csv;charset=utf-8');
    this._toast('ส่งออก CSV สำเร็จ ✅');
  }

  exportExcel(records) {
    if (!records?.length) { this._toast('ไม่มีข้อมูลให้ส่งออก'); return; }
    if (typeof XLSX === 'undefined') { this.exportCSV(records); return; }
    try {
      const table = this._recordsToTable(records);
      const ws = XLSX.utils.json_to_sheet(table);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'คะแนน');
      ws['!cols'] = Object.keys(table[0]).map(k => ({ wch: Math.max(k.length * 2, 12) }));
      XLSX.writeFile(wb, `osu_scores_${this._ds()}.xlsx`);
      this._toast('ส่งออก Excel สำเร็จ ✅');
    } catch { this.exportCSV(records); }
  }

  _download(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  _ds() { return new Date().toISOString().split('T')[0]; }

  _toast(msg) {
    let t = document.getElementById('app-toast');
    if (!t) { t = document.createElement('div'); t.id = 'app-toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }

  _esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  _fmtDate(ds) {
    try {
      return new Date(ds + 'T00:00:00').toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch { return ds; }
  }

  renderHistory(container, timeLimit = 30, sortOrder = 'desc') {
    let records = this.getAll().filter(r => parseInt(r.timeLimit) === parseInt(timeLimit));
    container.innerHTML = '';
    
    if (!records.length) {
      container.innerHTML = '<p class="text-center text-white/25 py-12 text-sm">ยังไม่มีประวัติการเล่น</p>';
      return;
    }

    // Sort descending by score first to calculate absolute ranks
    records.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.timestamp - a.timestamp; // Tie-breaker: newer record wins
    });

    // Assign ranks
    for (let i = 0; i < records.length; i++) {
      records[i]._rank = i + 1;
    }

    // Apply user selected sort order
    if (sortOrder === 'asc') {
      records.reverse();
    }

    const div = document.createElement('div');
    div.className = 'fade-in';
    
    for (const r of records) {
      const el = document.createElement('div');
      el.className = 'history-record' + (this.selectedIds.has(r.id) ? ' selected' : '');
      const cb = document.createElement('div');
      cb.className = 'record-checkbox' + (this.selectedIds.has(r.id) ? ' checked' : '');
      
      const badge = document.createElement('div');
      badge.style.width = '60px';
      badge.style.height = '60px';
      
      if (r._rank === 1) {
        badge.className = 'score-badge medal-1 flex-col !leading-tight';
        badge.innerHTML = '<div style="font-size:24px">🥇</div><div style="font-size:16px;font-weight:bold">' + r.score + '</div>';
      } else if (r._rank === 2) {
        badge.className = 'score-badge medal-2 flex-col !leading-tight';
        badge.innerHTML = '<div style="font-size:24px">🥈</div><div style="font-size:16px;font-weight:bold">' + r.score + '</div>';
      } else if (r._rank === 3) {
        badge.className = 'score-badge medal-3 flex-col !leading-tight';
        badge.innerHTML = '<div style="font-size:24px">🥉</div><div style="font-size:16px;font-weight:bold">' + r.score + '</div>';
      } else {
        badge.className = 'score-badge ' + (r.score >= 30 ? 'high' : r.score >= 15 ? 'mid' : 'low');
        badge.style.fontSize = '22px';
        badge.textContent = r.score;
      }

      const info = document.createElement('div');
      info.style.cssText = 'flex:1;min-width:0;margin-left:8px;';
      info.innerHTML = `
        <div style="font-weight:800;font-size:20px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2;">
          <span style="color:#a855f7;font-size:18px;margin-right:8px;font-weight:900;">#${r._rank}</span> 
          ${this._esc(r.playerName)}
        </div>
        <div style="font-size:14px;color:rgba(255,255,255,0.6);margin-top:4px;">
          ${r.date} เวลา ${r.time}
        </div>
      `;
      
      el.appendChild(cb); el.appendChild(badge); el.appendChild(info);
      el.addEventListener('click', () => {
        this.toggleSelection(r.id);
        el.classList.toggle('selected');
        cb.classList.toggle('checked');
      });
      div.appendChild(el);
    }
    container.appendChild(div);
  }
}


// ============================================

/* ============================================
   Hand Tracker - MediaPipe (Dual Hand Support)
   ============================================ */

class HandTracker {
  constructor() {
    this.handLandmarker = null;
    this.initialized = false;
    this.lastDetectionTime = -1;
    this.lastResult = null;

    // Calibration
    this.calibrated = false;

    // Multi cursors (up to 4 hands supported)
    this.cursors = [
      { x: 0, y: 0, smoothX: 0, smoothY: 0, active: false, touching: false, isPinching: false, isFist: false },
      { x: 0, y: 0, smoothX: 0, smoothY: 0, active: false, touching: false, isPinching: false, isFist: false },
      { x: 0, y: 0, smoothX: 0, smoothY: 0, active: false, touching: false, isPinching: false, isFist: false },
      { x: 0, y: 0, smoothX: 0, smoothY: 0, active: false, touching: false, isPinching: false, isFist: false }
    ];
    this.cursorSmoothing = 0.75; // increased responsiveness
    this.settings = null;

    // Skeleton connections
    this.HAND_CONNECTIONS = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17]
    ];
  }

  /** Dynamically update MediaPipe HandLandmarker options */
  updateOptions(handSettings) {
    if (!handSettings) return;
    this.settings = handSettings;
    if (this.handLandmarker) {
      try {
        const numHands = parseInt(handSettings.maxNumHands || 2);
        const minDetect = (parseInt(handSettings.minDetectionConfidence ?? 40)) / 100;
        const minTrack = (parseInt(handSettings.minTrackingConfidence ?? 70)) / 100;

        this.handLandmarker.setOptions({
          numHands: numHands,
          minHandDetectionConfidence: minDetect,
          minHandPresenceConfidence: minDetect,
          minTrackingConfidence: minTrack
        });
      } catch (e) {
        console.warn('[HandTracker] setOptions error:', e);
      }
    }
  }

  /** Initialize MediaPipe HandLandmarker */
  async init() {
    if (this.initialized) return true;
    try {
      console.log('[HandTracker] Loading MediaPipe...');
      const vision = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs'
      );
      const { FilesetResolver, HandLandmarker } = vision;

      const resolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      );

      const numHands = parseInt(this.settings?.maxNumHands || 2);
      const minDetect = (parseInt(this.settings?.minDetectionConfidence ?? 40)) / 100;
      const minTrack = (parseInt(this.settings?.minTrackingConfidence ?? 70)) / 100;

      this.handLandmarker = await HandLandmarker.createFromOptions(resolver, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: numHands,
        minHandDetectionConfidence: minDetect,
        minHandPresenceConfidence: minDetect,
        minTrackingConfidence: minTrack
      });

      this.initialized = true;
      console.log('[HandTracker] Ready (GPU)');
      return true;
    } catch (err) {
      console.warn('[HandTracker] GPU failed, trying CPU...', err.message);
      try {
        const vision = await import(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs'
        );
        const { FilesetResolver, HandLandmarker } = vision;
        const resolver = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
        );
        const numHands = parseInt(this.settings?.maxNumHands || 2);
        const minDetect = (parseInt(this.settings?.minDetectionConfidence ?? 40)) / 100;
        const minTrack = (parseInt(this.settings?.minTrackingConfidence ?? 70)) / 100;

        this.handLandmarker = await HandLandmarker.createFromOptions(resolver, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU'
          },
          runningMode: 'VIDEO',
          numHands: numHands,
          minHandDetectionConfidence: minDetect,
          minHandPresenceConfidence: minDetect,
          minTrackingConfidence: minTrack
        });
        this.initialized = true;
        console.log('[HandTracker] Ready (CPU fallback)');
        return true;
      } catch (err2) {
        console.error('[HandTracker] Init failed:', err2);
        return false;
      }
    }
  }

  detect(video) {
    if (!this.handLandmarker || !video || video.readyState < 2) return null;
    const now = performance.now();
    const interval = this.detectionInterval || 16;
    if (now - this.lastDetectionTime < interval) {
      return this.lastResult;
    }
    this.lastDetectionTime = now;
    try {
      this.lastResult = this.handLandmarker.detectForVideo(video, now);
      return this.lastResult;
    } catch (err) {
      console.error('[HandTracker] detectForVideo failed:', err);
      return null;
    }
  }

  /** Check if any hands are detected */
  hasHands(result) {
    return result && result.landmarks && result.landmarks.length > 0;
  }

  /** Get number of detected hands */
  handCount(result) {
    return result?.landmarks?.length || 0;
  }

  /** Calibrate - just verify hands are visible */
  calibrate() {
    this.calibrated = true;
  }

  /** Reset calibration */
  resetCalibration() {
    this.calibrated = false;
    this.cursors.forEach(c => { c.active = false; c.touching = false; c.isPinching = false; });
  }

  /**
   * Update cursor positions from detection result
   * @param {Object} result - detection result
   * @param {number} screenW
   * @param {number} screenH
   * @param {boolean} mirror
   */
  updateCursors(result, screenW, screenH, mirror = true) {
    // Save previous active state to snap smooth coordinates on initial detection
    for (let i = 0; i < this.cursors.length; i++) {
      this.cursors[i].wasActive = this.cursors[i].active;
      this.cursors[i].active = false;
    }

    if (!result?.landmarks || result.landmarks.length === 0) return;

    const maxNum = parseInt(this.settings?.maxNumHands || 2);
    const numHandsToProcess = Math.min(maxNum, result.landmarks.length);
    const detectedHands = [];

    for (let i = 0; i < numHandsToProcess; i++) {
      const landmarks = result.landmarks[i];
      if (!landmarks || landmarks.length < 21) continue;

      const palmCenter = landmarks[9];
      const rawX = mirror ? (1 - palmCenter.x) * screenW : palmCenter.x * screenW;
      const rawY = palmCenter.y * screenH;

      const thumb = landmarks[4];
      const index = landmarks[8];
      const pinchDist = Math.hypot((thumb.x - index.x) * screenW, (thumb.y - index.y) * screenH);
      const isPinching = pinchDist < 100;

      const wrist = landmarks[0];
      const getDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const isIndexCurled = getDist(landmarks[8], wrist) < getDist(landmarks[5], wrist);
      const isMiddleCurled = getDist(landmarks[12], wrist) < getDist(landmarks[9], wrist);
      const isRingCurled = getDist(landmarks[16], wrist) < getDist(landmarks[13], wrist);
      const isPinkyCurled = getDist(landmarks[20], wrist) < getDist(landmarks[17], wrist);
      const isFist = isIndexCurled && isMiddleCurled && isRingCurled && isPinkyCurled;

      detectedHands.push({ rawX, rawY, isPinching, isFist });
    }

    if (detectedHands.length === 0) return;

    // Sort detected hands left-to-right on screen and assign to slot indices
    detectedHands.sort((a, b) => a.rawX - b.rawX);
    for (let i = 0; i < Math.min(this.cursors.length, detectedHands.length); i++) {
      this._assignToSlot(i, detectedHands[i]);
    }
  }

  _assignToSlot(slotIndex, handData) {
    const cursor = this.cursors[slotIndex];
    if (!cursor.wasActive) {
      cursor.smoothX = handData.rawX;
      cursor.smoothY = handData.rawY;
    } else {
      cursor.smoothX += (handData.rawX - cursor.smoothX) * this.cursorSmoothing;
      cursor.smoothY += (handData.rawY - cursor.smoothY) * this.cursorSmoothing;
    }
    cursor.x = cursor.smoothX;
    cursor.y = cursor.smoothY;
    cursor.active = true;
    cursor.isPinching = handData.isPinching;
    cursor.isFist = handData.isFist;
  }

  /**
   * Get active cursor positions
   * @returns {Array<{x,y,active}>}
   */
  getActiveCursors() {
    return this.cursors.filter(c => c.active);
  }

  /**
   * Draw hand skeletons on canvas (both hands)
   */
  drawSkeletons(ctx, result, w, h, mirror = true) {
    if (!result?.landmarks) return;
    
    // Check global showSkeleton from graphics settings
    if (this.showSkeleton === false) return;
    
    const drawLines = this.settings?.toggleLines ?? true;
    if (!drawLines) return;
    
    const opacityPct = this.settings?.opacity ?? 35;
    const alphaMain = (0.35 * (opacityPct / 100)).toFixed(2);
    const alphaDot = (0.7 * (opacityPct / 100)).toFixed(2);
    const alphaWhite = (0.35 * (opacityPct / 100)).toFixed(2);

    const colors = [`rgba(168,85,247,${alphaMain})`, `rgba(6,182,212,${alphaMain})`];
    const dotColors = [`rgba(168,85,247,${alphaDot})`, `rgba(6,182,212,${alphaDot})`];

    for (let i = 0; i < result.landmarks.length; i++) {
      const landmarks = result.landmarks[i];
      if (!landmarks || landmarks.length < 21) continue;

      const color = colors[i % 2];
      const dotColor = dotColors[i % 2];
      const getP = (lm) => ({
        x: mirror ? (1 - lm.x) * w : lm.x * w,
        y: lm.y * h
      });

      // Draw connections
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (const [s, e] of this.HAND_CONNECTIONS) {
        const p1 = getP(landmarks[s]);
        const p2 = getP(landmarks[e]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Draw dots
      for (let j = 0; j < landmarks.length; j++) {
        const p = getP(landmarks[j]);
        const isTip = [4,8,12,16,20].includes(j);
        ctx.beginPath();
        ctx.arc(p.x, p.y, isTip ? 4 : 2, 0, Math.PI * 2);
        ctx.fillStyle = isTip ? dotColor : `rgba(255,255,255,${alphaWhite})`;
        ctx.fill();
      }
    }
  }
}


// ============================================

/* ============================================
   OSU Game Logic - Circles, Scoring, Timer
   ============================================ */

class OsuGame {
  constructor() {
    this.margins = { horizontal: 90, top: 110, bottom: 60 };
    this.settings = null;
    this.baseLifespan = 2000;
    this.circleLifespan = 2000;     // Time in ms before circle disappears
    this.innerRadius = 45;          // px, tap target size
    this.approachMaxRadius = 140;   // px, approach ring start size
    this.spawnDelay = 350;          // ms between rounds
    this.hitPadding = 75;           // extra px for hit detection (huge for whole hand)

    // Game state
    this.score = 0;
    this.timeLimit = 30000;         // ms
    this.startTime = 0;
    this.active = false;
    this.playerName = '';
    this.roundCount = 0;
    this.canSpawn = true;

    // Circles
    this.positiveCircle = null;
    this.negativeCircle = null;
    this.specialCircle = null;

    // Special States
    this.isFrozen = false;
    this.frozenAccumulatedMs = 0;
    this.freezeStartTime = 0;
    this.bonusTimeMs = 0;

    // Stats
    this.taps = 0;
    this.hits = { perfect: 0, great: 0, good: 0, miss: 0, trap: 0 };
    this.combo = 0;
    this.maxCombo = 0;
  }

  /**
   * Start a new game
   * @param {string} playerName
   * @param {number} timeLimitSec - in seconds (15, 30, 60, 90)
   */
  start(playerName, timeLimitSec) {
    const scorePos = this.settings?.effect?.scorePos ?? 3;
    this.baseLifespan = scorePos * 1000;
    this.circleLifespan = this.baseLifespan / (this.settings?.effect?.speed || 1);
    this.playerName = playerName;
    this.timeLimit = timeLimitSec * 1000;
    this.startTime = performance.now();
    this.score = 0;
    this.active = true;
    this.roundCount = 0;
    this.taps = 0;
    this.hits = { perfect: 0, great: 0, good: 0, miss: 0, trap: 0 };
    this.combo = 0;
    this.maxCombo = 0;
    this.canSpawn = true;
    this.positiveCircle = null;
    this.negativeCircle = null;
    this.specialCircle = null;
    this.isFrozen = false;
    this.frozenAccumulatedMs = 0;
    this.freezeStartTime = 0;
    this.bonusTimeMs = 0;
    this.lastHitPos = null;
    this.hasMiniGameSpawned = false;
    this.hasMathGameSpawned = false;
    this.hasCopyGameSpawned = false;
    this.hasFlowchartGameSpawned = false;
  }

  updateFreezeState(now) {
    if (this.isFrozen) {
      const freezeElapsed = now - this.freezeStartTime;
      if (freezeElapsed >= 5000) {
        this.isFrozen = false;
        this.frozenAccumulatedMs += 5000;
        this.freezeStartTime = 0;
      }
    }
  }

  updateCircles(deltaTime) {
    if (!this.active || this.isFrozen) return;
    
    // Clamp dt to prevent teleporting on frame drops (max ~3 frames at 60fps)
    const dt = Math.min(deltaTime, 50) / 10;
    
    // Cache viewport dimensions to avoid layout thrashing
    const vw = this._cachedVW || (this._cachedVW = window.innerWidth);
    const vh = this._cachedVH || (this._cachedVH = window.innerHeight);
    
    const moveCircle = (circle) => {
      if (circle && circle.active && circle.isMoving) {
        circle.x += circle.vx * dt;
        circle.y += circle.vy * dt;
        
        // Bounce off bounds
        const minX = this.margins.horizontal;
        const maxX = vw - this.margins.horizontal;
        const minY = this.margins.top;
        const maxY = vh - this.margins.bottom;

        if (circle.x < minX) { circle.x = minX; circle.vx *= -1; }
        if (circle.x > maxX) { circle.x = maxX; circle.vx *= -1; }
        if (circle.y < minY) { circle.y = minY; circle.vy *= -1; }
        if (circle.y > maxY) { circle.y = maxY; circle.vy *= -1; }
      }
    };
    
    moveCircle(this.positiveCircle);
    moveCircle(this.negativeCircle);
  }

  /**
   * Spawn a new round of 2 circles
   * @param {Array} currentCursors - array of current hand positions
   */
  spawnRound(currentCursors = []) {
    if (!this.active || !this.canSpawn) return;

    const now = performance.now();
    this.updateFreezeState(now);
    
    // Points to avoid: current hands and the last tapped position
    const avoidPoints = currentCursors.map(c => ({ x: c.x, y: c.y }));
    if (this.lastHitPos) {
      avoidPoints.push(this.lastHitPos);
    }

    const pos1 = this._randomPos(avoidPoints);
    this.roundCount++;

    // Chance to spawn a special circle alongside normal circles
    let spawnSpecial = false;
    let specialType = null;

    const effSettings = this.settings?.effect || {
      toggleIce: true, rateIce: 40,
      toggleClock: true, rateClock: 40,
      toggleMini: true, rateMini: 20,
      toggleMath: true, rateMath: 20,
      toggleCopy: true, rateCopy: 20,
      toggleFlow: true, rateFlow: 20
    };

    let pool = [];
    if(effSettings.toggleIce) pool.push({type: 'ice', weight: effSettings.rateIce});
    if(effSettings.toggleClock) pool.push({type: 'clock', weight: effSettings.rateClock});
    if(effSettings.toggleMini && !this.hasMiniGameSpawned) pool.push({type: 'mini', weight: effSettings.rateMini});
    if(effSettings.toggleMath && !this.hasMathGameSpawned) pool.push({type: 'math', weight: effSettings.rateMath});
    if(effSettings.toggleCopy && !this.hasCopyGameSpawned) pool.push({type: 'copy', weight: effSettings.rateCopy});
    if(effSettings.toggleFlow && !this.hasFlowchartGameSpawned) pool.push({type: 'flow', weight: effSettings.rateFlow ?? 20});

    const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);

    if (totalWeight > 0 && Math.random() < (effSettings.rateSpecial ?? 0.10)) {
      spawnSpecial = true;
      let rand = Math.random() * totalWeight;
      for (const item of pool) {
        rand -= item.weight;
        if (rand <= 0) {
          specialType = item.type;
          break;
        }
      }
      if(specialType === 'mini') this.hasMiniGameSpawned = true;
      if(specialType === 'math') this.hasMathGameSpawned = true;
      if(specialType === 'copy') this.hasCopyGameSpawned = true;
      if(specialType === 'flow') this.hasFlowchartGameSpawned = true;
    }

    if (!specialType) spawnSpecial = false;

    avoidPoints.push(pos1);

    if (spawnSpecial) {
      this.specialCircle = {
        id: 'special_' + this.roundCount,
        x: pos1.x, y: pos1.y,
        type: 'special',
        specialType: specialType,
        spawnTime: now,
        active: true
      };
    } else {
      this.specialCircle = null;
    }

    const pos2 = this._randomPos(avoidPoints);
    avoidPoints.push(pos2);
    
    this.positiveCircle = {
      id: 'pos_' + this.roundCount,
      x: spawnSpecial ? pos2.x : pos1.x,
      y: spawnSpecial ? pos2.y : pos1.y,
      type: 'positive',
      spawnTime: now,
      active: true,
      isMoving: false
    };

    if (this.score >= 60 && Math.random() < 0.4) {
      this.positiveCircle.isMoving = true;
      this.positiveCircle.vx = (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 1.5);
      this.positiveCircle.vy = (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 1.5);
    }

    const pos3 = this._randomPos(avoidPoints);
    let negValue = this.settings?.effect?.scoreNeg ?? 2;
    if (this.score >= 60) {
      const min = this.settings?.effect?.scoreNegMin ?? 1;
      const max = this.settings?.effect?.scoreNegMax ?? 5;
      negValue = Math.floor(Math.random() * (max - min + 1)) + min;
    }
    let negMoving = false;
    let negVx = 0, negVy = 0;

    if (this.score >= 100 && Math.random() < 0.5) {
      negMoving = true;
      negVx = (Math.random() > 0.5 ? 1 : -1) * (1 + Math.random() * 2);
      negVy = (Math.random() > 0.5 ? 1 : -1) * (1 + Math.random() * 2);
    }

    this.negativeCircle = {
      id: 'neg_' + this.roundCount,
      x: spawnSpecial ? pos3.x : pos2.x,
      y: spawnSpecial ? pos3.y : pos2.y,
      type: 'negative',
      spawnTime: now,
      active: true,
      value: negValue,
      isMoving: negMoving,
      vx: negVx,
      vy: negVy
    };
  }

  startTestMode(effectType) {
    this.active = true;
    this.testModeType = effectType;
    this.canSpawn = true;
    this.positiveCircle = null;
    this.negativeCircle = null;
    this.specialCircle = null;
    this.lastHitPos = null;
    this.roundCount = 0;
  }

  spawnTestCircle(effectType) {
    if (!this.active) return;
    const now = performance.now();
    const pos = this._randomPos();
    this.roundCount++;

    this.specialCircle = null;
    this.positiveCircle = null;
    this.negativeCircle = null;

    if (effectType === 'ice' || effectType === 'clock' || effectType === 'mini' || effectType === 'math' || effectType === 'copy' || effectType === 'flow' || effectType === 'journey') {
      this.specialCircle = {
        id: 'special_test_' + this.roundCount,
        x: pos.x, y: pos.y,
        type: 'special',
        specialType: effectType,
        spawnTime: now,
        active: true
      };
    } else {
      this.positiveCircle = {
        id: 'pos_test_' + this.roundCount,
        x: pos.x, y: pos.y,
        type: 'positive',
        spawnTime: now,
        active: true
      };
    }
  }

  /**
   * Get time remaining in ms
   */
  getTimeRemaining() {
    if (!this.active) return 0;
    const now = performance.now();
    this.updateFreezeState(now);
    
    let elapsed = now - this.startTime;
    
    // Subtract frozen time and add bonus time
    elapsed -= this.frozenAccumulatedMs;
    if (this.isFrozen) {
      elapsed -= (now - this.freezeStartTime);
    }
    
    let remain = this.timeLimit - elapsed + this.bonusTimeMs;
    return Math.max(0, remain);
  }

  /**
   * Check if time is up
   */
  isTimeUp() {
    return this.active && this.getTimeRemaining() <= 0;
  }

  /**
   * Get circle shrink progress (0 = just spawned, 1 = expired)
   */
  getCircleProgress(circle) {
    if (!circle || !circle.active) return 1;
    const elapsed = performance.now() - circle.spawnTime;
    return Math.min(1, elapsed / this.circleLifespan);
  }

  /**
   * Get current score value of positive circle
   */
  getPositiveScoreValue() {
    if (!this.positiveCircle?.active) return 0;
    const progress = this.getCircleProgress(this.positiveCircle);
    const baseScore = this.settings?.effect?.scorePos ?? 3;
    return Math.max(0, Math.ceil(baseScore * (1 - progress)));
  }

  /**
   * Get approach ring size for a circle
   * @returns {number} current ring radius in px
   */
  getApproachRingSize(circle) {
    if (!circle?.active) return this.innerRadius;
    const progress = this.getCircleProgress(circle);
    // Ring shrinks from approachMaxRadius to innerRadius
    return this.innerRadius + (this.approachMaxRadius - this.innerRadius) * (1 - progress);
  }

  /**
   * Check if circle is near expiry (last 30%)
   */
  isNearExpiry(circle) {
    if (!circle?.active) return false;
    return this.getCircleProgress(circle) > 0.70;
  }

  /**
   * Tap the positive circle
   * @returns {Object|null} { score, label }
   */
  tapPositive() {
    if (!this.positiveCircle?.active) return null;
    const score = this.getPositiveScoreValue();
    this.score += score;
    this.taps++;

    if (score >= 3) { this.hits.perfect++; }
    else if (score === 2) { this.hits.great++; }
    else if (score === 1) { this.hits.good++; }
    else { this.hits.miss++; }

    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    this._deactivateAll();

    const label = score === 3 ? 'PERFECT!' : score === 2 ? 'GREAT!' : score === 1 ? 'GOOD' : 'MISS';
    return { score, label, type: 'positive' };
  }

  /**
   * Tap the negative circle
   * @returns {Object|null}
   */
  tapNegative() {
    if (!this.negativeCircle?.active) return null;
    const penalty = this.negativeCircle.value || 1;
    this.score = Math.max(0, this.score - penalty);
    this.taps++;
    this.hits.trap++;
    this.combo = 0;

    this._deactivateAll();
    return { score: -penalty, label: `-${penalty}`, type: 'negative' };
  }

  tapSpecial() {
    if (!this.specialCircle?.active) return null;
    const type = this.specialCircle.specialType;
    const now = performance.now();
    
    if (type === 'clock') {
      this.bonusTimeMs += 5000;
    } else if (type === 'ice') {
      if (!this.isFrozen) {
        this.isFrozen = true;
        this.freezeStartTime = now;
      } else {
        // Reset freeze timer if hit again while frozen
        this.freezeStartTime = now;
      }
    }
    
    this._deactivateAll();
    return { score: 0, label: type === 'clock' ? '+5s' : type === 'ice' ? 'FREEZE' : 'MINIGAME', type: 'special', specialType: type };
  }

  activateFreeze(durationMs = 999999) {
    this.isFrozen = true;
    this.freezeStartTime = performance.now();
    // Normally freeze lasts 5 seconds (hardcoded in updateFreezeState), 
    // but we can add a custom duration logic if we update updateFreezeState.
    // For minigame, we just set isFrozen = true and manually end it later.
  }

  deactivateFreeze() {
    if (this.isFrozen) {
      this.isFrozen = false;
      this.frozenAccumulatedMs += (performance.now() - this.freezeStartTime);
      this.freezeStartTime = 0;
    }
  }

  /**
   * Hit test a cursor position against circles
   * @param {number} cx cursor X
   * @param {number} cy cursor Y
   * @returns {Object|null} tap result
   */
  hitTest(cx, cy) {
    const hitRadius = this.innerRadius / 2 + this.hitPadding;

    // Check special circle first
    if (this.specialCircle?.active) {
      const dist = Math.hypot(cx - this.specialCircle.x, cy - this.specialCircle.y);
      if (dist < hitRadius) {
        this.lastHitPos = { x: cx, y: cy };
        return this.tapSpecial();
      }
    }

    // Check positive circle
    if (this.positiveCircle?.active) {
      const dist = Math.hypot(cx - this.positiveCircle.x, cy - this.positiveCircle.y);
      if (dist < hitRadius) {
        this.lastHitPos = { x: cx, y: cy };
        return this.tapPositive();
      }
    }

    // Check negative circle
    if (this.negativeCircle?.active) {
      const dist = Math.hypot(cx - this.negativeCircle.x, cy - this.negativeCircle.y);
      if (dist < hitRadius) {
        this.lastHitPos = { x: cx, y: cy };
        return this.tapNegative();
      }
    }

    return null;
  }

  /**
   * Check if circles have expired and need respawning
   * @returns {boolean} true if expired
   */
  checkExpired() {
    const posExpired = this.positiveCircle?.active && this.getCircleProgress(this.positiveCircle) >= 1;
    const negExpired = this.negativeCircle?.active && this.getCircleProgress(this.negativeCircle) >= 1;
    const specialExpired = this.specialCircle?.active && this.getCircleProgress(this.specialCircle) >= 1;

    if (posExpired || negExpired || specialExpired) {
      // Only reset combo if missed a positive circle
      if (posExpired) this.combo = 0;
      this._deactivateAll();
      return true;
    }
    return false;
  }

  /** Deactivate all circles */
  _deactivateAll() {
    if (this.positiveCircle) this.positiveCircle.active = false;
    if (this.negativeCircle) this.negativeCircle.active = false;
    if (this.specialCircle) this.specialCircle.active = false;
  }

  /**
   * Get final game result
   */
  getResult() {
    const endTime = performance.now();
    const durationMs = endTime - this.startTime;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);

    return {
      playerName: this.playerName,
      score: this.score,
      rounds: this.roundCount,
      taps: this.taps,
      hits: { ...this.hits },
      combo: this.maxCombo,
      timeLimit: this.timeLimit / 1000,
      duration: `${minutes}m ${seconds}s`,
      durationMs,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('th-TH'),
      timestamp: Date.now()
    };
  }

  /**
   * Random position avoiding edges and an array of other positions
   * @param {Array} avoidArray - array of {x,y} points to avoid
   */
  _randomPos(avoidArray = []) {
    const margin = this.margins.horizontal;
    const topMargin = this.margins.top;
    const bottomMargin = this.margins.bottom;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const minDist = 280; // Distance for safety

    let x, y, attempts = 0;
    let isValid = false;

    do {
      x = margin + Math.random() * (w - margin * 2);
      y = topMargin + Math.random() * (h - topMargin - bottomMargin);
      attempts++;
      
      isValid = true;
      for (const avoid of avoidArray) {
        if (Math.hypot(x - avoid.x, y - avoid.y) < minDist) {
          isValid = false;
          break;
        }
      }
    } while (!isValid && attempts < 40);

    return { x, y };
  }

  /**
   * Format time for display
   * @param {number} ms
   * @returns {string}
   */
  static formatTime(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    if (min > 0) return `${min}:${sec.toString().padStart(2, '0')}`;
    return `${sec}`;
  }
}


// ============================================

/* ============================================
   App Controller - AR OSU! Main Loop
   ============================================ */







class App {
  constructor() {
    this.sound = new SoundManager();
    this.camera = new CameraManager();
    this.handTracker = new HandTracker();
    this.game = new OsuGame();
    this.history = new HistoryManager();

    this.currentScreen = 'menu';
    this.playerName = '';
    this.selectedTime = 30; // seconds
    this.animFrameId = null;

    // Calibration
    this.calibStartTime = 0;
    this.calibDuration = 5000; // 5 seconds

    // Timer warning state
    this.timerWarningActive = false;
    this.lastClockTickSec = -1;

    // Combo effects
    this.lastComboLevel = 0; // 0=none, 1=gold(5+), 2=rainbow(10+)

    // Status border
    this.statusBorderTimeout = null;

    // Minigame 67 state
    this.miniGameActive = false;
    this.miniGamePhase = 'none'; // 'none', 'intro', 'play'
    this.miniGameScore = 0;
    this.miniGameLastSec = -1;
    this.miniGameIntroLastSec = -1;
    this.miniGameStartTime = 0;
    this.miniGamePlayStart = 0;

    // History state
    this.historyCurrentTimeLimit = 30;
    this.historySortOrder = 'desc';

    this.miniGameRaiseCount = 0;
    this.miniGameLastHighHand = null; // index of hand that was higher last
    this.miniGameWarningActive = false;
    this.miniGameWrongCount = 0;

    // Math Minigame state
    this.mathGameActive = false;
    this.mathGamePhase = 'none';

    // Copyright Minigame state
    this.copyGameActive = false;
    this.copyGamePhase = 'none'; // 'none', 'intro1', 'intro1_wait', 'intro2', 'pregame', 'play'
    this.copyGameScore = 0;
    this.copyQuestionIndex = 0;
    this.copyCurrentQuestions = [];
    this.copyCurrentAnswers = [];
    this.copyQuestionStartTime = 0;
    this.copySkipHoldStart = 0;
    this.copyIsHoveringSkip = false;

    // Flowchart Minigame state
    this.flowGameActive = false;
    this.flowGamePhase = 'none'; // 'none','intro','rules','tutorial','countdown','play','checking'
    this.flowGameScore = 0;
    this.flowQuestionIndex = 0;
    this.flowCurrentQuestions = [];
    this.flowTotalQuestions = 4;
    this.flowSkipHoldStart = 0;
    this.flowIsHoveringSkip = false;
    this.flowBlocks = [];       // floating blocks in play
    this.flowSlots = [];        // answer slots
    this.flowGrabbedBlock = null; // currently grabbed block {id, el, offsetX, offsetY}
    this.flowTutorialState = 'idle'; // 'idle','grabbed','placed'
    this.flowTutorialBlockEl = null;
    this.viewportWidth = window.innerWidth;
    this.viewportHeight = window.innerHeight;
    this.lastCursorStates = [
      { active: false, width: 0, height: 0 },
      { active: false, width: 0, height: 0 }
    ];
    this.hasPlayedBetatester = false;

    this.dom = {};
  }

  async init() {
    this._cacheDom();
    this._loadSettings();
    this._bindEvents();
    
    // Mouse fallback for testing
    this.mockMouseCursor = { x: 0, y: 0, active: false, isFist: false };
    window.addEventListener('mousemove', (e) => {
      this.mockMouseCursor.x = e.clientX;
      this.mockMouseCursor.y = e.clientY;
      this.mockMouseCursor.active = true;
    });
    window.addEventListener('mousedown', () => {
      this.mockMouseCursor.isFist = true;
    });
    window.addEventListener('mouseup', () => {
      this.mockMouseCursor.isFist = false;
    });
    
    // Cache viewport dimensions to avoid layout thrashing in game loop
    window.addEventListener('resize', () => {
      this.viewportWidth = window.innerWidth;
      this.viewportHeight = window.innerHeight;
    });
    
    // Initial state setup for history API
    if (window.history && window.history.replaceState) {
      window.history.replaceState({ screen: 'menu' }, '', '#menu');
    }
    
    this.showScreen('menu', false);
    console.log('[App] AR OSU Initialized');
  }

  _cacheDom() {
    this.dom = {
      // Screens
      screenMenu: document.getElementById('screen-menu'),
      screenCalibration: document.getElementById('screen-calibration'),
      screenGame: document.getElementById('screen-game'),
      screenResult: document.getElementById('screen-result'),
      screenHistory: document.getElementById('screen-history'),
      screenSettingsHub: document.getElementById('screen-settings-hub'),
      screenSettingsEffect: document.getElementById('screen-settings-effect'),
      screenSettingsHand: document.getElementById('screen-settings-hand'),
      screenSettingsCamera: document.getElementById('screen-settings-camera'),

      // Menu
      playerNameInput: document.getElementById('player-name'),
      btnStart: document.getElementById('btn-start'),
      btnHistory: document.getElementById('btn-history'),
      btnSettingsHub: document.getElementById('btn-settings-hub'),
      timeBtns: document.querySelectorAll('.time-btn'),

      // Settings Hub
      btnHubMargin: document.getElementById('btn-hub-margin'),
      btnHubEffect: document.getElementById('btn-hub-effect'),
      btnHubHand: document.getElementById('btn-hub-hand'),
      btnHubCamera: document.getElementById('btn-hub-camera'),
      btnHubTest: document.getElementById('btn-hub-test'),
      btnBackHub: document.getElementById('btn-back-hub'),

      // Settings - Margin
      screenSettings: document.getElementById('screen-settings'),
      settingsPreviewBox: document.getElementById('settings-preview-box'),
      btnSaveSettings: document.getElementById('btn-save-settings'),
      inputMarginTop: document.getElementById('margin-top'),
      inputMarginBottom: document.getElementById('margin-bottom'),
      inputMarginHorizontal: document.getElementById('margin-horizontal'),
      valMarginTop: document.getElementById('val-margin-top'),
      valMarginBottom: document.getElementById('val-margin-bottom'),
      valMarginHorizontal: document.getElementById('val-margin-horizontal'),
      btnMarginReset: document.getElementById('btn-margin-reset'),

      // Settings - Effect
      effRateIce: document.getElementById('eff-rate-ice'),
      effToggleIce: document.getElementById('eff-toggle-ice'),
      effRateClock: document.getElementById('eff-rate-clock'),
      effToggleClock: document.getElementById('eff-toggle-clock'),
      effRateMini: document.getElementById('eff-rate-mini'),
      effToggleMini: document.getElementById('eff-toggle-mini'),
      mini67SettingsPanel: document.getElementById('mini67-settings-panel'),
      mini67Hits: document.getElementById('mini67-hits'),
      mini67Height: document.getElementById('mini67-height'),
      effRateMath: document.getElementById('eff-rate-math'),
      effToggleMath: document.getElementById('eff-toggle-math'),
      mathSettingsPanel: document.getElementById('math-settings-panel'),
      mathQCount1: document.getElementById('math-qcount-1'),
      mathQCount2: document.getElementById('math-qcount-2'),
      mathQCount3: document.getElementById('math-qcount-3'),
      mathScore: document.getElementById('math-score'),
      mathTime: document.getElementById('math-time'),
      mathDigits: document.getElementById('math-digits'),
      mathOperands: document.getElementById('math-operands'),
      mathOpAdd: document.getElementById('math-op-add'),
      mathOpSub: document.getElementById('math-op-sub'),
      mathOpMul: document.getElementById('math-op-mul'),
      mathOpDiv: document.getElementById('math-op-div'),
      mathOpPow: document.getElementById('math-op-pow'),
      mathOpSqrt: document.getElementById('math-op-sqrt'),
      
      // Settings - Copyright
      effRateCopy: document.getElementById('eff-rate-copy'),
      effToggleCopy: document.getElementById('eff-toggle-copy'),
      copySettingsPanel: document.getElementById('copy-settings-panel'),
      copyScore: document.getElementById('copy-score'),
      copyTime: document.getElementById('copy-time'),

      // Flowchart settings
      effRateFlow: document.getElementById('eff-rate-flow'),
      effToggleFlow: document.getElementById('eff-toggle-flow'),
      flowSettingsPanel: document.getElementById('flow-settings-panel'),
      flowScore: document.getElementById('flow-score'),
      flowQcount: document.getElementById('flow-qcount'),

      // Journey settings
      effRateJourney: document.getElementById('eff-rate-journey'),
      effToggleJourney: document.getElementById('eff-toggle-journey'),
      journeySettingsPanel: document.getElementById('journey-settings-panel'),
      journeyScore: document.getElementById('journey-score'),

      // Journey UI
      journeyIntroOverlay: document.getElementById('journey-intro-overlay'),
      journeyIntroCountdown: document.getElementById('journey-intro-countdown'),
      journeyPlayHud: document.getElementById('journey-play-hud'),
      journeyLevelCount: document.getElementById('journey-level-count'),
      journeyScoreDisplay: document.getElementById('journey-score-display'),
      journeyScoreLabel: document.getElementById('journey-score-label'),
      journeyInstructionText: document.getElementById('journey-instruction-text'),
      journeyGrid: document.getElementById('journey-grid'),
      journeySlotsContainer: document.getElementById('journey-slots-container'),
      journeySubmitContainer: document.getElementById('journey-submit-container'),
      journeySkipBtn: document.getElementById('journey-skip-btn'),

      effScorePos: document.getElementById('eff-score-pos'),
      effScoreNeg: document.getElementById('eff-score-neg'),
      effScoreNegMin: document.getElementById('eff-score-neg-min'),
      effScoreNegMax: document.getElementById('eff-score-neg-max'),
      effSpeed: document.getElementById('eff-speed'),
      valEffSpeed: document.getElementById('val-eff-speed'),
      btnEffReset: document.getElementById('btn-eff-reset'),
      btnBackEffect: document.getElementById('btn-back-effect'),

      // Settings - Hand
      handToggleLines: document.getElementById('hand-toggle-lines'),
      handMaxNum: document.getElementById('hand-max-num'),
      valHandMaxNum: document.getElementById('val-hand-max-num'),
      handMinDetectConf: document.getElementById('hand-min-detect-conf'),
      valHandMinDetectConf: document.getElementById('val-hand-min-detect-conf'),
      handMinTrackConf: document.getElementById('hand-min-track-conf'),
      valHandMinTrackConf: document.getElementById('val-hand-min-track-conf'),
      handOpacity: document.getElementById('hand-opacity'),
      valHandOpacity: document.getElementById('val-hand-opacity'),
      handToggleCursors: document.getElementById('hand-toggle-cursors'),
      handSize: document.getElementById('hand-size'),
      valHandSize: document.getElementById('val-hand-size'),
      handSens: document.getElementById('hand-sens'),
      valHandSens: document.getElementById('val-hand-sens'),
      handToggleMiddleRing: document.getElementById('hand-toggle-middle-ring'),
      handToggleEdgeRing: document.getElementById('hand-toggle-edge-ring'),
      handRingOpacity: document.getElementById('hand-ring-opacity'),
      valHandRingOpacity: document.getElementById('val-hand-ring-opacity'),
      btnHandReset: document.getElementById('btn-hand-reset'),
      btnBackHand: document.getElementById('btn-back-hand'),

      // Settings - Camera
      cameraPreviewCanvas: document.getElementById('camera-preview-canvas'),
      cameraSelect: document.getElementById('camera-select'),
      camBright: document.getElementById('cam-bright'),
      valCamBright: document.getElementById('val-cam-bright'),
      camZoom: document.getElementById('cam-zoom'),
      valCamZoom: document.getElementById('val-cam-zoom'),
      camPanX: document.getElementById('cam-panx'),
      valCamPanX: document.getElementById('val-cam-panx'),
      camPanY: document.getElementById('cam-pany'),
      valCamPanY: document.getElementById('val-cam-pany'),
      camRot: document.getElementById('cam-rot'),
      valCamRot: document.getElementById('val-cam-rot'),
      btnCamReset: document.getElementById('btn-cam-reset'),
      btnBackCamera: document.getElementById('btn-back-camera'),

      // Settings - Graphics
      screenSettingsGraphics: document.getElementById('screen-settings-graphics'),
      btnHubGraphics: document.getElementById('btn-hub-graphics'),
      btnBackGraphics: document.getElementById('btn-back-graphics'),
      btnBrowserGuide: document.getElementById('btn-browser-guide'),
      screenBrowserGuide: document.getElementById('screen-browser-guide'),
      btnBackFromGuide: document.getElementById('btn-back-from-guide'),
      browserDetectedText: document.getElementById('browser-detected-text'),
      browserGuideContent: document.getElementById('browser-guide-content'),
      gfxCamRes: document.getElementById('gfx-cam-res'),
      gfxCanvasScale: document.getElementById('gfx-canvas-scale'),
      gfxDetectFps: document.getElementById('gfx-detect-fps'),
      gfxShowSkeleton: document.getElementById('gfx-show-skeleton'),
      gfxAnimations: document.getElementById('gfx-animations'),
      valGfxCanvasScale: document.getElementById('val-gfx-canvas-scale'),
      valGfxDetectFps: document.getElementById('val-gfx-detect-fps'),
      valGfxCamRes: document.getElementById('val-gfx-cam-res'),

      // Test System
      btnBackTest: document.getElementById('btn-back-test'),
      testEffFreeze: document.getElementById('test-eff-freeze'),
      testEffTime: document.getElementById('test-eff-time'),
      testEffGold: document.getElementById('test-eff-gold'),
      testEffRainbow: document.getElementById('test-eff-rainbow'),
      testEffWarning: document.getElementById('test-eff-warning'),
      testEffMini: document.getElementById('test-eff-mini'),
      testEffMath: document.getElementById('test-eff-math'),
      testEffCopy: document.getElementById('test-eff-copy'),
      testEffFlow: document.getElementById('test-eff-flow'),
      testEffJourney: document.getElementById('test-eff-journey'),
      btnExitTestGame: document.getElementById('btn-exit-test-game'),

      // Calibration
      calibCanvas: document.getElementById('calibration-canvas'),
      calibCountdown: document.getElementById('calib-countdown'),
      btnCancelCalib: document.getElementById('btn-cancel-calibration'),

      // Game
      gameCameraCanvas: document.getElementById('game-camera-canvas'),
      handOverlayCanvas: document.getElementById('hand-overlay-canvas'),
      osuPlayfield: document.getElementById('osu-playfield'),
      gameTimer: document.getElementById('game-timer'),
      gameScore: document.getElementById('game-score'),

      // Effect overlays
      timerWarningOverlay: document.getElementById('timer-warning-overlay'),
      comboGoldOverlay: document.getElementById('combo-gold-overlay'),
      comboRainbowOverlay: document.getElementById('combo-rainbow-overlay'),
      statusBorderOverlay: document.getElementById('status-border-overlay'),
      comboBadge: document.getElementById('combo-badge'),
      comboBadgeText: document.getElementById('combo-badge-text'),
      frozenBadge: document.getElementById('frozen-badge'),

      // Minigame
      mini67RuleText: document.getElementById('mini67-rule-text'),
      miniGameIntroOverlay: document.getElementById('minigame-intro-overlay'),
      miniGameIntroCountdown: document.getElementById('minigame-intro-countdown'),
      miniGamePlayHud: document.getElementById('minigame-play-hud'),
      miniGameTimer: document.getElementById('minigame-timer'),
      miniGameCounter: document.getElementById('minigame-counter'),
      miniGameScoreDisplay: document.getElementById('minigame-score'),
      miniGameScoreLabel: document.getElementById('minigame-score-label'),
      miniGameWarningOverlay: document.getElementById('minigame-warning-overlay'),
      mgHandLeft: document.getElementById('mg-hand-left'),
      mgHandRight: document.getElementById('mg-hand-right'),

      // Math Minigame
      mathIntroOverlay: document.getElementById('math-intro-overlay'),
      mathIntroDesc: document.getElementById('math-intro-desc'),
      mathIntroCountdown: document.getElementById('math-intro-countdown'),
      mathPlayHud: document.getElementById('math-play-hud'),
      mathQuestionCount: document.getElementById('math-question-count'),
      mathTimerText: document.getElementById('math-timer-text'),
      mathTimerBar: document.getElementById('math-timer-bar'),
      mathScoreMarkers: document.getElementById('math-score-markers'),
      mathEquationContainer: document.getElementById('math-equation-container'),
      mathEquationText: document.getElementById('math-equation-text'),
      mathScoreDisplay: document.getElementById('math-score-display'),
      mathScoreLabel: document.getElementById('math-score-label'),

      // Copyright Minigame
      copyIntroOverlay: document.getElementById('copy-intro-overlay'),
      copyIntroText1: document.getElementById('copy-intro-text1'),
      copyIntroPage2: document.getElementById('copy-intro-page2'),
      copyIntroCountdown: document.getElementById('copy-intro-countdown'),
      copySkipContainer: document.getElementById('copy-skip-container'),
      copyPlayHud: document.getElementById('copy-play-hud'),
      copyQuestionCount: document.getElementById('copy-question-count'),
      copyTimerText: document.getElementById('copy-timer-text'),
      copyTimerBar: document.getElementById('copy-timer-bar'),
      copyScoreMarkers: document.getElementById('copy-score-markers'),
      copyQuestionContainer: document.getElementById('copy-question-container'),
      copyQuestionText: document.getElementById('copy-question-text'),
      copyScoreDisplay: document.getElementById('copy-score-display'),
      copyScoreLabel: document.getElementById('copy-score-label'),

      // Flowchart Minigame
      flowIntroOverlay: document.getElementById('flow-intro-overlay'),
      flowIntroCountdown: document.getElementById('flow-intro-countdown'),
      flowSkipContainer: document.getElementById('flow-skip-container'),
      flowRulesOverlay: document.getElementById('flow-rules-overlay'),
      flowRulesScore: document.getElementById('flow-rules-score'),
      flowTutorialOverlay: document.getElementById('flow-tutorial-overlay'),
      flowTutorialDropzone: document.getElementById('flow-tutorial-dropzone'),
      flowTutorialBlock: document.getElementById('flow-tutorial-block'),
      flowTutorialText: document.getElementById('flow-tutorial-text'),
      flowCountdownOverlay: document.getElementById('flow-countdown-overlay'),
      flowCountdownNum: document.getElementById('flow-countdown-num'),
      flowPlayHud: document.getElementById('flow-play-hud'),
      flowQuestionCount: document.getElementById('flow-question-count'),
      flowScoreDisplay: document.getElementById('flow-score-display'),
      flowScoreLabel: document.getElementById('flow-score-label'),
      flowSubmitContainer: document.getElementById('flow-submit-container'),

      // Result
      resultScore: document.getElementById('result-score'),
      resPerfect: document.getElementById('res-perfect'),
      resCombo: document.getElementById('res-combo'),
      resTrap: document.getElementById('res-trap'),
      resTaps: document.getElementById('res-taps'),
      btnRestart: document.getElementById('btn-restart'),
      btnExit: document.getElementById('btn-exit'),

      // History
      historyList: document.getElementById('history-list'),
      historyTimeTabs: document.querySelectorAll('#history-time-tabs button'),
      btnSortHistory: document.getElementById('btn-sort-history'),
      btnBackMenu: document.getElementById('btn-back-menu'),
      btnExportCSV: document.getElementById('btn-export-csv'),
      btnExportExcel: document.getElementById('btn-export-excel'),
      btnSelectAllHistory: document.getElementById('btn-select-all-history'),
      btnDeleteHistory: document.getElementById('btn-delete-history'),

      // Global
      cursors: [
        document.getElementById('hand-cursor-0'),
        document.getElementById('hand-cursor-1'),
        document.getElementById('hand-cursor-2'),
        document.getElementById('hand-cursor-3')
      ].filter(Boolean),
      loadingOverlay: document.getElementById('loading-overlay'),
      loadingText: document.getElementById('loading-text'),
      cameraVideo: document.getElementById('camera-video'),
    };
  }

  _bindEvents() {
    // Menu
    this.dom.playerNameInput.addEventListener('input', () => {
      this.playerName = this.dom.playerNameInput.value.trim();
      this.dom.btnStart.disabled = !this.playerName;
    });

    this.dom.timeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.dom.timeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedTime = parseInt(btn.dataset.time);
        this.sound.init(); this.sound.playTick();
      });
    });

    this.dom.btnStart.addEventListener('click', () => {
      if (!this.playerName) return;
      this.sound.init(); 
      this.sound.playStartGame();
      this._startCalibration();
    });

    this.dom.btnHistory.addEventListener('click', () => {
      this.sound.init(); this.sound.playTick();
      this._showHistory();
    });

    // Settings Hub Navigation
    this.dom.btnSettingsHub.addEventListener('click', () => {
      this.sound.init(); this.sound.playTick();
      this.showScreen('settings-hub');
    });

    this.dom.btnBackHub.addEventListener('click', () => {
      this.sound.playTick();
      this.showScreen('menu');
    });

    this.dom.btnHubMargin.addEventListener('click', () => {
      this.sound.playTick();
      this.showScreen('settings');
      this._updateSettingsLabels();
    });

    this.dom.btnHubEffect.addEventListener('click', () => {
      this.sound.playTick();
      this.showScreen('settings-effect');
      this._updateSettingsLabels();
    });

    this.dom.btnHubHand.addEventListener('click', () => {
      this.sound.playTick();
      this.showScreen('settings-hand');
      this._updateSettingsLabels();
    });

    this.dom.btnHubCamera.addEventListener('click', () => {
      this.sound.playTick();
      this._startCameraPreview();
      this.showScreen('settings-camera');
      this._updateSettingsLabels();
    });

    this.dom.btnHubTest.addEventListener('click', () => {
      this.sound.playTick();
      if (!this.hasPlayedBetatester) {
        this.sound.playBetatester();
        this.hasPlayedBetatester = true;
      }
      this.showScreen('test');
    });

    // Graphics Settings Hub Button
    if (this.dom.btnHubGraphics) {
      this.dom.btnHubGraphics.addEventListener('click', () => {
        this.sound.playTick();
        this.showScreen('settings-graphics');
        this._updateSettingsLabels();
      });
    }

    // Graphics Preset Buttons
    const presets = document.querySelectorAll('.gfx-preset-btn');
    presets.forEach(btn => {
      btn.addEventListener('click', () => {
        presets.forEach(b => {
          b.classList.remove('active');
          b.className = b.className.replace(/border-cyan-400|bg-cyan-400\/15|border-green-400|bg-green-400\/15|border-orange-400|bg-orange-400\/15/g, '');
          b.classList.add('border-white/10', 'bg-white/5');
        });
        btn.classList.remove('border-white/10', 'bg-white/5');
        btn.classList.add('active');
        this.sound.playTick();
        
        const preset = btn.dataset.preset;
        if (preset === 'high') {
          btn.classList.add('border-green-400', 'bg-green-400/15');
          if (this.dom.gfxCamRes) this.dom.gfxCamRes.value = '1280';
          if (this.dom.gfxCanvasScale) this.dom.gfxCanvasScale.value = '100';
          if (this.dom.gfxDetectFps) this.dom.gfxDetectFps.value = '16';
          if (this.dom.gfxAnimations) this.dom.gfxAnimations.checked = true;

          // Hand Visuals - High
          if (this.dom.handToggleLines) this.dom.handToggleLines.checked = true;
          if (this.dom.handOpacity) this.dom.handOpacity.value = 35;
          if (this.dom.handToggleCursors) this.dom.handToggleCursors.checked = true;
          if (this.dom.handSize) this.dom.handSize.value = 90;
          if (this.dom.handToggleMiddleRing) this.dom.handToggleMiddleRing.checked = true;
          if (this.dom.handToggleEdgeRing) this.dom.handToggleEdgeRing.checked = true;
          if (this.dom.handRingOpacity) this.dom.handRingOpacity.value = 100;
        } else if (preset === 'medium') {
          btn.classList.add('border-cyan-400', 'bg-cyan-400/15');
          if (this.dom.gfxCamRes) this.dom.gfxCamRes.value = '640';
          if (this.dom.gfxCanvasScale) this.dom.gfxCanvasScale.value = '50';
          if (this.dom.gfxDetectFps) this.dom.gfxDetectFps.value = '33';
          if (this.dom.gfxAnimations) this.dom.gfxAnimations.checked = true;

          // Hand Visuals - Medium
          if (this.dom.handToggleLines) this.dom.handToggleLines.checked = true;
          if (this.dom.handOpacity) this.dom.handOpacity.value = 20;
          if (this.dom.handToggleCursors) this.dom.handToggleCursors.checked = true;
          if (this.dom.handSize) this.dom.handSize.value = 70;
          if (this.dom.handToggleMiddleRing) this.dom.handToggleMiddleRing.checked = false;
          if (this.dom.handToggleEdgeRing) this.dom.handToggleEdgeRing.checked = true;
          if (this.dom.handRingOpacity) this.dom.handRingOpacity.value = 100;
        } else if (preset === 'low') {
          btn.classList.add('border-orange-400', 'bg-orange-400/15');
          if (this.dom.gfxCamRes) this.dom.gfxCamRes.value = '320';
          if (this.dom.gfxCanvasScale) this.dom.gfxCanvasScale.value = '0';
          if (this.dom.gfxDetectFps) this.dom.gfxDetectFps.value = '66';
          if (this.dom.gfxAnimations) this.dom.gfxAnimations.checked = false;

          // Hand Visuals - Low
          if (this.dom.handToggleLines) this.dom.handToggleLines.checked = true;
          if (this.dom.handOpacity) this.dom.handOpacity.value = 0;
          if (this.dom.handToggleCursors) this.dom.handToggleCursors.checked = true;
          if (this.dom.handSize) this.dom.handSize.value = 40;
          if (this.dom.handToggleMiddleRing) this.dom.handToggleMiddleRing.checked = false;
          if (this.dom.handToggleEdgeRing) this.dom.handToggleEdgeRing.checked = true;
          if (this.dom.handRingOpacity) this.dom.handRingOpacity.value = 50;
        }
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    });

    // Save & Back Buttons
    const saveAndBackToHub = () => {
      this.sound.playTick();
      this._saveSettings();
      this.showScreen('settings-hub');
    };

    this.dom.btnSaveSettings.addEventListener('click', saveAndBackToHub);
    if(this.dom.btnBackEffect) this.dom.btnBackEffect.addEventListener('click', saveAndBackToHub);
    if(this.dom.btnBackHand) this.dom.btnBackHand.addEventListener('click', saveAndBackToHub);
    if(this.dom.btnBackGraphics) this.dom.btnBackGraphics.addEventListener('click', saveAndBackToHub);
    if(this.dom.btnBackCamera) this.dom.btnBackCamera.addEventListener('click', () => {
      this._stopCameraPreview();
      saveAndBackToHub();
    });

    if(this.dom.btnBrowserGuide) {
      this.dom.btnBrowserGuide.addEventListener('click', () => {
        this.sound.playTick();
        const userAgent = navigator.userAgent;
        let browser = "Unknown";
        
        if (userAgent.match(/edg/i)) browser = "Edge";
        else if (userAgent.match(/opr\//i)) browser = "Opera";
        else if (userAgent.match(/chrome|chromium|crios/i)) browser = "Chrome";
        else if (userAgent.match(/firefox|fxios/i)) browser = "Firefox";
        else if (userAgent.match(/safari/i)) browser = "Safari";

        this.dom.browserDetectedText.innerHTML = `บราวเซอร์ของคุณคือ / Your browser is:<br><span class="text-2xl text-yellow-400">${browser}</span>`;
        
        let guideHtml = '';
        if (browser === 'Edge') {
          guideHtml = `<p class="font-bold text-red-300 text-base mb-3">Edge มักจะจำกัดการทำงานของเว็บด้วยโหมดประหยัดพลังงาน<br><span class="text-xs font-normal">Edge often limits performance with Efficiency mode</span></p>
                       <ul class="list-none space-y-3 text-sm">
                         <li class="flex items-start gap-2"><span class="text-yellow-400">1.</span> <div>ไปที่ <strong>ตั้งค่า (Settings) > ระบบและประสิทธิภาพ (System and performance)</strong><br><span class="text-xs opacity-70">Go to Settings > System and performance</span></div></li>
                         <li class="flex items-start gap-2"><span class="text-yellow-400">2.</span> <div>ปิดการใช้งาน <strong>โหมดประสิทธิภาพการทำงาน (Efficiency mode)</strong><br><span class="text-xs opacity-70">Turn OFF Efficiency mode</span></div></li>
                         <li class="flex items-start gap-2"><span class="text-yellow-400">3.</span> <div>เปิดใช้งาน <strong>ใช้การเร่งด้วยฮาร์ดแวร์เมื่อสามารถใช้ได้ (Use hardware acceleration)</strong><br><span class="text-xs opacity-70">Turn ON Hardware acceleration</span></div></li>
                       </ul>`;
        } else if (browser === 'Chrome') {
          guideHtml = `<p class="font-bold text-green-400 text-base mb-3">Chrome เล่นได้ดีที่สุดแล้ว!<br><span class="text-xs font-normal">Chrome is highly recommended!</span></p>
                       <p class="text-sm mb-2 opacity-90">แต่ถ้ายังกระตุก / If still lagging:</p>
                       <ul class="list-none space-y-3 text-sm">
                         <li class="flex items-start gap-2"><span class="text-yellow-400">1.</span> <div>ไปที่ <strong>ตั้งค่า (Settings) > ระบบ (System)</strong><br><span class="text-xs opacity-70">Go to Settings > System</span></div></li>
                         <li class="flex items-start gap-2"><span class="text-yellow-400">2.</span> <div>เปิดใช้งาน <strong>ใช้การเร่งด้วยฮาร์ดแวร์เมื่อสามารถใช้ได้ (Use graphics acceleration)</strong><br><span class="text-xs opacity-70">Ensure Hardware acceleration is ON</span></div></li>
                         <li class="flex items-start gap-2"><span class="text-yellow-400">3.</span> <div>ปรับระดับกราฟิกในเกม (ในเมนูก่อนหน้านี้) ให้เป็น <strong>ต่ำ (Low)</strong><br><span class="text-xs opacity-70">Lower in-game graphics preset</span></div></li>
                       </ul>`;
        } else {
          guideHtml = `<p class="text-base text-yellow-200">เพื่อให้เล่นได้ลื่นไหล กรุณาตรวจสอบให้แน่ใจว่าบราวเซอร์ของคุณรองรับ WebGL และเปิดใช้งาน Hardware Acceleration แล้ว</p>
                       <p class="text-sm mt-2 opacity-70">To ensure smooth gameplay, make sure your browser supports WebGL and Hardware Acceleration is enabled.</p>`;
        }

        this.dom.browserGuideContent.innerHTML = guideHtml;
        this.showScreen('browser-guide');
      });
    }

    if (this.dom.btnBackFromGuide) {
      this.dom.btnBackFromGuide.addEventListener('click', () => {
        this.sound.playTick();
        this.showScreen('settings-graphics');
      });
    }
    this.dom.btnBackTest.addEventListener('click', () => {
      this.sound.playTick();
      this._cleanupEffects();
      this.showScreen('settings-hub');
    });

    // Input listeners to update labels live
    const inputsToUpdate = [
      'inputMarginTop', 'inputMarginBottom', 'inputMarginHorizontal',
      'effSpeed', 'handMaxNum', 'handMinDetectConf', 'handMinTrackConf', 'handOpacity', 'handSens', 'handSize', 'handRingOpacity',
      'camBright', 'camZoom', 'camPanX', 'camPanY', 'camRot',
      'effScoreNeg', 'effScoreNegMin', 'effScoreNegMax',
      'effRateMath', 'mathQCount1', 'mathQCount2', 'mathQCount3',
      'mathScore', 'mathTime', 'mathDigits', 'mathOperands',
      'mathOpAdd', 'mathOpSub', 'mathOpMul', 'mathOpDiv', 'mathOpPow', 'mathOpSqrt',
      'effRateCopy', 'copyScore', 'copyTime',
      'effRateFlow', 'flowScore', 'flowQcount',
      'effRateJourney', 'journeyScore',
      'gfxCanvasScale', 'gfxCamRes', 'gfxDetectFps', 'gfxShowSkeleton', 'gfxAnimations'
    ];
    inputsToUpdate.forEach(key => {
      if (this.dom[key]) {
        this.dom[key].addEventListener('input', () => {
          this._updateSettingsLabels();
          this._applySettingsLive();
        });
      }
    });

    // Toggle Mini67 Settings Panel visibility
    if (this.dom.effToggleMini && this.dom.mini67SettingsPanel) {
      this.dom.effToggleMini.addEventListener('change', () => {
        if (this.dom.effToggleMini.checked) {
          this.dom.mini67SettingsPanel.style.display = 'flex';
        } else {
          this.dom.mini67SettingsPanel.style.display = 'none';
        }
      });
    }

    // Toggle Math Settings Panel visibility
    if (this.dom.effToggleMath && this.dom.mathSettingsPanel) {
      this.dom.effToggleMath.addEventListener('change', () => {
        if (this.dom.effToggleMath.checked) {
          this.dom.mathSettingsPanel.style.display = 'flex';
        } else {
          this.dom.mathSettingsPanel.style.display = 'none';
        }
      });
    }

    if (this.dom.effToggleCopy && this.dom.copySettingsPanel) {
      this.dom.effToggleCopy.addEventListener('change', () => {
        if (this.dom.effToggleCopy.checked) {
          this.dom.copySettingsPanel.style.display = 'flex';
        } else {
          this.dom.copySettingsPanel.style.display = 'none';
        }
      });
    }

    if (this.dom.effToggleFlow && this.dom.flowSettingsPanel) {
      this.dom.effToggleFlow.addEventListener('change', () => {
        this.dom.flowSettingsPanel.style.display = this.dom.effToggleFlow.checked ? 'flex' : 'none';
      });
    }

    if (this.dom.effToggleJourney && this.dom.journeySettingsPanel) {
      this.dom.effToggleJourney.addEventListener('change', () => {
        this.dom.journeySettingsPanel.style.display = this.dom.effToggleJourney.checked ? 'flex' : 'none';
      });
    }

    if (this.dom.handToggleLines) {
      this.dom.handToggleLines.addEventListener('change', () => {
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    if (this.dom.handToggleCursors) {
      this.dom.handToggleCursors.addEventListener('change', () => {
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    if (this.dom.handToggleMiddleRing) {
      this.dom.handToggleMiddleRing.addEventListener('change', () => {
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    if (this.dom.handToggleEdgeRing) {
      this.dom.handToggleEdgeRing.addEventListener('change', () => {
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    // Enforce min < max for negative score
    if (this.dom.effScoreNegMin && this.dom.effScoreNegMax) {
      const enforceRange = () => {
        let minVal = parseInt(this.dom.effScoreNegMin.value) || 1;
        let maxVal = parseInt(this.dom.effScoreNegMax.value) || 5;
        if (minVal >= maxVal) {
          this.dom.effScoreNegMin.value = Math.max(1, maxVal - 1);
        }
        this._updateSettingsLabels();
        this._applySettingsLive();
      };
      const enforceRangeMax = () => {
        let minVal = parseInt(this.dom.effScoreNegMin.value) || 1;
        let maxVal = parseInt(this.dom.effScoreNegMax.value) || 5;
        if (maxVal <= minVal) {
          this.dom.effScoreNegMax.value = minVal + 1;
        }
        this._updateSettingsLabels();
        this._applySettingsLive();
      };
      this.dom.effScoreNegMin.addEventListener('change', enforceRange);
      this.dom.effScoreNegMax.addEventListener('change', enforceRangeMax);
    }

    // Camera reset
    if (this.dom.btnCamReset) {
      this.dom.btnCamReset.addEventListener('click', () => {
        this.sound.playTick();
        this.dom.camBright.value = 100;
        this.dom.camZoom.value = 1;
        this.dom.camPanX.value = 0;
        this.dom.camPanY.value = 0;
        this.dom.camRot.value = 0;
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    // Effect reset
    if (this.dom.btnEffReset) {
      this.dom.btnEffReset.addEventListener('click', () => {
        this.sound.playTick();
        this.dom.effRateIce.value = 40;
        this.dom.effToggleIce.checked = true;
        this.dom.effRateClock.value = 40;
        this.dom.effToggleClock.checked = true;
        this.dom.effRateMini.value = 20;
        this.dom.effToggleMini.checked = true;
        this.dom.effRateMath.value = 20;
        this.dom.effToggleMath.checked = true;
        if (this.dom.mathSettingsPanel) this.dom.mathSettingsPanel.style.display = 'flex';
        
        if (this.dom.mathQCount1) {
          this.dom.mathQCount1.value = 3;
          this.dom.mathQCount2.value = 5;
          this.dom.mathQCount3.value = 10;
          this.dom.mathScore.value = 5;
          this.dom.mathTime.value = 10;
          this.dom.mathDigits.value = 3;
          this.dom.mathOperands.value = 2;
          this.dom.mathOpAdd.checked = true;
          this.dom.mathOpSub.checked = true;
          this.dom.mathOpMul.checked = false;
          this.dom.mathOpDiv.checked = false;
          this.dom.mathOpPow.checked = false;
          this.dom.mathOpSqrt.checked = false;
        }

        this.dom.effRateCopy.value = 20;
        this.dom.effToggleCopy.checked = false;
        if (this.dom.copySettingsPanel) this.dom.copySettingsPanel.style.display = 'flex';
        if (this.dom.copyScore) {
          this.dom.copyScore.value = 5;
          this.dom.copyTime.value = 10;
        }

        if (this.dom.effRateFlow) this.dom.effRateFlow.value = 20;
        if (this.dom.effToggleFlow) this.dom.effToggleFlow.checked = true;
        if (this.dom.flowSettingsPanel) this.dom.flowSettingsPanel.style.display = 'flex';
        if (this.dom.flowScore) this.dom.flowScore.value = 5;
        if (this.dom.flowQcount) this.dom.flowQcount.value = 4;

        this.dom.effScorePos.value = 3;
        this.dom.effScoreNeg.value = 2;
        this.dom.effScoreNegMin.value = 1;
        this.dom.effScoreNegMax.value = 5;
        this.dom.effSpeed.value = 1;
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }
    if (this.dom.btnCamReset) {
      this.dom.btnCamReset.addEventListener('click', () => {
        this.sound.playTick();
        this.dom.camBright.value = 100;
        this.dom.camZoom.value = 1;
        this.dom.camPanX.value = 0;
        this.dom.camPanY.value = 0;
        this.dom.camRot.value = 0;
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    // Margin reset
    if (this.dom.btnMarginReset) {
      this.dom.btnMarginReset.addEventListener('click', () => {
        this.sound.playTick();
        this.dom.inputMarginTop.value = 75;
        this.dom.inputMarginBottom.value = 60;
        this.dom.inputMarginHorizontal.value = 90;
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    // Hand reset to defaults
    if (this.dom.btnHandReset) {
      this.dom.btnHandReset.addEventListener('click', () => {
        this.sound.playTick();
        if (this.dom.handMaxNum) this.dom.handMaxNum.value = '2';
        if (this.dom.handMinDetectConf) this.dom.handMinDetectConf.value = '40';
        if (this.dom.handMinTrackConf) this.dom.handMinTrackConf.value = '70';
        if (this.dom.handToggleLines) this.dom.handToggleLines.checked = true;
        if (this.dom.handOpacity) this.dom.handOpacity.value = 35;
        if (this.dom.handToggleCursors) this.dom.handToggleCursors.checked = true;
        if (this.dom.handSize) this.dom.handSize.value = 90;
        if (this.dom.handSens) this.dom.handSens.value = 100;
        if (this.dom.handToggleMiddleRing) this.dom.handToggleMiddleRing.checked = true;
        if (this.dom.handToggleEdgeRing) this.dom.handToggleEdgeRing.checked = true;
        if (this.dom.handRingOpacity) this.dom.handRingOpacity.value = 100;
        this._updateSettingsLabels();
        this._applySettingsLive();
      });
    }

    if (this.dom.cameraSelect) {
      this.dom.cameraSelect.addEventListener('change', () => {
        this._startCameraPreview(true);
      });
    }

    const startTest = (type) => {
      this.sound.init(); this.sound.playTick();
      this._startTestGame(type);
    };

    this.dom.testEffFreeze.addEventListener('click', () => startTest('ice'));
    this.dom.testEffTime.addEventListener('click', () => startTest('clock'));
    this.dom.testEffGold.addEventListener('click', () => startTest('gold'));
    this.dom.testEffRainbow.addEventListener('click', () => startTest('rainbow'));
    this.dom.testEffWarning.addEventListener('click', () => startTest('warning'));
    this.dom.testEffMini.addEventListener('click', () => startTest('mini'));
    this.dom.testEffMath?.addEventListener('click', () => startTest('math'));
    this.dom.testEffCopy?.addEventListener('click', () => startTest('copy'));
    this.dom.testEffFlow?.addEventListener('click', () => startTest('flow'));
    this.dom.testEffJourney?.addEventListener('click', () => startTest('journey'));


    this.dom.btnExitTestGame.addEventListener('click', () => {
      this.sound.playTick();
      this.isTestMode = false;
      this.camera.stop();
      this.handTracker.resetCalibration();
      this._cleanupEffects();
      this.dom.btnExitTestGame.classList.add('hidden');
      this.showScreen('test');
    });

    // Calibration
    this.dom.btnCancelCalib.addEventListener('click', () => {
      this._cancelCalibration();
    });

    // Result
    this.dom.btnRestart.addEventListener('click', () => {
      this.sound.playTick();
      this._startCalibration();
    });

    this.dom.btnExit.addEventListener('click', () => {
      this.sound.playTick();
      this.camera.stop();
      this.handTracker.resetCalibration();
      this.showScreen('menu');
    });

    // History
    this.dom.btnBackMenu.addEventListener('click', () => {
      this.sound.playTick();
      this.showScreen('menu');
    });

    // History Tabs
    this.dom.historyTimeTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        this.sound.playTick();
        this.dom.historyTimeTabs.forEach(b => {
          b.classList.remove('bg-white/20', 'hover:bg-white/30', 'text-white');
          b.classList.add('hover:bg-white/10', 'text-white/50');
        });
        btn.classList.remove('hover:bg-white/10', 'text-white/50');
        btn.classList.add('bg-white/20', 'hover:bg-white/30', 'text-white');
        
        this.historyCurrentTimeLimit = parseInt(btn.dataset.time);
        this.history.renderHistory(this.dom.historyList, this.historyCurrentTimeLimit, this.historySortOrder);
      });
    });

    // History Sort Toggle
    this.dom.btnSortHistory.addEventListener('click', () => {
      this.sound.playTick();
      if (this.historySortOrder === 'desc') {
        this.historySortOrder = 'asc';
        this.dom.btnSortHistory.innerHTML = '⬆️ น้อยไปมาก';
      } else {
        this.historySortOrder = 'desc';
        this.dom.btnSortHistory.innerHTML = '⬇️ มากไปน้อย';
      }
      this.history.renderHistory(this.dom.historyList, this.historyCurrentTimeLimit, this.historySortOrder);
    });

    this.dom.btnExportCSV.addEventListener('click', () => {
      this.history.exportCSV(this.history.getAll());
    });

    this.dom.btnExportExcel.addEventListener('click', () => {
      this.history.exportExcel(this.history.getAll());
    });

    this.dom.btnSelectAllHistory.addEventListener('click', () => {
      this.sound.playTick();
      const all = this.history.getAll();
      if (all.length === 0) return;
      if (this.history.selectedIds.size >= all.length) {
        this.history.deselectAll();
      } else {
        this.history.selectAll(all);
      }
      this.history.renderHistory(this.dom.historyList);
    });

    this.dom.btnDeleteHistory.addEventListener('click', () => {
      this.sound.playTick();
      if (this.history.selectedIds.size === 0) {
        alert('กรุณาเลือกรายการที่ต้องการลบก่อนครับ');
        return;
      }
      if (confirm(`คุณต้องการลบประวัติการเล่น ${this.history.selectedIds.size} รายการที่เลือก ใช่หรือไม่?`)) {
        if (this.history.deleteSelected()) {
          this.history.renderHistory(this.dom.historyList);
        }
      }
    });

    // Handle back button for screens
    window.addEventListener('popstate', (e) => {
      if (e.state && e.state.screen) {
        this.showScreen(e.state.screen, false);
      } else {
        this.showScreen('menu', false);
      }
    });
  }

  // --- Screens ---
  showScreen(name, pushHistory = true) {
    if (this.currentScreen === name) return;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    // Cleanup when leaving specific screens via browser back button
    if (this.currentScreen === 'settings-camera' && name !== 'settings-camera') {
      this._stopCameraPreview();
    }
    if ((this.currentScreen === 'game' || this.currentScreen === 'calibration') && name !== 'game' && name !== 'calibration' && name !== 'result') {
      this.camera.stop();
      this.handTracker.resetCalibration();
      this.isTestMode = false;
      if (this.dom.btnExitTestGame) this.dom.btnExitTestGame.classList.add('hidden');
    }
    
    if (pushHistory && window.history && window.history.pushState) {
      window.history.pushState({ screen: name }, '', '#' + name);
    }

    ['menu', 'calibration', 'game', 'result', 'history', 'settings', 'settings-hub', 'settings-effect', 'settings-hand', 'settings-camera', 'settings-graphics', 'test', 'browser-guide'].forEach(s => {
      document.getElementById(`screen-${s}`)?.classList.remove('active');
    });
    document.getElementById(`screen-${name}`)?.classList.add('active');
    this.currentScreen = name;
    this.dom.cursors.forEach(c => {
      c.classList.remove('active');
      c.style.display = 'none';
    });

    // Cleanup effects on screen change
    this._cleanupEffects();
  }

  _cleanupEffects() {
    this.timerWarningActive = false;
    this.lastClockTickSec = -1;
    this.lastComboLevel = 0;
    document.body.classList.remove('shake', 'screen-shake-loop');
    this.dom.timerWarningOverlay?.classList.remove('active');
    this.dom.comboGoldOverlay?.classList.remove('active');
    this.dom.comboRainbowOverlay?.classList.remove('active');
    this.dom.statusBorderOverlay?.classList.remove('active', 'green', 'ice');
    this.dom.comboBadge?.classList.remove('active', 'gold', 'rainbow');
    this.dom.frozenBadge?.classList.remove('show');
    this.dom.miniGameIntroOverlay?.classList.remove('active');
    this.dom.miniGamePlayHud?.classList.remove('active');
    this.dom.miniGameWarningOverlay?.classList.remove('active');
    this.miniGameActive = false;
    this.dom.mathIntroOverlay?.classList.remove('active');
    this.dom.mathPlayHud?.classList.remove('active');
    this.mathGameActive = false;
    
    this.dom.copyIntroOverlay?.classList.remove('active');
    this.dom.copyPlayHud?.classList.remove('active');
    if (this.dom.copySkipContainer) this.dom.copySkipContainer.innerHTML = '';
    this.copyGameActive = false;
    
    // Flowchart minigame cleanup
    this._hideAllFlowOverlays();
    if (this.dom.flowPlayHud) this.dom.flowPlayHud.classList.remove('active');
    if (this.dom.flowSubmitContainer) { this.dom.flowSubmitContainer.innerHTML = ''; this.dom.flowSubmitContainer.style.display = 'none'; }
    this.dom.osuPlayfield.innerHTML = '';
    this.flowGameActive = false;
    this.flowGamePhase = 'none';
    this.flowBlocks = [];
    this.flowSlots = [];
    this.flowGrabbedBlock = null;

    // Journey minigame cleanup
    this.dom.journeyIntroOverlay?.classList.remove('active');
    this.dom.journeyPlayHud?.classList.remove('active');
    this.journeyGameActive = false;
    document.querySelectorAll('.journey-block').forEach(el => el.remove());
    if (this.dom.journeySlotsContainer) this.dom.journeySlotsContainer.innerHTML = '';
    if (this.dom.journeyGrid) this.dom.journeyGrid.innerHTML = '';
    
    if (this.statusBorderTimeout) {
      clearTimeout(this.statusBorderTimeout);
      this.statusBorderTimeout = null;
    }
  }

  _showLoading(text) {
    this.dom.loadingOverlay.style.display = 'flex';
    this.dom.loadingText.textContent = text;
  }
  _hideLoading() { this.dom.loadingOverlay.style.display = 'none'; }

  // --- Calibration ---
  async _startCalibration() {
    this.showScreen('calibration');
    this._showLoading('กำลังเปิดกล้อง...');

    const camOk = await this.camera.start(this.dom.cameraVideo);
    if (!camOk) {
      this._hideLoading(); alert('ไม่สามารถเปิดกล้องได้');
      this.showScreen('menu'); return;
    }

    this._showLoading('กำลังโหลด AI...');
    const aiOk = await this.handTracker.init();
    if (!aiOk) {
      this._hideLoading(); alert('โหลด AI ล้มเหลว');
      this.camera.stop(); this.showScreen('menu'); return;
    }

    this._hideLoading();
    this.handTracker.resetCalibration();
    this.calibStartTime = performance.now();
    this.dom.calibCountdown.textContent = '5';
    this.dom.calibCountdown.style.animation = 'none';
    void this.dom.calibCountdown.offsetWidth; // reflow
    this.dom.calibCountdown.style.animation = 'countPop 1s ease-in-out infinite';

    this._calibrationLoop();
  }

  _cancelCalibration() {
    this.camera.stop();
    this.handTracker.resetCalibration();
    this.showScreen('menu');
  }

  _calibrationLoop() {
    const canvas = this.dom.calibCanvas;
    const ctx = canvas.getContext('2d');
    const video = this.camera.getVideo();
    let lastSec = 5;

    const loop = () => {
      if (this.currentScreen !== 'calibration') return;

      const dpr = window.devicePixelRatio > 1 ? 1.5 : 1;
      const targetW = Math.floor(canvas.clientWidth * dpr);
      const targetH = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      this.camera.drawToCanvas(ctx, canvas);

      let cursors = [];
      const result = this.handTracker.detect(video);
      if (result) {
        this.handTracker.drawSkeletons(ctx, result, canvas.width, canvas.height, this.camera.isFrontCamera());
        this.handTracker.updateCursors(result, window.innerWidth, window.innerHeight, this.camera.isFrontCamera());
        cursors = this.handTracker.getActiveCursors();
      }

      // Render Cursors using translate3d for GPU acceleration (no reflows)
      const showCursors = this.handTracker.settings?.toggleCursors ?? true;
      const cursorSize = this.handTracker.settings?.cursorSize ?? 90;
      const toggleMiddle = this.handTracker.settings?.toggleMiddleRing ?? true;
      const toggleEdge = this.handTracker.settings?.toggleEdgeRing ?? true;
      const ringOpacity = (this.handTracker.settings?.ringOpacity ?? 100) / 100;
      const trackerCursors = this.handTracker.cursors;

      this.dom.cursors.forEach((c, i) => {
        const trackerCursor = trackerCursors[i];
        let cursorData = trackerCursor && trackerCursor.active ? trackerCursor : null;
        if (!cursorData && !this.camera.isRunning() && i === 0 && this.mockMouseCursor && this.mockMouseCursor.active) {
          cursorData = this.mockMouseCursor;
        }
        const isActive = !!(showCursors && cursorData);

        if (isActive) {
          c.classList.add('active');
          c.style.display = 'block'; // force visible
          c.style.width = `${cursorSize}px`;
          c.style.height = `${cursorSize}px`;
          c.style.transform = `translate3d(${cursorData.x}px, ${cursorData.y}px, 0) translate(-50%, -50%)`;

          c.style.background = toggleMiddle
            ? (i === 0 ? 'radial-gradient(circle, rgba(168,85,247,0.8) 0%, rgba(168,85,247,0) 70%)' : 'radial-gradient(circle, rgba(6,182,212,0.8) 0%, rgba(6,182,212,0) 70%)')
            : 'none';
          c.style.border = toggleEdge
            ? (i === 0 ? '2px solid rgba(200,150,255,0.8)' : '2px solid rgba(100,220,240,0.8)')
            : 'none';
          c.style.opacity = ringOpacity;
        } else {
          c.classList.remove('active');
          c.style.display = 'none'; // force hide
        }
      });

      const elapsed = performance.now() - this.calibStartTime;
      const remain = Math.max(0, Math.ceil((this.calibDuration - elapsed) / 1000));

      if (remain !== lastSec) {
        lastSec = remain;
        this.dom.calibCountdown.textContent = remain;
        if (remain > 0) this.sound.playCountdownBeep();
        else this.sound.playCountdownFinal();
      }

      if (elapsed >= this.calibDuration) {
        this.handTracker.calibrate();
        this.sound.playCalibrated();
        setTimeout(() => this._startGame(), 300);
        return;
      }

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  // --- Game ---
  async _startTestGame(effectType) {
    this.isTestMode = true;
    this.testEffectType = effectType;
    
    this.showScreen('calibration');
    this._showLoading('กำลังเตรียมทดสอบ...');
    
    const camOk = await this.camera.start(this.dom.cameraVideo);
    if (!camOk) {
      this._hideLoading(); alert('ไม่สามารถเปิดกล้องได้');
      this.showScreen('test'); return;
    }

    const aiOk = await this.handTracker.init();
    if (!aiOk) {
      this._hideLoading(); alert('โหลด AI ล้มเหลว');
      this.camera.stop(); this.showScreen('test'); return;
    }

    this._hideLoading();
    this.handTracker.resetCalibration();
    this.handTracker.calibrate(); // quick calibration for test mode
    
    this._startGame();
  }

  _startGame() {
    this.showScreen('game');
    this.dom.osuPlayfield.innerHTML = '';
    document.body.classList.remove('shake');
    this.lastRenderedTime = -1;
    this.lastRenderedScore = -1;
    this.timerWarningActive = false;
    this.lastClockTickSec = -1;
    this.lastComboLevel = 0;
    this.miniGameActive = false;
    this.miniGamePhase = '';
    this.mathGameActive = false;
    this.copyGameActive = false;
    this.flowGameActive = false;
    this.journeyGameActive = false;

    if (this.isTestMode) {
      this.dom.btnExitTestGame.classList.remove('hidden');
      this.dom.gameTimer.parentElement.style.opacity = '0';
      this.dom.gameScore.parentElement.style.opacity = '0';
      this.game.startTestMode(this.testEffectType);
    } else {
      this.dom.btnExitTestGame.classList.add('hidden');
      this.dom.gameTimer.parentElement.style.opacity = '1';
      this.dom.gameScore.parentElement.style.opacity = '1';
      this.game.start(this.playerName, this.selectedTime);
    }

    this._gameLoop();
  }

  _gameLoop() {
    const video = this.camera.getVideo();
    const camCanvas = this.dom.gameCameraCanvas;
    const camCtx = camCanvas.getContext('2d');
    const handCanvas = this.dom.handOverlayCanvas;
    const handCtx = handCanvas.getContext('2d');
    let lastShakeTime = 0;
    let lastFrameTime = performance.now();
    let cachedResult = null;
    let cachedCursors = [];

    // Cache viewport to avoid layout thrashing (Edge performance)
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const loop = (now) => {
      if (this.currentScreen !== 'game') {
        window.removeEventListener('resize', onResize);
        return;
      }

      // Delta time
      const dt = now - lastFrameTime;
      lastFrameTime = now;

      // Draw camera (only resize if dimensions actually changed)
      const dprBase = window.devicePixelRatio > 1 ? 1.5 : 1;
      let dprScale = this.game?.dprScale ?? 0.75;
      if (dprScale <= 0) dprScale = 0.1; // Prevent 0x0 canvas (black screen)
      const dpr = dprBase * dprScale;
      
      const targetW = Math.floor(vw * dpr);
      const targetH = Math.floor(vh * dpr);
      if (camCanvas.width !== targetW || camCanvas.height !== targetH) {
        camCanvas.width = targetW;
        camCanvas.height = targetH;
      }
      if (handCanvas.width !== targetW || handCanvas.height !== targetH) {
        handCanvas.width = targetW;
        handCanvas.height = targetH;
      }

      this.camera.drawToCanvas(camCtx, camCanvas);
      handCtx.clearRect(0, 0, handCanvas.width, handCanvas.height);

      // AI Detection (throttled internally by hand-tracker.js detectionInterval)
      const result = this.handTracker.detect(video);
      if (result) {
        cachedResult = result;
        this.handTracker.drawSkeletons(handCtx, result, handCanvas.width, handCanvas.height, this.camera.isFrontCamera());
        this.handTracker.updateCursors(result, vw, vh, this.camera.isFrontCamera());
        cachedCursors = this.handTracker.getActiveCursors();
      } else if (cachedResult) {
        // Reuse last skeleton draw & cursors for smooth rendering between detections
        this.handTracker.drawSkeletons(handCtx, cachedResult, handCanvas.width, handCanvas.height, this.camera.isFrontCamera());
      }
      let cursors = cachedCursors;
      if (cursors.length === 0 && this.mockMouseCursor && this.mockMouseCursor.active) {
        cursors = [this.mockMouseCursor];
      }

      // Render Cursors using translate3d for GPU acceleration (no reflows)
      const showCursors = this.handTracker.settings?.toggleCursors ?? true;
      const cursorSize = this.handTracker.settings?.cursorSize ?? 90;
      const toggleMiddle = this.handTracker.settings?.toggleMiddleRing ?? true;
      const toggleEdge = this.handTracker.settings?.toggleEdgeRing ?? true;
      const ringOpacity = (this.handTracker.settings?.ringOpacity ?? 100) / 100;
      const trackerCursors = this.handTracker.cursors;

      this.dom.cursors.forEach((c, i) => {
        const trackerCursor = trackerCursors[i];
        let cursorData = trackerCursor && trackerCursor.active ? trackerCursor : null;
        if (!cursorData && !this.camera.isRunning() && i === 0 && this.mockMouseCursor && this.mockMouseCursor.active) {
          cursorData = this.mockMouseCursor;
        }
        const isActive = !!(showCursors && cursorData);
        const last = this.lastCursorStates[i] || (this.lastCursorStates[i] = { active: false, width: 0, height: 0 });

        if (isActive) {
          if (!last.active) {
            c.classList.add('active');
            c.style.display = 'block';
            last.active = true;
          }
          if (last.width !== cursorSize) {
            c.style.width = `${cursorSize}px`;
            c.style.height = `${cursorSize}px`;
            last.width = cursorSize;
            last.height = cursorSize;
          }
          c.style.transform = `translate3d(${cursorData.x}px, ${cursorData.y}px, 0) translate(-50%, -50%)`;

          c.style.background = toggleMiddle
            ? (i === 0 ? 'radial-gradient(circle, rgba(168,85,247,0.8) 0%, rgba(168,85,247,0) 70%)' : 'radial-gradient(circle, rgba(6,182,212,0.8) 0%, rgba(6,182,212,0) 70%)')
            : 'none';
          c.style.border = toggleEdge
            ? (i === 0 ? '2px solid rgba(200,150,255,0.8)' : '2px solid rgba(100,220,240,0.8)')
            : 'none';
          c.style.opacity = ringOpacity;
        } else {
          if (last.active) {
            c.classList.remove('active');
            c.style.display = 'none';
            last.active = false;
          }
        }
      });

      // ============== MINIGAME MODE ==============
      if (this.miniGameActive) {
        this._updateMiniGame(result);
        this.animFrameId = requestAnimationFrame(loop);
        return;
      }
      if (this.mathGameActive) {
        this._updateMathGame(result, cursors);
        this.animFrameId = requestAnimationFrame(loop);
        return;
      }
      if (this.copyGameActive) {
        this._updateCopyGame(result, cursors);
        this.animFrameId = requestAnimationFrame(loop);
        return;
      }
      if (this.flowGameActive) {
        this._updateFlowGame(cursors);
        this.animFrameId = requestAnimationFrame(loop);
        return;
      }
      if (this.journeyGameActive) {
        this._updateJourneyGame(cursors);
        this.animFrameId = requestAnimationFrame(loop);
        return;
      }

      // ============== NORMAL GAME MODE ==============

      // Update freeze state
      this.game.updateFreezeState(performance.now());
      this.game.updateCircles(dt);

      // Update frozen badge
      if (this.game.isFrozen) {
        this.dom.frozenBadge?.classList.add('show');
      } else {
        this.dom.frozenBadge?.classList.remove('show');
      }

      // Update Game State (Cache text updates to avoid reflows)
      let remainMs = 0;
      let remainSec = 0;

      if (!this.isTestMode) {
        remainMs = this.game.getTimeRemaining();
        remainSec = Math.ceil(remainMs / 1000);
        if (this.lastRenderedTime !== remainSec) {
          this.lastRenderedTime = remainSec;
          this.dom.gameTimer.textContent = OsuGame.formatTime(remainMs);
          
          // Timer danger styling
          if (remainMs <= 5000) this.dom.gameTimer.className = 'game-timer critical';
          else if (remainMs <= 10000) this.dom.gameTimer.className = 'game-timer warning';
          else this.dom.gameTimer.className = 'game-timer';
        }

        if (this.lastRenderedScore !== this.game.score) {
          this.lastRenderedScore = this.game.score;
          this.dom.gameScore.textContent = this.game.score;
        }

        // ====== TIMER WARNING (≤10s) ======
        if (remainSec <= 10 && remainMs > 0) {
          if (!this.timerWarningActive) {
            this.timerWarningActive = true;
            this.dom.timerWarningOverlay.classList.add('active');
          }
          // Clock tick every second
          if (this.lastClockTickSec !== remainSec) {
            this.lastClockTickSec = remainSec;
            this.sound.playClockTick();
          }
        } else if (this.timerWarningActive) {
          this.timerWarningActive = false;
          this.dom.timerWarningOverlay.classList.remove('active');
        }
      }

      // ====== COMBO EFFECTS ======
      if (!this.isTestMode) {
        this._updateComboEffects();
      }

      if (!this.isTestMode && this.game.isTimeUp()) {
        this._showResult();
        return;
      }

      // Check Hits
      let hitOccurred = false;
      cursors.forEach((cursor, idx) => {
        const hit = this.game.hitTest(cursor.x, cursor.y);
        if (hit) {
          hitOccurred = true;

          if (this.isTestMode) {
            this._handleTestHit(this.testEffectType, cursor);
            // Spawn the test circle again quickly
            setTimeout(() => {
              if (this.currentScreen === 'game' && this.isTestMode && !this.miniGameActive && !this.mathGameActive && !this.copyGameActive && !this.flowGameActive && !this.journeyGameActive) {
                this.game.spawnTestCircle(this.testEffectType);
                if (this.game.specialCircle) this._createCircleDOM(this.game.specialCircle);
                else this._createCircleDOM(this.game.positiveCircle);
              }
            }, 500);
          } else {
            if (hit.type === 'special') {
              this._handleSpecialHit(hit, cursor);
            } else {
              this._spawnScorePopup(cursor.x, cursor.y, hit);
              if (hit.score > 0) this.sound.playTapPositive(hit.score);
              else this.sound.playTapNegative();
            }
          }
          
          // Flash cursor
          cursor.touching = true;
          this.dom.cursors[idx].classList.add('touching');
          setTimeout(() => this.dom.cursors[idx].classList.remove('touching'), 100);
        }
      });

      // Update / Render Circles
      if (this.game.checkExpired() && !hitOccurred) {
        this.sound.playMiss();
        // Shake screen on miss
        if (this.game.settings?.graphics?.animations !== false) {
          this.dom.osuPlayfield.classList.remove('shake');
          void this.dom.osuPlayfield.offsetWidth;
          this.dom.osuPlayfield.classList.add('shake');
        }
      }

      // Check if all circles are inactive - spawn new round
      const hasActiveCircles = 
        this.game.positiveCircle?.active || 
        this.game.negativeCircle?.active || 
        this.game.specialCircle?.active;

      if (!hasActiveCircles && !this.miniGameActive && !this.mathGameActive && !this.copyGameActive && !this.flowGameActive && !this.journeyGameActive) {
        // Clear DOM and spawn new
        if (this.dom.osuPlayfield.children.length > 0) {
          this.dom.osuPlayfield.innerHTML = '';
        }
        if (this.isTestMode) {
          this.game.spawnTestCircle(this.testEffectType);
          if (this.game.specialCircle) {
            this._createCircleDOM(this.game.specialCircle);
          } else {
            this._createCircleDOM(this.game.positiveCircle);
          }
        } else {
          this.game.spawnRound(cursors);
          // Create DOM for whatever was spawned
          if (this.game.specialCircle) {
            this._createCircleDOM(this.game.specialCircle);
          }
          if (this.game.positiveCircle) {
            this._createCircleDOM(this.game.positiveCircle);
          }
          if (this.game.negativeCircle) {
            this._createCircleDOM(this.game.negativeCircle);
          }
        }
      } else {
        this._updateCircleDOM(this.game.positiveCircle);
        this._updateCircleDOM(this.game.negativeCircle);
        this._updateCircleDOM(this.game.specialCircle);

        // Screen shake if near expiry (for positive circle)
        if (this.game.isNearExpiry(this.game.positiveCircle)) {
          const now = performance.now();
          if (now - lastShakeTime > 400) {
            this.sound.playWarningTick();
            if (this.game.settings?.graphics?.animations !== false) {
              this.dom.osuPlayfield.classList.remove('shake');
              void this.dom.osuPlayfield.offsetWidth;
              this.dom.osuPlayfield.classList.add('shake');
            }
            lastShakeTime = now;
          }
        }
      }

      this.animFrameId = requestAnimationFrame(loop);
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  // ====== COMBO EFFECTS ======
  _updateComboEffects() {
    const combo = this.game.combo;

    // Detect combo drop (fail)
    if (combo === 0 && this.lastComboCount >= 5) {
      if (this.lastComboCount >= 10) this.sound.playComboFail10();
      else this.sound.playComboFail5();
      this.lastComboCount = 0;
      
      this.dom.comboGoldOverlay.classList.remove('active');
      this.dom.comboRainbowOverlay.classList.remove('active');
      this.dom.comboBadge.classList.remove('active', 'gold', 'rainbow');
      if (this.comboDisplayTimeout) clearTimeout(this.comboDisplayTimeout);
      return;
    }

    if (combo < 5) {
      this.lastComboCount = combo;
      return;
    }

    if (combo !== this.lastComboCount) {
      this.lastComboCount = combo;

      if (combo === 5 || combo === 10) {
        if (combo === 5) this.sound.playComboGold();
        else if (combo === 10) this.sound.playComboRainbow();

        this.dom.comboGoldOverlay.classList.remove('active');
        this.dom.comboRainbowOverlay.classList.remove('active');
        this.dom.comboBadge.classList.remove('active', 'gold', 'rainbow');

        // force reflow
        void this.dom.comboBadge.offsetWidth;

        if (combo === 10) {
          this.dom.comboRainbowOverlay.classList.add('active');
          this.dom.comboBadge.classList.add('active', 'rainbow');
          this.dom.comboBadgeText.textContent = `🌈 ${combo} COMBO!`;
        } else {
          this.dom.comboGoldOverlay.classList.add('active');
          this.dom.comboBadge.classList.add('active', 'gold');
          this.dom.comboBadgeText.textContent = `🔥 ${combo} COMBO!`;
        }

        if (this.comboDisplayTimeout) clearTimeout(this.comboDisplayTimeout);
        this.comboDisplayTimeout = setTimeout(() => {
          this.dom.comboGoldOverlay.classList.remove('active');
          this.dom.comboRainbowOverlay.classList.remove('active');
          this.dom.comboBadge.classList.remove('active', 'gold', 'rainbow');
        }, 1000);
      }
    }
  }

  // ====== SPECIAL CIRCLE HIT HANDLING ======
  _handleTestHit(effectType, cursor) {
    this._spawnScorePopup(cursor.x, cursor.y, { score: 3, label: 'TEST!', type: 'positive' });
    this.sound.playTapPositive(3);

    if (effectType === 'ice') {
      this.sound.playIceFreeze();
      this._showStatusBorder('ice', 5000);
    } else if (effectType === 'clock') {
      this.sound.playTimeBonus();
      this._showStatusBorder('green', 3000);
    } else if (effectType === 'gold') {
      this.sound.playComboGold();
      this.dom.comboGoldOverlay.classList.add('active');
      this.dom.comboBadge.classList.add('active', 'gold');
      this.dom.comboBadgeText.textContent = `🔥 5 COMBO!`;
      setTimeout(() => {
        this.dom.comboGoldOverlay.classList.remove('active');
        this.dom.comboBadge.classList.remove('active', 'gold');
      }, 3000);
    } else if (effectType === 'rainbow') {
      this.sound.playComboRainbow();
      this.dom.comboRainbowOverlay.classList.add('active');
      this.dom.comboBadge.classList.add('active', 'rainbow');
      this.dom.comboBadgeText.textContent = `🌈 10 COMBO!`;
      setTimeout(() => {
        this.dom.comboRainbowOverlay.classList.remove('active');
        this.dom.comboBadge.classList.remove('active', 'rainbow');
      }, 3000);
    } else if (effectType === 'warning') {
      this.sound.playWarningTick();
      this.dom.timerWarningOverlay.classList.add('active');
      if (this.game.settings?.graphics?.animations !== false) {
        document.body.classList.add('screen-shake-loop');
      }
      setTimeout(() => {
        this.dom.timerWarningOverlay.classList.remove('active');
        document.body.classList.remove('screen-shake-loop');
      }, 3000);
    } else if (effectType === 'mini') {
      this._startMiniGame67();
    } else if (effectType === 'math') {
      this._startMathGame();
    } else if (effectType === 'copy') {
      this._startCopyGame();
    } else if (effectType === 'flow') {
      this._startFlowGame();
    } else if (effectType === 'journey') {
      this._startJourneyGame();
    }
  }

  _handleSpecialHit(hit, cursor) {
    this._spawnScorePopup(cursor.x, cursor.y, hit);

    if (hit.specialType === 'clock') {
      // +5 seconds - green border for 2 seconds
      this.sound.playTimeBonus();
      this._showStatusBorder('green', 2000);
    } else if (hit.specialType === 'ice') {
      // Freeze - blue border for 5 seconds
      this.sound.playIceFreeze();
      this._showStatusBorder('ice', 5000);
    } else if (hit.specialType === 'mini') {
      // Start minigame 67
      this._startMiniGame67();
    } else if (hit.specialType === 'math') {
      // Start Math Minigame
      this._startMathGame();
    } else if (hit.specialType === 'copy') {
      // Start Copyright Minigame
      this._startCopyGame();
    } else if (hit.specialType === 'flow') {
      // Start Flowchart Minigame
      this._startFlowGame();
    } else if (hit.specialType === 'journey') {
      // Start Journey Minigame
      this._startJourneyGame();
    }
  }

  // ====== STATUS BORDER ======
  _showStatusBorder(type, durationMs) {
    // Clear any existing
    if (this.statusBorderTimeout) {
      clearTimeout(this.statusBorderTimeout);
    }
    this.dom.statusBorderOverlay.classList.remove('active', 'green', 'ice');
    
    // Activate new
    this.dom.statusBorderOverlay.classList.add('active', type);
    
    this.statusBorderTimeout = setTimeout(() => {
      this.dom.statusBorderOverlay.classList.remove('active', 'green', 'ice');
      this.statusBorderTimeout = null;
    }, durationMs);
  }

  // ====== MINIGAME 67 ======
  _startMiniGame67() {
    this.miniGameActive = true;
    this.miniGamePhase = 'intro';
    this.miniGameStartTime = performance.now();
    this.miniGameRaiseCount = 0;
    this.miniGameScore = 0;
    this.miniGameLastHighHand = null;
    this.miniGameLastSec = -1;
    this.miniGameIntroLastSec = -1;
    this.miniGameWarningActive = false;

    // Freeze main game timer during minigame
    this.game.activateFreeze(999999); // will be manually ended

    // Clear game circles
    this.dom.osuPlayfield.innerHTML = '';
    this.game._deactivateAll();

    // Show intro overlay
    const hitsPerScore = parseInt(this.dom.mini67Hits?.value || 1);
    if (this.dom.mini67RuleText) {
      this.dom.mini67RuleText.textContent = `${hitsPerScore} ครั้ง = 1 คะแนน`;
    }
    
    this.dom.miniGameIntroOverlay.classList.add('active');
    this.dom.miniGameIntroCountdown.textContent = '10';

    this.sound.playMiniGameStart();
  }

  _updateMiniGame(detectionResult) {
    const now = performance.now();

    if (this.miniGamePhase === 'intro') {
      // Intro countdown: 5 seconds to read rules
      const introElapsed = now - this.miniGameStartTime;
      const introRemainSec = Math.max(0, Math.ceil((5000 - introElapsed) / 1000));

      if (introRemainSec !== this.miniGameIntroLastSec) {
        this.miniGameIntroLastSec = introRemainSec;
        this.dom.miniGameIntroCountdown.textContent = introRemainSec;
        if (introRemainSec > 0) this.sound.playCountdownBeep();
      }

      if (introElapsed >= 5000) {
        // Switch to play phase
        this.miniGamePhase = 'play';
        this.miniGamePlayStart = now;
        this.dom.miniGameIntroOverlay.classList.remove('active');
        this.dom.miniGamePlayHud.classList.add('active');
        this.dom.miniGameCounter.textContent = '0';
        this.dom.miniGameScoreDisplay.textContent = '0';
        this.dom.miniGameScoreLabel.textContent = '+0 คะแนน';
        this.dom.miniGameTimer.textContent = '20';
        this.dom.miniGameTimer.className = 'game-timer';
        this.sound.playCountdownFinal();
      }
      return;
    }

    // Play phase: 20 seconds
    const playElapsed = now - this.miniGamePlayStart;
    const playRemainMs = Math.max(0, 20000 - playElapsed);
    const playRemainSec = Math.ceil(playRemainMs / 1000);

    // Update timer
    if (playRemainSec !== this.miniGameLastSec) {
      this.miniGameLastSec = playRemainSec;
      this.dom.miniGameTimer.textContent = OsuGame.formatTime(playRemainMs);

      if (playRemainMs <= 5000) this.dom.miniGameTimer.className = 'game-timer critical';
      else if (playRemainMs <= 10000) this.dom.miniGameTimer.className = 'game-timer warning';
      else this.dom.miniGameTimer.className = 'game-timer';
    }

    // Minigame timer warning (≤10s)
    if (playRemainSec <= 10 && playRemainMs > 0) {
      if (!this.miniGameWarningActive) {
        this.miniGameWarningActive = true;
        this.dom.miniGameWarningOverlay.classList.add('active');
      }
      if (this.miniGameLastSec === playRemainSec) {
        // Already played for this second
      } else {
        this.sound.playClockTick();
      }
    } else if (this.miniGameWarningActive) {
      this.miniGameWarningActive = false;
      this.dom.miniGameWarningOverlay.classList.remove('active');
    }

    // Detect hand alternation
    if (detectionResult?.landmarks && detectionResult.landmarks.length >= 2) {
      // Get wrist Y (landmark 0) for each hand
      const hand0Wrist = detectionResult.landmarks[0][0];
      const hand1Wrist = detectionResult.landmarks[1][0];

      // Lower Y = higher on screen = hand raised
      const hand0Y = hand0Wrist.y;
      const hand1Y = hand1Wrist.y;
      const diff = Math.abs(hand0Y - hand1Y);

      // Use settings for hits per score and height diff
      const minHeightDiff = parseFloat(this.dom.mini67Height?.value || 0.00);
      const hitsPerScore = parseInt(this.dom.mini67Hits?.value || 1);

      // Need at least minHeightDiff normalized difference to count as alternation
      if (diff > minHeightDiff) {
        const currentHighHand = hand0Y < hand1Y ? 0 : 1;

        // Update hand visuals
        if (currentHighHand === 0) {
          this.dom.mgHandLeft.className = 'hand-up';
          this.dom.mgHandRight.className = 'hand-down';
        } else {
          this.dom.mgHandLeft.className = 'hand-down';
          this.dom.mgHandRight.className = 'hand-up';
        }

        if (this.miniGameLastHighHand !== null && currentHighHand !== this.miniGameLastHighHand) {
          // Hand switched! Count it
          this.miniGameRaiseCount++;
          this.sound.playMiniGameCount();

          // Calculate score based on settings
          const newScore = Math.floor(this.miniGameRaiseCount / hitsPerScore);
          if (newScore !== this.miniGameScore) {
            this.miniGameScore = newScore;
            this.game.score += 1; // Add to main game score
            this.dom.miniGameScoreDisplay.textContent = this.miniGameScore;
          }

          this.dom.miniGameCounter.textContent = this.miniGameRaiseCount;
          this.dom.miniGameScoreLabel.textContent = `+${this.miniGameScore} คะแนน`;
        }
        this.miniGameLastHighHand = currentHighHand;
      }
    }

    // Check if minigame time is up
    if (playRemainMs <= 0) {
      this._endMiniGame67();
    }
  }

  _endMiniGame67() {
    this.miniGameActive = false;
    this.miniGamePhase = '';

    // Hide minigame UI
    this.dom.miniGamePlayHud.classList.remove('active');
    this.dom.miniGameIntroOverlay.classList.remove('active');
    this.dom.miniGameWarningOverlay.classList.remove('active');
    this.miniGameWarningActive = false;

    // Unfreeze main game timer
    this.game.deactivateFreeze();

    // Reset hand visuals
    this.dom.mgHandLeft.className = '';
    this.dom.mgHandRight.className = '';

    // Show score popup
    if (this.miniGameScore > 0) {
      this._spawnScorePopup(
        window.innerWidth / 2,
        window.innerHeight / 2,
        { score: this.miniGameScore, label: `67! ได้ +${this.miniGameScore} + ครั้ง`, type: 'positive' }
      );
    }

    // Resume normal game
    this.lastRenderedTime = -1;
    this.lastRenderedScore = -1;
  }

  // ====== MATH MINIGAME ======
  _startMathGame() {
    this.mathGameActive = true;
    this.mathGamePhase = 'intro';
    this.mathIntroStartTime = performance.now();
    this.mathScoreAccum = 0;
    this.mathCurrentQuestionIndex = 0;
    this.mathTotalQuestions = 0;
    this.mathCircles = [];
    this.mathTargetValue = 0;
    this.miniGameWrongCount = 0;
    this.mathCurrentFadeScore = 0;

    const s = this.game.settings?.effect;
    this.mathSettings = {
      q1: s?.mathQCount1 ?? 3,
      q2: s?.mathQCount2 ?? 5,
      q3: s?.mathQCount3 ?? 10,
      score: s?.mathScore ?? 5,
      timeMs: (s?.mathTime ?? 10) * 1000,
      digits: s?.mathDigits ?? 3,
      operands: s?.mathOperands ?? 2,
      ops: {
        add: s?.mathOpAdd ?? true,
        sub: s?.mathOpSub ?? true,
        mul: s?.mathOpMul ?? false,
        div: s?.mathOpDiv ?? false,
        pow: s?.mathOpPow ?? false,
        sqrt: s?.mathOpSqrt ?? false
      }
    };

    if (!this.mathSettings.ops.add && !this.mathSettings.ops.sub && !this.mathSettings.ops.mul && !this.mathSettings.ops.div && !this.mathSettings.ops.pow && !this.mathSettings.ops.sqrt) {
      this.mathSettings.ops.add = true;
    }

    this.dom.osuPlayfield.innerHTML = '';
    this.game.activateFreeze();

    this.dom.mathIntroDesc.innerHTML = `ตอบถูก 1 ข้อ = ${this.mathSettings.score} คะแนน<br>คะแนนจะลดลงตามเวลา<br>โดยอ่านโจทย์ด้านบนหน้าจอ<br>และเลือกวงคำตอบที่ถูกต้องเพียง 1 วงเท่านั้น`;
    this.dom.mathIntroCountdown.textContent = '5';
    this.dom.mathIntroOverlay.classList.add('active');
    this.dom.mathScoreDisplay.textContent = '0';
    this.sound.playIceFreeze();
  }

  _updateMathGame(result, cursors) {
    const now = performance.now();

    if (this.mathGamePhase === 'intro') {
      const elapsed = now - this.mathIntroStartTime;
      const remainMs = Math.max(0, 5000 - elapsed);
      const remainSec = Math.ceil(remainMs / 1000);
      
      if (this.dom.mathIntroCountdown.textContent !== remainSec.toString()) {
        this.dom.mathIntroCountdown.textContent = remainSec;
        if (remainSec > 0 && remainSec <= 3) this.sound.playClockTick();
      }

      if (remainMs <= 0) {
        this.mathGamePhase = 'select';
        this.dom.mathIntroOverlay.classList.remove('active');
        this._spawnMathSelection();
      }
      return;
    }

    if (this.mathGamePhase === 'select') {
      this._handleMathTap(cursors);
      return;
    }

    if (this.mathGamePhase === 'play') {
      const elapsed = now - this.mathQuestionStartTime;
      const remainMs = Math.max(0, this.mathSettings.timeMs - elapsed);

      const p = remainMs / this.mathSettings.timeMs;
      this.dom.mathTimerBar.style.width = `${p * 100}%`;
      this.dom.mathTimerText.textContent = (remainMs / 1000).toFixed(1);

      if (remainMs <= 3000) this.dom.mathTimerBar.style.backgroundColor = '#ef4444';
      else if (remainMs <= 6000) this.dom.mathTimerBar.style.backgroundColor = '#f97316';
      else this.dom.mathTimerBar.style.backgroundColor = '#facc15';

      let fadeScore = this.mathSettings.score;
      if (p < 0.33) fadeScore = Math.max(1, this.mathSettings.score - Math.floor(this.mathSettings.score * 0.66));
      else if (p < 0.66) fadeScore = Math.max(1, this.mathSettings.score - Math.floor(this.mathSettings.score * 0.33));
      
      this.mathCurrentFadeScore = fadeScore;

      if (remainMs <= 0) {
        this.dom.osuPlayfield.innerHTML = '';
        this.mathCircles = [];
        this.sound.playMiss();
        this._spawnScorePopup(window.innerWidth / 2, window.innerHeight / 2, { score: 0, label: 'หมดเวลา!', type: 'negative' });
        this._showMathReveal(this.mathTargetValue);
        this._triggerErrorEffect();
        this.mathGamePhase = 'cooldown';
        this.mathCooldownStartTime = performance.now();
        return;
      }

      this._handleMathTap(cursors);
      return;
    }

    if (this.mathGamePhase === 'cooldown') {
      const elapsed = now - this.mathCooldownStartTime;
      if (elapsed >= 3000) {
        this.mathGamePhase = 'play';
        const existingReveal = document.getElementById('math-reveal-overlay');
        if (existingReveal) existingReveal.remove();
        this._nextMathQuestion(false);
      }
      return;
    }
  }

  _showMathReveal(correctValue) {
    const reveal = document.createElement('div');
    reveal.id = 'math-reveal-overlay';
    reveal.className = 'absolute inset-0 flex items-center justify-center pointer-events-none z-50';
    reveal.innerHTML = `
      <div class="glass p-8 rounded-2xl flex flex-col items-center justify-center animate-fade-in" style="border: 4px solid #facc15; box-shadow: 0 0 30px rgba(250, 204, 21, 0.5);">
        <span class="text-white/80 text-xl font-bold mb-2">เฉลย</span>
        <span class="text-yellow-400 font-black" style="font-size: 6rem; line-height: 1; text-shadow: 0 0 20px rgba(250,204,21,0.5);">${correctValue}</span>
      </div>
    `;
    this.dom.osuPlayfield.appendChild(reveal);
  }
  
  _triggerErrorEffect() {
    this.miniGameWrongCount++;
    if (this.sound && this.sound.playWrongMiniGame) this.sound.playWrongMiniGame();
    if (this.sound && this.sound.playMinigameWrong) this.sound.playMinigameWrong(this.miniGameWrongCount);
    if (this.game.settings?.graphics?.animations === false) return;
    this.dom.osuPlayfield.classList.remove('shake-error', 'flash-red');
    void this.dom.osuPlayfield.offsetWidth;
    this.dom.osuPlayfield.classList.add('shake-error', 'flash-red');
    setTimeout(() => {
      this.dom.osuPlayfield.classList.remove('shake-error', 'flash-red');
    }, 500);
  }

  _spawnMathSelection() {
    this.dom.osuPlayfield.innerHTML = '';
    this.mathCircles = [];

    const counts = [this.mathSettings.q1, this.mathSettings.q2, this.mathSettings.q3];
    const positions = [
      {x: window.innerWidth * 0.3, y: window.innerHeight * 0.5},
      {x: window.innerWidth * 0.5, y: window.innerHeight * 0.5},
      {x: window.innerWidth * 0.7, y: window.innerHeight * 0.5}
    ];

    counts.forEach((c, i) => {
      const id = `math_sel_${i}`;
      this.mathCircles.push({ id, value: c, x: positions[i].x, y: positions[i].y, isSelect: true });
      this._spawnMathCircleDOM(id, positions[i].x, positions[i].y, c);
    });

    this.dom.mathEquationContainer.style.display = 'block';
    this.dom.mathEquationContainer.classList.remove('top-1/3');
    this.dom.mathEquationContainer.classList.add('top-24');
    
    this.dom.mathEquationText.textContent = 'เลือกจำนวนข้อที่ต้องการ';
    this.dom.mathPlayHud.classList.add('active');
    
    this.dom.mathTimerBar.parentElement.parentElement.style.display = 'none';
    this.dom.mathQuestionCount.textContent = 'เตรียมตัว...';
  }

  _spawnMathCircleDOM(id, x, y, text) {
    const wrap = document.createElement('div');
    wrap.className = 'osu-circle';
    wrap.id = id;
    wrap.style.left = x + 'px';
    wrap.style.top = y + 'px';

    const ring = document.createElement('div');
    ring.className = 'approach-ring math-ring';
    ring.style.width = '100px';
    ring.style.height = '100px';
    ring.style.animation = 'none';

    const body = document.createElement('div');
    body.className = 'circle-body math-body flex items-center justify-center font-bold text-3xl shadow-[0_0_20px_rgba(234,179,8,0.8)]';
    body.textContent = text;
    body.style.transform = 'scale(1)';

    wrap.appendChild(ring);
    wrap.appendChild(body);
    this.dom.osuPlayfield.appendChild(wrap);
  }

  _handleMathTap(cursors) {
    let hitOccurred = false;
    cursors.forEach((cursor, idx) => {
      if (hitOccurred) return;
      for (let i = 0; i < this.mathCircles.length; i++) {
        const c = this.mathCircles[i];
        const dx = cursor.x - c.x;
        const dy = cursor.y - c.y;
        if (dx*dx + dy*dy <= 55*55) {
          hitOccurred = true;
          this._processMathHit(c, cursor);
          
          cursor.touching = true;
          this.dom.cursors[idx].classList.add('touching');
          setTimeout(() => this.dom.cursors[idx].classList.remove('touching'), 100);
          break;
        }
      }
    });
  }

  _processMathHit(circle, cursor) {
    if (circle.isSelect) {
      this.mathTotalQuestions = circle.value;
      this.sound.playTapPositive(5);
      
      this.dom.osuPlayfield.innerHTML = '';
      this.dom.mathTimerBar.parentElement.parentElement.style.display = 'block';
      this.dom.mathEquationContainer.style.display = 'block';
      
      this.dom.mathEquationContainer.classList.remove('top-24');
      this.dom.mathEquationContainer.classList.add('top-1/3');
      
      this.dom.mathScoreMarkers.innerHTML = '';
      const s = this.mathSettings.score;
      const m1 = Math.max(1, s - Math.floor(s * 0.33));
      const m2 = Math.max(1, s - Math.floor(s * 0.66));
      this.dom.mathScoreMarkers.innerHTML = `
        <span class="text-red-400 opacity-80" style="position:absolute; left:16%; transform:translateX(-50%)">${m2}pt</span>
        <span class="text-orange-400 opacity-80" style="position:absolute; left:50%; transform:translateX(-50%)">${m1}pt</span>
        <span class="text-yellow-400" style="position:absolute; left:83%; transform:translateX(-50%)">${s}pt</span>
      `;
      
      this.mathGamePhase = 'play';
      this._nextMathQuestion(true);
    } else {
      this.dom.osuPlayfield.innerHTML = '';
      this.mathCircles = [];
      if (circle.value === this.mathTargetValue) {
        const pts = this.mathCurrentFadeScore;
        this.mathScoreAccum += pts;
        this.dom.mathScoreDisplay.textContent = this.mathScoreAccum;
        this._spawnScorePopup(cursor.x, cursor.y, { score: pts, label: `ถูกต้อง! +${pts}`, type: 'positive' });
        this.sound.playTapPositive(5);
        
        this.dom.mathScoreLabel.textContent = `+${pts} คะแนน`;
        this.dom.mathScoreLabel.style.color = '#facc15';
      } else {
        this.sound.playMiss();
        this._spawnScorePopup(cursor.x, cursor.y, { score: 0, label: 'ผิด!', type: 'negative' });
        this.dom.mathScoreLabel.textContent = `พลาด!`;
        this.dom.mathScoreLabel.style.color = '#ef4444';
        this._showMathReveal(this.mathTargetValue);
        this._triggerErrorEffect();
      }
      
      this.dom.mathScoreLabel.classList.remove('opacity-0');
      this.dom.mathScoreLabel.classList.add('opacity-100');
      if (this.mathScoreLabelTimeout) clearTimeout(this.mathScoreLabelTimeout);
      this.mathScoreLabelTimeout = setTimeout(() => {
        this.dom.mathScoreLabel.classList.remove('opacity-100');
        this.dom.mathScoreLabel.classList.add('opacity-0');
      }, 2000);

      this.mathGamePhase = 'cooldown';
      this.mathCooldownStartTime = performance.now();
    }
  }

  _nextMathQuestion(isFirst = false) {
    if (!isFirst) {
      this.mathCurrentQuestionIndex++;
    }

    if (this.mathCurrentQuestionIndex >= this.mathTotalQuestions) {
      this._endMathGame();
      return;
    }

    this.dom.mathQuestionCount.textContent = `ข้อ ${this.mathCurrentQuestionIndex + 1} / ${this.mathTotalQuestions}`;
    this.mathQuestionStartTime = performance.now();
    this.dom.osuPlayfield.innerHTML = '';
    this.mathCircles = [];

    const eq = this._generateMathEquation();
    this.mathTargetValue = eq.answer;
    this.dom.mathEquationText.textContent = `${eq.text} = ?`;

    const choices = [this.mathTargetValue];
    let attempts = 0;
    while(choices.length < 3 && attempts < 100) {
      attempts++;
      const offset = (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 10) + 1);
      let wrong = this.mathTargetValue + offset;
      if (eq.operator === 'mul' || eq.operator === 'div') {
        wrong = this.mathTargetValue * (Math.random() > 0.5 ? 2 : 0.5);
      }
      wrong = Math.round(wrong);
      
      if (!choices.includes(wrong)) {
        choices.push(wrong);
      }
    }

    choices.sort(() => Math.random() - 0.5);

    choices.sort(() => Math.random() - 0.5);

    // Avoid equation area at top center
    const avoidPoints = [{ x: window.innerWidth / 2, y: window.innerHeight * 0.25 }];
    
    // Avoid player's current hand positions
    this.handTracker.getActiveCursors().forEach(c => {
      avoidPoints.push({ x: c.x, y: c.y, isCursor: true });
    });

    const margin = this.game.margins.horizontal;
    const topMargin = this.game.margins.top + 150; // Extra margin for equation text
    const bottomMargin = this.game.margins.bottom;
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    const minX = margin + 60;
    const maxX = w - margin - 60;
    const minY = topMargin + 60;
    const maxY = h - bottomMargin - 60;

    choices.forEach((c, i) => {
      const id = `math_ans_${i}`;
      let x, y, valid;
      let attempts = 0;
      do {
        valid = true;
        x = minX + Math.random() * Math.max(0, maxX - minX);
        y = minY + Math.random() * Math.max(0, maxY - minY);
        
        for (const pt of avoidPoints) {
          const avoidRadius = pt.isCursor ? 200 : 180;
          if (Math.hypot(x - pt.x, y - pt.y) < avoidRadius) {
            valid = false;
            break;
          }
        }
        attempts++;
      } while (!valid && attempts < 200);

      avoidPoints.push({ x, y, isCursor: false });
      this.mathCircles.push({ id, value: c, x, y, isSelect: false });
      this._spawnMathCircleDOM(id, x, y, c);
    });
  }

  _generateMathEquation() {
    const maxVal = Math.pow(10, this.mathSettings.digits) - 1;
    const getRandomNum = () => Math.floor(Math.random() * maxVal) + 1;
    
    const availableOps = [];
    if(this.mathSettings.ops.add) availableOps.push('add');
    if(this.mathSettings.ops.sub) availableOps.push('sub');
    if(this.mathSettings.ops.mul) availableOps.push('mul');
    if(this.mathSettings.ops.div) availableOps.push('div');
    if(this.mathSettings.ops.pow) availableOps.push('pow');
    if(this.mathSettings.ops.sqrt) availableOps.push('sqrt');
    
    const op = availableOps[Math.floor(Math.random() * availableOps.length)];
    const operandsCount = Math.max(2, this.mathSettings.operands);
    
    let text = '';
    let answer = 0;

    if (op === 'pow' || op === 'sqrt' || op === 'div') {
       if (op === 'div') {
         let b = Math.floor(Math.random() * Math.min(maxVal, 20)) + 2;
         const maxAnswer = Math.max(1, Math.floor(maxVal / b));
         let answer = Math.floor(Math.random() * maxAnswer) + 1;
         let a = answer * b;
         return { operator: op, text: `${a} ÷ ${b}`, answer };
       } else if (op === 'pow') {
         let b = Math.floor(Math.random() * 2) + 2;
         const maxA = Math.floor(Math.pow(maxVal, 1/b));
         let a = Math.max(1, Math.floor(Math.random() * maxA)) + 1;
         let answer = Math.pow(a, b);
         return { operator: op, text: `${a}^${b}`, answer };
       } else if (op === 'sqrt') {
         const maxAnswer = Math.floor(Math.sqrt(maxVal));
         let answer = Math.max(1, Math.floor(Math.random() * maxAnswer)) + 1;
         let a = answer * answer;
         return { operator: op, text: `√${a}`, answer };
       }
    } else {
       let nums = [];
       for(let i=0; i<operandsCount; i++) {
         if (op === 'mul') nums.push(Math.floor(Math.random() * 15) + 1);
         else nums.push(getRandomNum());
       }
       
       if (op === 'add') {
         answer = nums.reduce((sum, n) => sum + n, 0);
         text = nums.join(' + ');
       } else if (op === 'mul') {
         answer = nums.reduce((prod, n) => prod * n, 1);
         text = nums.join(' × ');
       } else if (op === 'sub') {
         nums.sort((x, y) => y - x);
         answer = nums[0];
         text = nums[0].toString();
         for(let i=1; i<nums.length; i++) {
            answer -= nums[i];
            text += ` - ${nums[i]}`;
         }
       }
    }
    return { operator: op, text, answer };
  }

  _endMathGame() {
    this.mathGameActive = false;
    this.mathGamePhase = '';
    this.miniGameWrongCount = 0;
    
    this.dom.mathPlayHud.classList.remove('active');
    this.dom.osuPlayfield.innerHTML = '';
    
    this.game.deactivateFreeze();
    
    if (this.mathScoreAccum > 0) {
      this.game.score += this.mathScoreAccum;
      this._spawnScorePopup(
        window.innerWidth / 2,
        window.innerHeight / 2,
        { score: this.mathScoreAccum, label: `อัจฉริยะ! +${this.mathScoreAccum}`, type: 'positive' }
      );
    }
    
    this.lastRenderedTime = -1;
    this.lastRenderedScore = -1;
  }

  _createCircleDOM(circleData) {
    if (!circleData) return;
    
    const wrap = document.createElement('div');
    wrap.className = 'osu-circle';
    wrap.id = `circle_${circleData.id}`;
    wrap.style.left = circleData.x + 'px';
    wrap.style.top = circleData.y + 'px';

    const ring = document.createElement('div');
    const body = document.createElement('div');

    if (circleData.type === 'special') {
      // Special circle styling
      const st = circleData.specialType;
      ring.className = 'approach-ring special-ring';
      ring.id = `ring_${circleData.id}`;
      body.className = 'circle-body special-body';
      body.id = `body_${circleData.id}`;

      const img = document.createElement('img');
      img.style.width = '60%';
      img.style.height = '60%';
      img.style.objectFit = 'contain';
      img.style.pointerEvents = 'none';

      if (st === 'clock') { img.src = 'icon/time.png'; ring.classList.add('clock-ring'); body.classList.add('clock-body'); }
      else if (st === 'ice') { img.src = 'icon/ice.png'; ring.classList.add('ice-ring'); body.classList.add('ice-body'); }
      else if (st === 'math') { img.src = 'icon/calculator.png'; ring.classList.add('math-ring'); body.classList.add('math-body'); }
      else if (st === 'copy') { img.src = 'icon/CC/CC.png'; ring.classList.add('copy-ring'); body.classList.add('copy-body'); }
      else if (st === 'flow') { img.src = 'icon/flowchart.png'; ring.classList.add('flow-ring'); body.classList.add('flow-body'); }
      else if (st === 'journey') { img.src = 'icon/journey/icon_journey.png'; ring.classList.add('journey-ring'); body.classList.add('journey-body'); }
      else { img.src = 'icon/67.png'; ring.classList.add('mini-ring'); body.classList.add('mini-body'); }

      body.appendChild(img);
    } else {
      ring.className = `approach-ring ${circleData.type === 'positive' ? 'positive-ring' : 'negative-ring'}`;
      ring.id = `ring_${circleData.id}`;
      body.className = `circle-body ${circleData.type === 'positive' ? 'positive-body' : 'negative-body'}`;
      body.id = `body_${circleData.id}`;
      body.textContent = circleData.type === 'positive' ? '3' : (circleData.value ? `-${circleData.value}` : '-1');
    }

    wrap.appendChild(ring);
    wrap.appendChild(body);
    this.dom.osuPlayfield.appendChild(wrap);
  }

  _updateCircleDOM(circleData) {
    if (!circleData) return;
    const wrap = document.getElementById(`circle_${circleData.id}`);
    const ring = document.getElementById(`ring_${circleData.id}`);
    const body = document.getElementById(`body_${circleData.id}`);
    
    if (!wrap || !ring || !body) return;

    if (!circleData.active) {
      wrap.classList.add('tapped');
      setTimeout(() => wrap.remove(), 250); // cleanup
      return;
    }

    if (circleData.isMoving) {
      wrap.style.left = circleData.x + 'px';
      wrap.style.top = circleData.y + 'px';
    }

    const size = this.game.getApproachRingSize(circleData);
    ring.style.width = size + 'px';
    ring.style.height = size + 'px';

    if (circleData.type === 'positive') {
      body.textContent = this.game.getPositiveScoreValue();
      if (this.game.isNearExpiry(circleData) && this.game.settings?.graphics?.animations !== false) {
        wrap.classList.add('near-expiry');
      }
    }

    // Special circles also get near-expiry effect
    if (circleData.type === 'special' && this.game.isNearExpiry(circleData) && this.game.settings?.graphics?.animations !== false) {
      wrap.classList.add('near-expiry');
    }
  }

  _spawnScorePopup(x, y, hitData) {
    const pop = document.createElement('div');
    pop.className = 'score-popup';
    pop.style.left = x + 'px';
    pop.style.top = (y - 30) + 'px';
    pop.textContent = hitData.label;

    if (hitData.type === 'special') {
      pop.classList.add('pop-perfect'); // gold color for specials
    } else if (hitData.score === 3) pop.classList.add('pop-perfect');
    else if (hitData.score > 0) pop.classList.add('pop-positive');
    else if (hitData.score === 0) pop.classList.add('pop-zero');
    else pop.classList.add('pop-negative');

    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 700);
  }

  // --- Result ---
  _showResult() {
    document.body.classList.remove('shake', 'screen-shake-loop');
    this._cleanupEffects();
    const result = this.game.getResult();
    const record = this.history.addRecord(result);
    this.showScreen('result');

    this.dom.resultScore.textContent = result.score;
    this.dom.resPerfect.textContent = result.hits.perfect;
    this.dom.resCombo.textContent = result.combo;
    this.dom.resTrap.textContent = result.hits.trap;
    this.dom.resTaps.textContent = result.taps;

    if (this.history.isNewHighScore(record)) {
      this._showHighScoreCelebration(result.score, result.taps);
    } else {
      this.sound.playFanfare();
      this._fireConfetti(result.score, result.taps);
    }
  }

  _showHighScoreCelebration(score, taps) {
    this.sound.playFanfare(); 
    this._fireConfetti(score * 2, taps); // Bigger initial burst

    const overlay = document.getElementById('highscore-overlay');
    const content = document.getElementById('highscore-content');
    
    if (overlay && content) {
      overlay.classList.remove('hidden');
      
      // Allow browser to render 'hidden' removal before animating
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.classList.remove('opacity-0');
          overlay.classList.add('opacity-100');
          content.classList.remove('scale-50');
          content.classList.add('scale-100');
        });
      });

      setTimeout(() => this._fireConfetti(score * 2, taps), 800);
      setTimeout(() => this._fireConfetti(score * 2, taps), 1600);

      setTimeout(() => {
        overlay.classList.remove('opacity-100');
        overlay.classList.add('opacity-0');
        content.classList.remove('scale-100');
        content.classList.add('scale-50');
        setTimeout(() => overlay.classList.add('hidden'), 500);
      }, 5000); // Hide after 5 seconds
    }
  }

  _fireConfetti(score, taps) {
    if (typeof confetti === 'undefined' || taps === 0) return;
    const ratio = Math.min(1, score / (taps * 1.5)); // rough performance metric

    confetti({
      particleCount: Math.floor(100 * ratio),
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#a855f7', '#06b6d4', '#f59e0b', '#4ade80']
    });

    if (ratio > 0.6) {
      setTimeout(() => {
        confetti({
          particleCount: 50,
          spread: 120,
          origin: { y: 0.4 },
          colors: ['#fbbf24', '#f59e0b']
        });
      }, 300);
    }
  }

  // --- History ---
  _showHistory() {
    this.showScreen('history');
    this.history.deselectAll();
    
    // Default to selected time from menu
    this.historyCurrentTimeLimit = this.selectedTime || 30;
    this.historySortOrder = 'desc';

    // Reset UI
    this.dom.btnSortHistory.innerHTML = '⬇️ มากไปน้อย';
    if (this.dom.historyTimeTabs) {
      this.dom.historyTimeTabs.forEach(b => {
        if (parseInt(b.dataset.time) === this.historyCurrentTimeLimit) {
          b.classList.remove('hover:bg-white/10', 'text-white/50');
          b.classList.add('bg-white/20', 'hover:bg-white/30', 'text-white');
        } else {
          b.classList.remove('bg-white/20', 'hover:bg-white/30', 'text-white');
          b.classList.add('hover:bg-white/10', 'text-white/50');
        }
      });
    }

    this.history.renderHistory(this.dom.historyList, this.historyCurrentTimeLimit, this.historySortOrder);
  }

  // --- Settings ---
  _loadSettings() {
    const saved = localStorage.getItem('osu_settings');
    if (saved) {
      try {
        const s = JSON.parse(saved);
        this.game.margins = {
          horizontal: s.horizontal ?? 90,
          top: s.top ?? 110,
          bottom: s.bottom ?? 60
        };
        // Update inputs
        if(this.dom.inputMarginTop) this.dom.inputMarginTop.value = this.game.margins.top;
        if(this.dom.inputMarginBottom) this.dom.inputMarginBottom.value = this.game.margins.bottom;
        if(this.dom.inputMarginHorizontal) this.dom.inputMarginHorizontal.value = this.game.margins.horizontal;

        // Effect Settings
        if(s.effect) {
          if(this.dom.effRateIce) this.dom.effRateIce.value = s.effect.rateIce ?? 40;
          if(this.dom.effToggleIce) this.dom.effToggleIce.checked = s.effect.toggleIce ?? true;
          if(this.dom.effRateClock) this.dom.effRateClock.value = s.effect.rateClock ?? 40;
          if(this.dom.effToggleClock) this.dom.effToggleClock.checked = s.effect.toggleClock ?? true;
          if(this.dom.effRateMini) this.dom.effRateMini.value = s.effect.rateMini ?? 20;
          if(this.dom.effToggleMini) {
            this.dom.effToggleMini.checked = s.effect.toggleMini ?? true;
            if (this.dom.mini67SettingsPanel) {
              this.dom.mini67SettingsPanel.style.display = this.dom.effToggleMini.checked ? 'flex' : 'none';
            }
          }
          if(this.dom.mini67Hits) this.dom.mini67Hits.value = s.effect.mini67Hits ?? 1;
          if(this.dom.mini67Height) this.dom.mini67Height.value = s.effect.mini67Height ?? 0.001;
          if(this.dom.effRateMath) this.dom.effRateMath.value = s.effect.rateMath ?? 20;
          if(this.dom.effToggleMath) {
            this.dom.effToggleMath.checked = s.effect.toggleMath ?? true;
            if (this.dom.mathSettingsPanel) {
              this.dom.mathSettingsPanel.style.display = this.dom.effToggleMath.checked ? 'flex' : 'none';
            }
          }
          if(this.dom.effRateCopy) this.dom.effRateCopy.value = s.effect.rateCopy ?? 20;
          if(this.dom.effToggleCopy) {
            this.dom.effToggleCopy.checked = s.effect.toggleCopy ?? true;
            if (this.dom.copySettingsPanel) {
              this.dom.copySettingsPanel.style.display = this.dom.effToggleCopy.checked ? 'flex' : 'none';
            }
          }
          if(this.dom.copyScore) this.dom.copyScore.value = s.effect.copyScore ?? 5;
          if(this.dom.copyTime) this.dom.copyTime.value = s.effect.copyTime ?? 10;
          if(this.dom.effRateFlow) this.dom.effRateFlow.value = s.effect.rateFlow ?? 20;
          if(this.dom.effToggleFlow) {
            this.dom.effToggleFlow.checked = s.effect.toggleFlow ?? true;
            if (this.dom.flowSettingsPanel) {
              this.dom.flowSettingsPanel.style.display = this.dom.effToggleFlow.checked ? 'flex' : 'none';
            }
          }
          if(this.dom.flowScore) this.dom.flowScore.value = s.effect.flowScore ?? 5;
          if(this.dom.flowQcount) this.dom.flowQcount.value = s.effect.flowQcount ?? 4;
          if(this.dom.effRateJourney) this.dom.effRateJourney.value = s.effect.rateJourney ?? 20;
          if(this.dom.effToggleJourney) {
            this.dom.effToggleJourney.checked = s.effect.toggleJourney ?? true;
            if (this.dom.journeySettingsPanel) {
              this.dom.journeySettingsPanel.style.display = this.dom.effToggleJourney.checked ? 'flex' : 'none';
            }
          }
          if(this.dom.journeyScore) this.dom.journeyScore.value = s.effect.journeyScore ?? 20;
          if(this.dom.mathQCount1) {
            this.dom.mathQCount1.value = s.effect.mathQCount1 ?? 3;
            this.dom.mathQCount2.value = s.effect.mathQCount2 ?? 5;
            this.dom.mathQCount3.value = s.effect.mathQCount3 ?? 10;
            this.dom.mathScore.value = s.effect.mathScore ?? 5;
            this.dom.mathTime.value = s.effect.mathTime ?? 10;
            this.dom.mathDigits.value = s.effect.mathDigits ?? 3;
            this.dom.mathOperands.value = s.effect.mathOperands ?? 2;
            this.dom.mathOpAdd.checked = s.effect.mathOpAdd ?? true;
            this.dom.mathOpSub.checked = s.effect.mathOpSub ?? true;
            this.dom.mathOpMul.checked = s.effect.mathOpMul ?? false;
            this.dom.mathOpDiv.checked = s.effect.mathOpDiv ?? false;
            this.dom.mathOpPow.checked = s.effect.mathOpPow ?? false;
            this.dom.mathOpSqrt.checked = s.effect.mathOpSqrt ?? false;
          }
          if(this.dom.effScorePos) this.dom.effScorePos.value = s.effect.scorePos ?? 3;
          if(this.dom.effScoreNeg) this.dom.effScoreNeg.value = s.effect.scoreNeg ?? 2;
          if(this.dom.effScoreNegMin) this.dom.effScoreNegMin.value = s.effect.scoreNegMin ?? 1;
          if(this.dom.effScoreNegMax) this.dom.effScoreNegMax.value = s.effect.scoreNegMax ?? 5;
          if(this.dom.effSpeed) this.dom.effSpeed.value = s.effect.speed ?? 1;
        }

        // Hand Settings
        if(s.hand) {
          if(this.dom.handMaxNum) this.dom.handMaxNum.value = s.hand.maxNumHands ?? 2;
          if(this.dom.handMinDetectConf) this.dom.handMinDetectConf.value = s.hand.minDetectionConfidence ?? 40;
          if(this.dom.handMinTrackConf) this.dom.handMinTrackConf.value = s.hand.minTrackingConfidence ?? 70;
          if(this.dom.handToggleLines) this.dom.handToggleLines.checked = s.hand.toggleLines ?? true;
          if(this.dom.handOpacity) this.dom.handOpacity.value = s.hand.opacity ?? 35;
          if(this.dom.handToggleCursors) this.dom.handToggleCursors.checked = s.hand.toggleCursors ?? true;
          if(this.dom.handSize) this.dom.handSize.value = s.hand.cursorSize ?? 90;
          if(this.dom.handSens) this.dom.handSens.value = s.hand.sens ?? 100;
          if(this.dom.handToggleMiddleRing) this.dom.handToggleMiddleRing.checked = s.hand.toggleMiddleRing ?? true;
          if(this.dom.handToggleEdgeRing) this.dom.handToggleEdgeRing.checked = s.hand.toggleEdgeRing ?? true;
          if(this.dom.handRingOpacity) this.dom.handRingOpacity.value = s.hand.ringOpacity ?? 100;
        }

        // Camera Settings
        if(s.camera) {
          if(this.dom.cameraSelect) this.dom.cameraSelect.value = s.camera.deviceId ?? '';
          if(this.dom.camBright) this.dom.camBright.value = s.camera.bright ?? 100;
          if(this.dom.camZoom) this.dom.camZoom.value = s.camera.zoom ?? 1;
          if(this.dom.camPanX) this.dom.camPanX.value = s.camera.panX ?? 0;
          if(this.dom.camPanY) this.dom.camPanY.value = s.camera.panY ?? 0;
          if(this.dom.camRot) this.dom.camRot.value = s.camera.rot ?? 0;
        }

        // Graphics Settings
        if(s.graphics) {
          if(this.dom.gfxCamRes) this.dom.gfxCamRes.value = s.graphics.camRes ?? 640;
          if(this.dom.gfxCanvasScale) this.dom.gfxCanvasScale.value = s.graphics.canvasScale ?? 75;
          if(this.dom.gfxDetectFps) this.dom.gfxDetectFps.value = s.graphics.detectFps ?? 33;
          if(this.dom.gfxShowSkeleton) this.dom.gfxShowSkeleton.checked = s.graphics.showSkeleton ?? true;
          if(this.dom.gfxAnimations) this.dom.gfxAnimations.checked = s.graphics.animations ?? true;
        }

      } catch(e) {
        console.error("Failed to load settings", e);
      }
    } else {
      // Default fallback if no settings exist
      this.game.margins = { horizontal: 90, top: 75, bottom: 60 };
    }
    this._updateSettingsLabels();
    this._applySettingsLive();
  }

  _saveSettings() {
    const s = {
      horizontal: parseInt(this.dom.inputMarginHorizontal?.value || 90),
      top: parseInt(this.dom.inputMarginTop?.value || 75),
      bottom: parseInt(this.dom.inputMarginBottom?.value || 60),
      effect: {
        rateIce: parseInt(this.dom.effRateIce?.value || 40),
        toggleIce: this.dom.effToggleIce?.checked ?? true,
        rateClock: parseInt(this.dom.effRateClock?.value || 40),
        toggleClock: this.dom.effToggleClock?.checked ?? true,
        rateMini: parseInt(this.dom.effRateMini?.value || 20),
        toggleMini: this.dom.effToggleMini?.checked ?? true,
        mini67Hits: parseInt(this.dom.mini67Hits?.value || 1),
        mini67Height: parseFloat(this.dom.mini67Height?.value || 0.02),
        rateMath: parseInt(this.dom.effRateMath?.value || 20),
        toggleMath: this.dom.effToggleMath?.checked ?? true,
        rateCopy: parseInt(this.dom.effRateCopy?.value || 20),
        toggleCopy: this.dom.effToggleCopy?.checked ?? false,
        copyScore: parseInt(this.dom.copyScore?.value || 5),
        copyTime: parseInt(this.dom.copyTime?.value || 10),
        rateFlow: parseInt(this.dom.effRateFlow?.value || 20),
        toggleFlow: this.dom.effToggleFlow?.checked ?? true,
        flowScore: parseInt(this.dom.flowScore?.value || 5),
        flowQcount: Math.min(6, Math.max(1, parseInt(this.dom.flowQcount?.value || 4))),
        rateJourney: parseInt(this.dom.effRateJourney?.value || 20),
        toggleJourney: this.dom.effToggleJourney?.checked ?? true,
        journeyScore: parseInt(this.dom.journeyScore?.value || 20),
        mathQCount1: parseInt(this.dom.mathQCount1?.value || 3),
        mathQCount2: parseInt(this.dom.mathQCount2?.value || 5),
        mathQCount3: parseInt(this.dom.mathQCount3?.value || 10),
        mathScore: parseInt(this.dom.mathScore?.value || 5),
        mathTime: parseInt(this.dom.mathTime?.value || 10),
        mathDigits: parseInt(this.dom.mathDigits?.value || 3),
        mathOperands: parseInt(this.dom.mathOperands?.value || 2),
        mathOpAdd: this.dom.mathOpAdd?.checked ?? true,
        mathOpSub: this.dom.mathOpSub?.checked ?? true,
        mathOpMul: this.dom.mathOpMul?.checked ?? false,
        mathOpDiv: this.dom.mathOpDiv?.checked ?? false,
        mathOpPow: this.dom.mathOpPow?.checked ?? false,
        mathOpSqrt: this.dom.mathOpSqrt?.checked ?? false,
        scorePos: parseInt(this.dom.effScorePos?.value || 3),
        scoreNeg: parseInt(this.dom.effScoreNeg?.value || 2),
        scoreNegMin: parseInt(this.dom.effScoreNegMin?.value || 1),
        scoreNegMax: parseInt(this.dom.effScoreNegMax?.value || 5),
        speed: parseFloat(this.dom.effSpeed?.value || 1)
      },
      hand: {
        maxNumHands: parseInt(this.dom.handMaxNum?.value || 2),
        minDetectionConfidence: parseInt(this.dom.handMinDetectConf?.value || 40),
        minTrackingConfidence: parseInt(this.dom.handMinTrackConf?.value || 70),
        toggleLines: this.dom.handToggleLines?.checked ?? true,
        opacity: parseInt(this.dom.handOpacity?.value || 35),
        toggleCursors: this.dom.handToggleCursors?.checked ?? true,
        cursorSize: parseInt(this.dom.handSize?.value || 90),
        sens: parseInt(this.dom.handSens?.value || 100),
        toggleMiddleRing: this.dom.handToggleMiddleRing?.checked ?? true,
        toggleEdgeRing: this.dom.handToggleEdgeRing?.checked ?? true,
        ringOpacity: parseInt(this.dom.handRingOpacity?.value || 100)
      },
      camera: {
        deviceId: this.dom.cameraSelect?.value || '',
        bright: parseInt(this.dom.camBright?.value || 100),
        zoom: parseFloat(this.dom.camZoom?.value || 1),
        panX: parseInt(this.dom.camPanX?.value || 0),
        panY: parseInt(this.dom.camPanY?.value || 0),
        rot: parseInt(this.dom.camRot?.value || 0)
      },
      graphics: {
        camRes: parseInt(this.dom.gfxCamRes?.value ?? 640),
        canvasScale: parseInt(this.dom.gfxCanvasScale?.value ?? 75),
        detectFps: parseInt(this.dom.gfxDetectFps?.value ?? 33),
        showSkeleton: this.dom.gfxShowSkeleton?.checked ?? true,
        animations: this.dom.gfxAnimations?.checked ?? true
      }
    };
    this.game.margins = { horizontal: s.horizontal, top: s.top, bottom: s.bottom };
    localStorage.setItem('osu_settings', JSON.stringify(s));
    this._applySettingsLive();
  }

  _applySettingsLive() {
    // Read from current DOM elements instead of localStorage for real-time updates
    const s = {
      horizontal: parseInt(this.dom.inputMarginHorizontal?.value || 90),
      top: parseInt(this.dom.inputMarginTop?.value || 75),
      bottom: parseInt(this.dom.inputMarginBottom?.value || 60),
      effect: {
        rateIce: parseInt(this.dom.effRateIce?.value || 40),
        toggleIce: this.dom.effToggleIce?.checked ?? true,
        rateClock: parseInt(this.dom.effRateClock?.value || 40),
        toggleClock: this.dom.effToggleClock?.checked ?? true,
        rateMini: parseInt(this.dom.effRateMini?.value || 20),
        toggleMini: this.dom.effToggleMini?.checked ?? true,
        mini67Hits: parseInt(this.dom.mini67Hits?.value || 1),
        mini67Height: parseFloat(this.dom.mini67Height?.value || 0.02),
        rateMath: parseInt(this.dom.effRateMath?.value || 20),
        toggleMath: this.dom.effToggleMath?.checked ?? true,
        rateCopy: parseInt(this.dom.effRateCopy?.value || 20),
        toggleCopy: this.dom.effToggleCopy?.checked ?? true,
        copyScore: parseInt(this.dom.copyScore?.value || 5),
        copyTime: parseInt(this.dom.copyTime?.value || 10),
        rateFlow: parseInt(this.dom.effRateFlow?.value || 20),
        toggleFlow: this.dom.effToggleFlow?.checked ?? true,
        flowScore: parseInt(this.dom.flowScore?.value || 5),
        flowQcount: Math.min(6, Math.max(1, parseInt(this.dom.flowQcount?.value || 4))),
        mathQCount1: parseInt(this.dom.mathQCount1?.value || 3),
        mathQCount2: parseInt(this.dom.mathQCount2?.value || 5),
        mathQCount3: parseInt(this.dom.mathQCount3?.value || 10),
        mathScore: parseInt(this.dom.mathScore?.value || 5),
        mathTime: parseInt(this.dom.mathTime?.value || 10),
        mathDigits: parseInt(this.dom.mathDigits?.value || 3),
        mathOperands: parseInt(this.dom.mathOperands?.value || 2),
        mathOpAdd: this.dom.mathOpAdd?.checked ?? true,
        mathOpSub: this.dom.mathOpSub?.checked ?? true,
        mathOpMul: this.dom.mathOpMul?.checked ?? false,
        mathOpDiv: this.dom.mathOpDiv?.checked ?? false,
        mathOpPow: this.dom.mathOpPow?.checked ?? false,
        mathOpSqrt: this.dom.mathOpSqrt?.checked ?? false,
        scorePos: parseInt(this.dom.effScorePos?.value || 3),
        scoreNeg: parseInt(this.dom.effScoreNeg?.value || 2),
        scoreNegMin: parseInt(this.dom.effScoreNegMin?.value || 1),
        scoreNegMax: parseInt(this.dom.effScoreNegMax?.value || 5),
        speed: parseFloat(this.dom.effSpeed?.value || 1)
      },
      hand: {
        maxNumHands: parseInt(this.dom.handMaxNum?.value || 2),
        minDetectionConfidence: parseInt(this.dom.handMinDetectConf?.value || 40),
        minTrackingConfidence: parseInt(this.dom.handMinTrackConf?.value || 70),
        toggleLines: this.dom.handToggleLines?.checked ?? true,
        opacity: parseInt(this.dom.handOpacity?.value || 35),
        toggleCursors: this.dom.handToggleCursors?.checked ?? true,
        cursorSize: parseInt(this.dom.handSize?.value || 90),
        sens: parseInt(this.dom.handSens?.value || 100),
        toggleMiddleRing: this.dom.handToggleMiddleRing?.checked ?? true,
        toggleEdgeRing: this.dom.handToggleEdgeRing?.checked ?? true,
        ringOpacity: parseInt(this.dom.handRingOpacity?.value || 100)
      },
      camera: {
        deviceId: this.dom.cameraSelect?.value || '',
        bright: parseInt(this.dom.camBright?.value || 100),
        zoom: parseFloat(this.dom.camZoom?.value || 1),
        panX: parseInt(this.dom.camPanX?.value || 0),
        panY: parseInt(this.dom.camPanY?.value || 0),
        rot: parseInt(this.dom.camRot?.value || 0)
      },
      graphics: {
        camRes: parseInt(this.dom.gfxCamRes?.value ?? 640),
        canvasScale: parseInt(this.dom.gfxCanvasScale?.value ?? 75),
        detectFps: parseInt(this.dom.gfxDetectFps?.value ?? 33),
        showSkeleton: this.dom.gfxShowSkeleton?.checked ?? true,
        animations: this.dom.gfxAnimations?.checked ?? true
      }
    };

    // Inject to Game
    if(this.game) {
      this.game.settings = s;
      this.game.margins = { horizontal: s.horizontal, top: s.top, bottom: s.bottom };
      this.game.dprScale = (s.graphics?.canvasScale ?? 75) / 100;
    }
    
    // Toggle global CSS animations
    if (s.graphics?.animations === false) {
      document.body.classList.add('no-animations');
    } else {
      document.body.classList.remove('no-animations');
    }

    // Inject to Hand Tracker
    if(this.handTracker) {
      this.handTracker.settings = s.hand;
      this.handTracker.cursorSmoothing = s.hand.sens / 100;
      this.handTracker.detectionInterval = s.graphics?.detectFps || 33;
      this.handTracker.showSkeleton = s.graphics?.showSkeleton ?? true;
      this.handTracker.updateOptions(s.hand);
    }
    // Inject to Camera
    if(this.camera) {
      this.camera.settings = s.camera;
      this.camera.resolution = s.graphics?.camRes || 640;
    }
  }

  // ====== COPYRIGHT MINIGAME ======
  _startCopyGame() {
    this.copyGameActive = true;
    this.copyGamePhase = 'intro1';
    this.copyIntroStartTime = performance.now();
    this.copyGameScore = 0;
    this.copyQuestionIndex = 0;
    this.copyCircles = [];
    this.copyIsHoveringSkip = false;
    this.copySkipHoldStart = 0;
    this.miniGameWrongCount = 0;
    
    // Config
    const s = this.game.settings?.effect;
    this.copySettings = {
      score: s?.copyScore ?? 5,
      timeMs: (s?.copyTime ?? 10) * 1000
    };

    this.dom.osuPlayfield.innerHTML = '';
    this.game.activateFreeze(999999);

    this.dom.copyIntroOverlay.classList.add('active');
    this.dom.copyIntroText1.style.display = 'block';
    this.dom.copyIntroPage2.style.display = 'none';
    this.dom.copySkipContainer.style.display = 'none';
    this.dom.copySkipContainer.innerHTML = '';
    this.dom.copyIntroCountdown.style.display = 'block';
    this.dom.copyIntroCountdown.textContent = '5';
    this.dom.copyScoreDisplay.textContent = '0';
    
    this.sound.playIceFreeze();
  }

  _generateCopyQuestions() {
    const qBase = [
      { q: 'ต้องให้เครดิตแก่เจ้าของผลงานเสมอ', type: 'single', correct: ['BY'], wrongPool: [['SA'], ['NC'], ['ND'], ['ZERO']] },
      { q: 'ดัดแปลงแล้ว ต้องเผยแพร่ต่อภายใต้สัญญาเดียวกัน', type: 'single', correct: ['SA'], wrongPool: [['BY'], ['NC'], ['ND'], ['ZERO']] },
      { q: 'ห้ามใช้ในเชิงพาณิชย์', type: 'single', correct: ['NC'], wrongPool: [['BY'], ['SA'], ['ND'], ['ZERO']] },
      { q: 'ห้ามแก้ไข ดัดแปลง หรือสร้างงานใหม่', type: 'single', correct: ['ND'], wrongPool: [['BY'], ['SA'], ['NC'], ['ZERO']] },
      { q: 'สาธารณสมบัติ นำไปใช้ได้ไม่มีเงื่อนไข', type: 'single', correct: ['ZERO'], wrongPool: [['BY'], ['SA'], ['NC'], ['ND']] },
      { q: 'ให้เครดิต และ ห้ามใช้เชิงพาณิชย์', type: 'double', correct: ['BY', 'NC'], wrongPool: [['BY', 'SA'], ['BY', 'ND'], ['NC', 'SA'], ['NC', 'ND']] },
      { q: 'ให้เครดิต และ ห้ามดัดแปลง', type: 'double', correct: ['BY', 'ND'], wrongPool: [['BY', 'SA'], ['BY', 'NC'], ['ND', 'SA'], ['ND', 'NC']] },
      { q: 'ห้ามใช้เชิงพาณิชย์ และ ห้ามดัดแปลง', type: 'double', correct: ['NC', 'ND'], wrongPool: [['BY', 'NC'], ['BY', 'ND'], ['SA', 'NC'], ['SA', 'ND']] }
    ];
    // Shuffle and pick 6
    const shuffled = qBase.sort(() => 0.5 - Math.random());
    this.copyCurrentQuestions = shuffled.slice(0, 6);
  }

  _setupCopyQuestion() {
    const q = this.copyCurrentQuestions[this.copyQuestionIndex];
    this.dom.copyQuestionText.textContent = q.q;
    this.dom.copyQuestionCount.textContent = `ข้อ ${this.copyQuestionIndex + 1} / 6`;
    this.copyQuestionStartTime = performance.now();
    
    // Pick 2 wrong answers
    const wrongs = [...q.wrongPool].sort(() => 0.5 - Math.random()).slice(0, 2);
    const answers = [
      { images: q.correct, isCorrect: true },
      { images: wrongs[0], isCorrect: false },
      { images: wrongs[1], isCorrect: false }
    ].sort(() => 0.5 - Math.random());

    this.copyCurrentAnswers = answers;
    this.dom.osuPlayfield.innerHTML = '';
    this.copyCircles = [];

    // Markers
    this.dom.copyScoreMarkers.innerHTML = '';
    const points = this.copySettings.score;
    for (let i = 1; i <= points; i++) {
      const p = document.createElement('span');
      p.textContent = i;
      p.className = 'text-white/50 opacity-50 flex-1 text-center border-r border-white/20 last:border-0';
      this.dom.copyScoreMarkers.appendChild(p);
    }

    // Spawn 3 circles
    const margin = this.game.margins.horizontal;
    const topMargin = this.game.margins.top + 250; // Increased to ensure circles are below the question area
    const bottomMargin = this.game.margins.bottom;
    const w = window.innerWidth;
    const h = window.innerHeight;

    const avoidPoints = [...this.copyCircles];
    this.handTracker.getActiveCursors().forEach(c => {
      avoidPoints.push({ x: c.x, y: c.y, isCursor: true });
    });

    for (let i = 0; i < 3; i++) {
      let x, y, valid;
      let attempts = 0;
      const minX = margin + 60;
      const maxX = w - margin - 60;
      const minY = topMargin + 60;
      const maxY = h - bottomMargin - 60;

      do {
        valid = true;
        x = minX + Math.random() * Math.max(0, maxX - minX);
        y = minY + Math.random() * Math.max(0, maxY - minY);
        
        for (const pt of avoidPoints) {
          const avoidRadius = pt.isCursor ? 200 : 180; // Larger avoidance area for cursors
          if (Math.hypot(x - pt.x, y - pt.y) < avoidRadius) {
            valid = false;
            break;
          }
        }
        attempts++;
      } while (!valid && attempts < 200);

      const ans = answers[i];
      const id = `copy_c_${i}`;
      const newCircle = { id, x, y, ans, active: true };
      this.copyCircles.push(newCircle);
      avoidPoints.push(newCircle);

      const el = document.createElement('div');
      el.className = 'osu-circle';
      el.id = id;
      el.style.left = x + 'px';
      el.style.top = y + 'px';

      const ring = document.createElement('div');
      ring.className = 'approach-ring copy-ring';
      ring.style.animation = `mathShrink ${this.copySettings.timeMs}ms linear forwards`;
      ring.style.width = '100px';
      ring.style.height = '100px';

      const inner = document.createElement('div');
      inner.className = 'circle-body copy-body pointer-events-none flex items-center justify-center gap-1';
      inner.style.width = '90px';
      inner.style.height = '90px';
      inner.style.flexDirection = ans.images.length > 1 ? 'row' : 'column';

      ans.images.forEach(imgName => {
        const img = document.createElement('img');
        img.src = `icon/CC/${imgName}.png`;
        img.style.width = ans.images.length > 1 ? '35px' : '50px';
        img.style.height = ans.images.length > 1 ? '35px' : '50px';
        img.style.objectFit = 'contain';
        img.style.backgroundColor = 'white';
        img.style.borderRadius = '50%';
        img.style.padding = '3px';
        inner.appendChild(img);
      });

      el.appendChild(ring);
      el.appendChild(inner);
      this.dom.osuPlayfield.appendChild(el);
    }
  }

  _updateCopyGame(result, cursors) {
    const now = performance.now();

    if (this.copyGamePhase === 'intro1') {
      const elapsed = now - this.copyIntroStartTime;
      const remainMs = Math.max(0, 5000 - elapsed);
      const remainSec = Math.ceil(remainMs / 1000);
      this.dom.copyIntroCountdown.textContent = remainSec;
      
      if (remainMs <= 0) {
        this.copyGamePhase = 'intro2';
        this.copyIntroStartTime = now;
        this.dom.copyIntroText1.style.display = 'none';
        this.dom.copyIntroPage2.style.display = 'block';
        this.dom.copyIntroCountdown.style.display = 'none';
        
        // Setup skip circle
        const marginX = this.game.margins.horizontal;
        const marginY = this.game.margins.bottom;
        const skipX = window.innerWidth - marginX - 60;
        const skipY = window.innerHeight - marginY - 60;

        this.dom.copySkipContainer.style.display = 'block';
        this.dom.copySkipContainer.className = 'absolute inset-0 pointer-events-none z-50';
        this.dom.copySkipContainer.innerHTML = `
          <div id="copy-skip-circle" class="osu-circle" style="left:${skipX}px; top:${skipY}px;">
            <div class="circle-body copy-body flex items-center justify-center text-white font-bold pointer-events-none" style="width:90px; height:90px; font-size:24px; z-index:10;">ข้าม</div>
            <div id="copy-skip-progress" class="absolute rounded-full border-4 border-white opacity-50 pointer-events-none" style="inset:0; z-index:15; clip-path: polygon(50% 50%, 50% 0%, 50% 0%);"></div>
          </div>
        `;
      }
      return;
    }

    if (this.copyGamePhase === 'intro2') {
      const circleEl = document.getElementById('copy-skip-circle');
      if (!circleEl) return;
      const skipX = parseFloat(circleEl.style.left);
      const skipY = parseFloat(circleEl.style.top);
      
      let isHovering = false;
      cursors.forEach((c, idx) => {
        if (Math.hypot(c.x - skipX, c.y - skipY) < 60) {
          isHovering = true;
          c.touching = true;
          this.dom.cursors[idx].classList.add('touching');
          setTimeout(() => this.dom.cursors[idx].classList.remove('touching'), 100);
        }
      });

      if (isHovering) {
        if (!this.copyIsHoveringSkip) {
          this.copyIsHoveringSkip = true;
          this.copySkipHoldStart = now;
        }
        const holdTime = now - this.copySkipHoldStart;
        const progress = Math.min(1, holdTime / 5000);
        
        const p = document.getElementById('copy-skip-progress');
        if (p) {
          const deg = progress * 360;
          if (deg <= 45) p.style.clipPath = `polygon(50% 50%, 50% 0%, ${50 + Math.tan(deg*Math.PI/180)*50}% 0%)`;
          else if (deg <= 135) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% ${50 + Math.tan((deg-90)*Math.PI/180)*50}%)`;
          else if (deg <= 225) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, ${50 - Math.tan((deg-180)*Math.PI/180)*50}% 100%)`;
          else if (deg <= 315) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% ${50 - Math.tan((deg-270)*Math.PI/180)*50}%)`;
          else p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${50 + Math.tan((deg-360)*Math.PI/180)*50}% 0%)`;
        }

        if (holdTime >= 5000) {
          this.sound.playTapPositive(3);
          this.copyGamePhase = 'pregame';
          this.copyIntroStartTime = now;
          this.dom.copyIntroPage2.style.display = 'none';
          this.dom.copySkipContainer.style.display = 'none';
          this.dom.copyIntroCountdown.style.display = 'block';
          this._generateCopyQuestions();
        }
      } else {
        if (this.copyIsHoveringSkip) {
          this.copyIsHoveringSkip = false;
          const p = document.getElementById('copy-skip-progress');
          if (p) p.style.clipPath = `polygon(50% 50%, 50% 0%, 50% 0%)`;
        }
      }
      return;
    }

    if (this.copyGamePhase === 'pregame') {
      const elapsed = now - this.copyIntroStartTime;
      const remainMs = Math.max(0, 5000 - elapsed);
      const remainSec = Math.ceil(remainMs / 1000);
      
      if (this.dom.copyIntroCountdown.textContent !== remainSec.toString()) {
        this.dom.copyIntroCountdown.textContent = remainSec;
        if (remainSec > 0 && remainSec <= 3) this.sound.playClockTick();
      }

      if (remainMs <= 0) {
        this.copyGamePhase = 'play';
        this.dom.copyIntroOverlay.classList.remove('active');
        this.dom.copyPlayHud.classList.add('active');
        this._setupCopyQuestion();
      }
      return;
    }

    if (this.copyGamePhase === 'play') {
      const elapsed = now - this.copyQuestionStartTime;
      const remainMs = Math.max(0, this.copySettings.timeMs - elapsed);
      const progress = remainMs / this.copySettings.timeMs;
      
      this.dom.copyTimerText.textContent = (remainMs / 1000).toFixed(1);
      this.dom.copyTimerBar.style.width = (progress * 100) + '%';
      
      if (progress > 0.6) this.dom.copyTimerBar.className = 'h-full transition-all duration-100 ease-linear bg-green-400';
      else if (progress > 0.3) this.dom.copyTimerBar.className = 'h-full transition-all duration-100 ease-linear bg-yellow-400';
      else this.dom.copyTimerBar.className = 'h-full transition-all duration-100 ease-linear bg-red-500';

      const activeMarker = Math.ceil(this.copySettings.score * progress);
      const markers = this.dom.copyScoreMarkers.children;
      for (let i = 0; i < markers.length; i++) {
        if (i < activeMarker) markers[i].className = 'text-white opacity-100 flex-1 text-center border-r border-white/20 last:border-0';
        else markers[i].className = 'text-white/30 opacity-30 flex-1 text-center border-r border-white/20 last:border-0';
      }

      let hitOccurred = false;
      let hitAns = null;
      let hitId = null;

      cursors.forEach((cursor, idx) => {
        if (hitOccurred) return;
        for (const c of this.copyCircles) {
          if (!c.active) continue;
          if (Math.hypot(cursor.x - c.x, cursor.y - c.y) < 80) {
            hitOccurred = true;
            hitAns = c.ans;
            hitId = c.id;
            
            cursor.touching = true;
            this.dom.cursors[idx].classList.add('touching');
            setTimeout(() => this.dom.cursors[idx].classList.remove('touching'), 100);
            break;
          }
        }
      });

      if (hitOccurred || remainMs <= 0) {
        let waitTime = 1000;
        if (hitOccurred && hitAns.isCorrect) {
          const score = Math.max(1, Math.ceil(this.copySettings.score * progress));
          this.copyGameScore += score;
          this.dom.copyScoreDisplay.textContent = this.copyGameScore;
          this._spawnCopyScoreLabel(`+${score} คะแนน`, true);
          this.sound.playTapPositive(3);
          
          const el = document.getElementById(hitId);
          if(el) {
            el.classList.add('hit-correct');
            el.style.transform = 'translate(-50%, -50%) scale(1.5)';
            el.style.opacity = '0';
          }
        } else {
          waitTime = 3000;
          this._spawnCopyScoreLabel('ผิด/หมดเวลา!', false);
          this.sound.playTapNegative();
          
          const q = this.copyCurrentQuestions[this.copyQuestionIndex];
          this._showCopyReveal(q.correct);
          this._triggerErrorEffect();
        }
        
        this.copyCircles.forEach(c => c.active = false);
        
        this.copyQuestionIndex++;
        if (this.copyQuestionIndex >= 6) {
          this.copyGamePhase = 'wait_next';
          setTimeout(() => {
            if(this.copyGameActive) {
               const existingReveal = document.getElementById('copy-reveal-overlay');
               if(existingReveal) existingReveal.remove();
               this._endCopyGame();
            }
          }, waitTime);
        } else {
          this.copyGamePhase = 'wait_next';
          setTimeout(() => {
            if(this.copyGameActive) {
              const existingReveal = document.getElementById('copy-reveal-overlay');
              if(existingReveal) existingReveal.remove();
              this.copyGamePhase = 'play';
              this._setupCopyQuestion();
            }
          }, waitTime);
        }
      }
    }
  }

  _showCopyReveal(correctArr) {
    this.dom.osuPlayfield.innerHTML = '';
    const reveal = document.createElement('div');
    reveal.id = 'copy-reveal-overlay';
    reveal.className = 'absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-50 animate-fade-in';
    
    let imagesHtml = '';
    if (Array.isArray(correctArr)) {
      correctArr.forEach(c => {
        imagesHtml += `<img src="icon/CC/${c}.png" class="w-32 h-32 object-contain drop-shadow-xl" style="filter: drop-shadow(0 0 10px rgba(255,255,255,0.5));">`;
      });
    } else {
      imagesHtml = `<img src="icon/CC/${correctArr}.png" class="w-40 h-40 object-contain drop-shadow-xl" style="filter: drop-shadow(0 0 10px rgba(255,255,255,0.5));">`;
    }

    reveal.innerHTML = `
      <div class="glass p-6 rounded-3xl flex flex-col items-center justify-center" style="border: 4px solid #4ade80; box-shadow: 0 0 40px rgba(74, 222, 128, 0.4); max-width: 80%;">
        <span class="text-green-400 text-3xl font-black mb-4" style="text-shadow: 0 0 10px rgba(74,222,128,0.5);">คำตอบที่ถูกคือ</span>
        <div class="flex gap-4">
          ${imagesHtml}
        </div>
      </div>
    `;
    this.dom.osuPlayfield.appendChild(reveal);
  }

  _spawnCopyScoreLabel(text, isCorrect) {
    this.dom.copyScoreLabel.textContent = text;
    this.dom.copyScoreLabel.style.color = isCorrect ? '#4ade80' : '#f87171';
    this.dom.copyScoreLabel.classList.remove('opacity-0');
    this.dom.copyScoreLabel.style.transform = 'translate(-50%, -100%) scale(1.2)';
    setTimeout(() => {
      this.dom.copyScoreLabel.classList.add('opacity-0');
      this.dom.copyScoreLabel.style.transform = 'translate(-50%, 0) scale(1)';
    }, 800);
  }

  _endCopyGame() {
    this.copyGameActive = false;
    this.copyGamePhase = 'none';
    this.miniGameWrongCount = 0;
    this.dom.copyPlayHud.classList.remove('active');
    this.dom.copyIntroOverlay.classList.remove('active');
    this.game.deactivateFreeze();
    
    if (this.copyGameScore > 0) {
      this.game.score += this.copyGameScore;
      this._spawnScorePopup(window.innerWidth/2, window.innerHeight/2, { score: this.copyGameScore, label: `ลิขสิทธิ์! +${this.copyGameScore}`, type: 'positive' });
    }
    this.lastRenderedTime = -1;
    this.lastRenderedScore = -1;
  }

  // ====== FLOWCHART MINIGAME ======

  // ---- Flowchart question bank (6 questions: 3 sequence + 3 condition) ----
  _getFlowchartBank() {
    return [
      // ===== SEQUENCE =====
      {
        type: 'sequence',
        title: '🌱 ปลูกต้นไม้',
        noConnector: true,
        scale: -0.15,
        steps: [
          { shape: 'terminal', label: 'เริ่มต้น' },
          { shape: 'process',  label: 'ขุดหลุม' },
          { shape: 'process',  label: 'หยอดเมล็ด' },
          { shape: 'process',  label: 'กลบดิน' },
          { shape: 'process',  label: 'รดน้ำ' },
          { shape: 'terminal', label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [2], [3], [4], [5]]
      },
      // ===== SEQUENCE 1: ทอดไข่ดาว =====
      {
        type: 'sequence',
        title: '🍳 ขั้นตอนทอดไข่ดาว',
        splitIdx: 4,   // กำหนดตำแหน่งที่จะตัดขึ้นคอลัมน์ใหม่ (ถ้าไม่ใส่จะคำนวณอัตโนมัติเมื่อขั้นตอนเกิน 5)
        scale: 1,   // ย่อขนาดลง 15% (สามารถใส่เป็นค่าลบ เช่น -0.15 หรือค่าบวกตรงๆ เช่น 0.85)
        steps: [
          { shape: 'terminal', label: 'เริ่มต้น' },
          { shape: 'process',  label: 'ตั้งกระทะ' },
          { shape: 'process',  label: 'เทน้ำมัน' },
          { shape: 'process',  label: 'ตอกไข่' },
          { shape: 'process',  label: 'รอให้สุก' },
          { shape: 'process',  label: 'ตักใส่จาน' },
          { shape: 'terminal', label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [2], [3], [4], [5], [6]]
      },
      // ===== SEQUENCE 2: ล้างมือ =====
      {
        type: 'sequence',
        title: '🙌 ขั้นตอนล้างมือให้สะอาด',
        steps: [
          { shape: 'terminal', label: 'เริ่มต้น' },
          { shape: 'process',  label: 'เปิดน้ำ' },
          { shape: 'process',  label: 'ทาสบู่' },
          { shape: 'process',  label: 'ถูมือ 20 วิ' },
          { shape: 'process',  label: 'ล้างออก' },
          { shape: 'process',  label: 'เช็ดมือ' },
          { shape: 'terminal', label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [2], [3], [4], [5], [6]]
      },
      // ===== SEQUENCE 3: คำนวณพื้นที่สามเหลี่ยม (I/O) =====
      {
        type: 'sequence',
        title: '📐 คำนวณพื้นที่สามเหลี่ยม โดยรับค่าฐานก่อนตามลำดับ',
        steps: [
          { shape: 'terminal', label: 'เริ่มต้น' },
          { shape: 'io',       label: 'รับค่า ฐาน' },
          { shape: 'io',       label: 'รับค่า ความสูง' },
          { shape: 'process',  label: 'พื้นที่ = 0.5 x ฐาน x สูง' },
          { shape: 'io',       label: 'แสดงผลพื้นที่' },
          { shape: 'terminal', label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [2], [3], [4], [5]]
      },
      // ===== CONDITION 1: ฝนตกหรือไม่? =====
      {
        type: 'condition',
        title: '🌧️ ฝนตกหรือไม่?',
        steps: [
          { shape: 'terminal',  label: 'เริ่มต้น' },
          { shape: 'decision',  label: 'ฝนตก?' },
          { shape: 'process',   label: 'กางร่ม' },    // yes branch
          { shape: 'process',   label: 'ไม่ต้องกางร่ม' }, // no branch
          { shape: 'terminal',  label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [{idx: 2, lbl: 'ใช่'}, {idx: 3, lbl: 'ไม่ใช่'}], [4]]
      },
      // ===== CONDITION 2: ข้ามถนน =====
      {
        type: 'condition',
        title: '🚦 ข้ามถนนปลอดภัย',
        steps: [
          { shape: 'terminal', label: 'เริ่มต้น' },
          { shape: 'decision', label: 'ไฟเขียว?' },
          { shape: 'process',  label: 'ข้ามถนน' },       // yes
          { shape: 'process',  label: 'รอไฟเขียว' },      // no
          { shape: 'terminal', label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [{idx: 2, lbl: 'ใช่'}, {idx: 3, lbl: 'ไม่ใช่'}], [4]]
      },
      // ===== CONDITION 3: เกรดผ่านหรือไม่? =====
      {
        type: 'condition',
        title: '📝 ผลการสอบต้องมากกว่าหรือเท่ากับ 50 คะแนน',
        steps: [
          { shape: 'terminal', label: 'เริ่มต้น' },
          { shape: 'io',       label: 'รับคะแนน' },
          { shape: 'decision', label: 'คะแนน >= 50?' },
          { shape: 'process',  label: 'ผ่าน ✅' },         // yes
          { shape: 'process',  label: 'ไม่ผ่าน ❌' },      // no
          { shape: 'terminal', label: 'สิ้นสุด' }
        ],
        layout: [[0], [1], [2], [{idx: 3, lbl: 'ใช่'}, {idx: 4, lbl: 'ไม่ใช่'}], [5]]
      }
    ];
  }

  _hideAllFlowOverlays() {
    if (this.dom.flowIntroOverlay) this.dom.flowIntroOverlay.classList.remove('active');
    if (this.dom.flowRulesOverlay) this.dom.flowRulesOverlay.classList.remove('active');
    if (this.dom.flowTutorialOverlay) this.dom.flowTutorialOverlay.classList.remove('active');
    if (this.dom.flowCountdownOverlay) this.dom.flowCountdownOverlay.classList.remove('active');
  }

  _startFlowGame() {
    this.flowGameActive = true;
    this.flowGamePhase = 'intro';
    this.flowGameScore = 0;
    this.flowQuestionIndex = 0;
    this.miniGameWrongCount = 0;
    this.flowBlocks = [];
    this.flowSlots = [];
    this.flowGrabbedBlock = null;
    this.flowIsHoveringSkip = false;
    this.flowSkipHoldStart = 0;
    this.flowIsHoveringSubmit = false;
    this.flowSubmitHoldStart = 0;
    this.flowTutorialState = 'idle';

    const s = this.game.settings?.effect;
    this.flowSettings = {
      score: s?.flowScore ?? 5,
      qcount: Math.min(6, Math.max(1, s?.flowQcount ?? 4))
    };
    // Must have 2 sequence + 2 condition from random 4 of 6
    const bank = this._getFlowchartBank();
    const seqs = bank.filter(q => q.type === 'sequence').sort(() => Math.random() - 0.5);
    const conds = bank.filter(q => q.type === 'condition').sort(() => Math.random() - 0.5);
    const maxQ = this.flowSettings.qcount;
    const seqCount = Math.ceil(maxQ / 2);
    const condCount = maxQ - seqCount;
    this.flowCurrentQuestions = [
      ...seqs.slice(0, seqCount),
      ...conds.slice(0, condCount)
    ].sort(() => Math.random() - 0.5);

    this.dom.osuPlayfield.innerHTML = '';
    this.game.activateFreeze(999999);

    // Show intro overlay
    this.dom.flowIntroOverlay.classList.add('active');
    this.dom.flowIntroCountdown.style.display = 'none';
    // Setup skip circle bottom-left
    this._setupFlowSkipCircle();

    this.sound.playIceFreeze();
    if (this.dom.flowRulesScore) this.dom.flowRulesScore.textContent = this.flowSettings.score;
    if (this.dom.flowScoreDisplay) this.dom.flowScoreDisplay.textContent = '0';
  }

  _setupFlowSkipCircle() {
    const marginX = this.game.margins.horizontal ?? 90;
    const marginY = this.game.margins.bottom ?? 60;
    const skipX = window.innerWidth - marginX - 60; // Move to right side
    const skipY = window.innerHeight - marginY - 60;

    if (!this.dom.flowSkipContainer) return;
    this.dom.flowSkipContainer.style.display = 'block';
    this.dom.flowSkipContainer.className = 'absolute inset-0 pointer-events-none z-50';
    this.dom.flowSkipContainer.innerHTML = `
      <div id="flow-skip-circle" class="osu-circle" style="left:${skipX}px; top:${skipY}px;">
        <div class="circle-body flow-body flex items-center justify-center text-white font-bold pointer-events-none" style="width:80px; height:80px; font-size:20px; z-index:10;">ข้าม</div>
        <div id="flow-skip-progress" class="absolute rounded-full border-4 border-white opacity-50 pointer-events-none" style="inset:0; z-index:15; clip-path: polygon(50% 50%, 50% 0%, 50% 0%);"></div>
      </div>
    `;
    this.flowSkipX = skipX;
    this.flowSkipY = skipY;
  }

  _updateFlowGame(cursors) {
    const now = performance.now();

    if (this.flowGamePhase === 'intro') {
      this._handleFlowSkip(cursors, now);
      return;
    }

    if (this.flowGamePhase === 'rules') {
      // Wait 5 seconds then go to tutorial
      const elapsed = now - this.flowRulesStartTime;
      if (elapsed >= 5000) {
        this.flowGamePhase = 'tutorial';
        this.dom.flowRulesOverlay.classList.remove('active');
        this.dom.flowTutorialOverlay.classList.add('active');
        this._setupFlowTutorial();
      }
      return;
    }

    if (this.flowGamePhase === 'tutorial') {
      this._handleFlowTutorial(cursors);
      return;
    }

    if (this.flowGamePhase === 'countdown') {
      const elapsed = now - this.flowCountdownStartTime;
      const remain = Math.max(0, Math.ceil((5000 - elapsed) / 1000));
      if (this.dom.flowCountdownNum && this.dom.flowCountdownNum.textContent !== remain.toString()) {
        this.dom.flowCountdownNum.textContent = remain;
        if (remain > 0 && remain <= 3) this.sound.playClockTick();
      }
      if (elapsed >= 5000) {
        this.flowGamePhase = 'play';
        this.dom.flowCountdownOverlay.classList.remove('active');
        this.dom.flowPlayHud.classList.add('active');
        this._spawnFlowQuestion();
      }
      return;
    }

    if (this.flowGamePhase === 'play') {
      this._handleFlowPlay(cursors, now);
      
      const allFilled = this.flowSlots.every(s => s.filled);
      if (allFilled) {
        this._handleFlowSubmitHold(cursors, now);
      }
      return;
    }

    if (this.flowGamePhase === 'checking') {
      // Handled by setTimeout chain
      return;
    }
  }

  _handleFlowSkip(cursors, now) {
    const skipEl = document.getElementById('flow-skip-circle');
    if (!skipEl) return;
    const skipX = this.flowSkipX;
    const skipY = this.flowSkipY;

    let isHovering = false;
    cursors.forEach((c, idx) => {
      if (Math.hypot(c.x - skipX, c.y - skipY) < 55) {
        isHovering = true;
        this.dom.cursors[idx].classList.add('touching');
        setTimeout(() => this.dom.cursors[idx].classList.remove('touching'), 100);
      }
    });

    if (isHovering) {
      if (!this.flowIsHoveringSkip) {
        this.flowIsHoveringSkip = true;
        this.flowSkipHoldStart = now;
      }
      const holdTime = now - this.flowSkipHoldStart;
      const progress = Math.min(1, holdTime / 3000);
      const p = document.getElementById('flow-skip-progress');
      if (p) {
        const deg = progress * 360;
        if (deg <= 45) p.style.clipPath = `polygon(50% 50%, 50% 0%, ${50 + Math.tan(deg*Math.PI/180)*50}% 0%)`;
        else if (deg <= 135) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% ${50 + Math.tan((deg-90)*Math.PI/180)*50}%)`;
        else if (deg <= 225) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, ${50 - Math.tan((deg-180)*Math.PI/180)*50}% 100%)`;
        else if (deg <= 315) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% ${50 - Math.tan((deg-270)*Math.PI/180)*50}%)`;
        else p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${50 + Math.tan((deg-360)*Math.PI/180)*50}% 0%)`;
      }
      if (holdTime >= 3000) {
        this.sound.playTapPositive(3);
        this.flowIsHoveringSkip = false;
        // Move to rules phase
        this.dom.flowIntroOverlay.classList.remove('active');
        if (this.dom.flowSkipContainer) { this.dom.flowSkipContainer.innerHTML = ''; this.dom.flowSkipContainer.style.display = 'none'; }
        this.flowGamePhase = 'rules';
        this.flowRulesStartTime = performance.now();
        this.dom.flowRulesOverlay.classList.add('active');
      }
    } else {
      if (this.flowIsHoveringSkip) {
        this.flowIsHoveringSkip = false;
        const p = document.getElementById('flow-skip-progress');
        if (p) p.style.clipPath = `polygon(50% 50%, 50% 0%, 50% 0%)`;
      }
    }
  }

  _setupFlowTutorial() {
    this.flowTutorialState = 'idle';
    this.flowTutorialHasDeleted = false;
    this.flowTutorialDelStart = 0;
    if (this.dom.flowTutorialText) {
      this.dom.flowTutorialText.innerHTML = `วิธีการเล่น<br><span style="font-size:15px; color:rgba(255,255,255,0.7); font-weight:400;">กำมือเพื่อหยิบบล็อคคำสั่ง<br>แล้วมาวางที่ ช่องคำตอบ</span>`;
    }
    const block = this.dom.flowTutorialBlock;
    const dropzone = this.dom.flowTutorialDropzone;
    if (!block || !dropzone) return;

    // Reset block text
    block.innerHTML = `พร้อมแล้ว`;
    block.classList.remove('error-anim');

    // Random floating position for tutorial block
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    let dx = 350 + Math.random() * 250;
    let dy = 200 + Math.random() * 150;
    if (Math.random() > 0.5) dx = -dx;
    if (Math.random() > 0.5) dy = -dy;

    const marginW = 120;
    const marginH = 120;
    let rx = cx + dx;
    let ry = cy + dy;
    if (rx < marginW) rx = marginW;
    if (rx > window.innerWidth - marginW) rx = window.innerWidth - marginW;
    if (ry < marginH) ry = marginH;
    if (ry > window.innerHeight - marginH) ry = window.innerHeight - marginH;

    block.style.position = 'absolute';
    block.style.left = rx + 'px';
    block.style.top = ry + 'px';
    block.style.transform = 'translate(-50%, -50%)';
  }

  _handleFlowTutorial(cursors) {
    const block = this.dom.flowTutorialBlock;
    const dropzone = this.dom.flowTutorialDropzone;
    if (!block || !dropzone) return;

    if (this.flowTutorialState === 'placed' && !this.flowTutorialHasDeleted) {
      let rect = block.getBoundingClientRect();
      let bx = rect.left + rect.width / 2;
      let by = rect.top + rect.height / 2;

      let deletingCursor = cursors.find(c => c.isFist && Math.hypot(c.x - bx, c.y - by) < 150);
      if (deletingCursor) {
        if (!this.flowTutorialDelStart) {
          this.flowTutorialDelStart = performance.now();
        } else {
          let holdTime = performance.now() - this.flowTutorialDelStart;
          
          if (!block.classList.contains('fc-removing')) {
            block.classList.add('fc-removing');
            const badge = document.createElement('div');
            badge.className = 'remove-countdown';
            block.appendChild(badge);
          }
          
          let remain = Math.ceil((5000 - holdTime) / 1000);
          const badgeEl = block.querySelector('.remove-countdown');
          if (badgeEl && remain > 0) {
            badgeEl.textContent = remain;
          }
          
          if (holdTime >= 5000) {
            // Deleted
            block.classList.remove('fc-removing');
            if (badgeEl) badgeEl.remove();
              
            // pop out to random position within margins
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            let dx = 350 + Math.random() * 250;
            let dy = 200 + Math.random() * 150;
            if (Math.random() > 0.5) dx = -dx;
            if (Math.random() > 0.5) dy = -dy;

            const marginW = 120;
            const marginH = 120;
            let rx = cx + dx;
            let ry = cy + dy;
            if (rx < marginW) rx = marginW;
            if (rx > window.innerWidth - marginW) rx = window.innerWidth - marginW;
            if (ry < marginH) ry = marginH;
            if (ry > window.innerHeight - marginH) ry = window.innerHeight - marginH;

            block.style.left = rx + 'px';
            block.style.top = ry + 'px';
            
            this.sound.playTapNegative();
            this.flowTutorialState = 'idle';
            this.flowTutorialDelStart = 0;
            this.flowTutorialHasDeleted = true;

            if (this.dom.flowTutorialText) {
              this.dom.flowTutorialText.innerHTML = `วิธีการเล่น<br><span style="font-size:15px; color:rgba(255,255,255,0.7); font-weight:400;">ถ้าพร้อมเล่นเกมแล้ว หยิบบล็อคคำสั่งมาใส่กล่องเพื่อเริ่มเกม</span>`;
            }
          }
        }
      } else {
        this.flowTutorialDelStart = 0;
        block.classList.remove('fc-removing');
        const badgeEl = block.querySelector('.remove-countdown');
        if (badgeEl) badgeEl.remove();
      }
      return;
    }

    if (this.flowTutorialState === 'placed') return;

    const bx = parseFloat(block.style.left) || 0;
    const by = parseFloat(block.style.top) || 0;

    const dzRect = dropzone.getBoundingClientRect();
    const dzCx = dzRect.left + dzRect.width / 2;
    const dzCy = dzRect.top + dzRect.height / 2;

    // Check if a pinching/fist cursor is near block (grab)
    if (this.flowTutorialState === 'idle') {
      let grabbing = cursors.filter(c => (c.isPinching || c.isFist) && Math.hypot(c.x - bx, c.y - by) < 150);
      if (grabbing.length >= 1) {
        this.flowTutorialState = 'grabbed';
        block.classList.add('grabbed');
        this.sound.playTapPositive(1);
      }
    } else if (this.flowTutorialState === 'grabbed') {
      // Follow average cursor of all grabbing cursors near block
      let grabbing = cursors.filter(c => (c.isPinching || c.isFist) && Math.hypot(c.x - bx, c.y - by) < 200);
      if (grabbing.length === 0) {
        this.flowTutorialState = 'idle';
        block.classList.remove('grabbed');
        return;
      }
      const avg = grabbing.reduce((acc, c) => ({x: acc.x + c.x/grabbing.length, y: acc.y + c.y/grabbing.length}), {x:0,y:0});
      block.style.left = avg.x + 'px';
      block.style.top = avg.y + 'px';
      // Check drop on dropzone
      if (Math.hypot(avg.x - dzCx, avg.y - dzCy) < 80) {
        this.flowTutorialState = 'placed';
        block.classList.remove('grabbed');
        block.style.left = dzCx + 'px';
        block.style.top = dzCy + 'px';
        this.sound.playTapPositive(3);
        
        if (this.flowTutorialHasDeleted) {
          // After placing, countdown 5 seconds
          this.flowGamePhase = 'countdown';
          this.flowCountdownStartTime = performance.now();
          this.dom.flowTutorialOverlay.classList.remove('active');
          this.dom.flowCountdownOverlay.classList.add('active');
          this.dom.flowCountdownNum.textContent = '5';
        } else {
          // Tell user to delete
          if (this.dom.flowTutorialText) {
            this.dom.flowTutorialText.innerHTML = `วิธีการเล่น<br><span style="font-size:15px; color:rgba(255,255,255,0.7); font-weight:400;">กำมือที่บล็อคค้างไว้ 5 วินาที เพื่อแก้ไขการวาง</span>`;
          }
        }
      }
    }
  }

  // Create flowchart block DOM element
  _createFlowBlock(id, step, x, y, scaleFactor = 1) {
    const el = document.createElement('div');
    el.id = 'flow_block_' + id;
    el.className = 'fc-block-floating';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.dataset.blockId = id;
    el.style.setProperty('--scale', scaleFactor);

    let inner;
    if (step.shape === 'terminal') {
      inner = document.createElement('div');
      inner.className = 'fc-terminal';
      inner.textContent = step.label;
    } else if (step.shape === 'process') {
      inner = document.createElement('div');
      inner.className = 'fc-process';
      inner.textContent = step.label;
    } else if (step.shape === 'decision') {
      // Diamond wrapper
      const wrap = document.createElement('div');
      wrap.className = 'fc-decision-wrap';
      const diamond = document.createElement('div');
      diamond.className = 'fc-decision';
      const span = document.createElement('span');
      span.textContent = step.label;
      diamond.appendChild(span);
      wrap.appendChild(diamond);
      inner = wrap;
    } else if (step.shape === 'io') {
      inner = document.createElement('div');
      inner.className = 'fc-io';
      const span = document.createElement('span');
      span.textContent = step.label;
      inner.appendChild(span);
    } else if (step.shape === 'connector') {
      inner = document.createElement('div');
      inner.className = 'fc-connector';
      inner.textContent = step.label;
    } else {
      inner = document.createElement('div');
      inner.className = 'fc-process';
      inner.textContent = step.label;
    }
    el.appendChild(inner);
    return el;
  }

  // Create drop slot DOM element
  _createFlowSlot(idx, scaleFactor = 1) {
    const el = document.createElement('div');
    el.className = 'fc-slot';
    el.id = 'flow_slot_' + idx;
    el.style.width = (180 * scaleFactor) + 'px';
    el.style.height = (80 * scaleFactor) + 'px';

    const num = document.createElement('div');
    num.className = 'slot-num';
    num.textContent = (idx + 1);
    num.style.fontSize = (10 * scaleFactor) + 'px';
    num.style.padding = `${2 * scaleFactor}px ${6 * scaleFactor}px`;
    num.style.borderRadius = (6 * scaleFactor) + 'px';
    num.style.top = (-12 * scaleFactor) + 'px';

    const lbl = document.createElement('span');
    lbl.className = 'slot-label';
    lbl.textContent = 'หยิบวางจุดนี้';
    lbl.style.fontSize = (12 * scaleFactor) + 'px';

    el.appendChild(num);
    el.appendChild(lbl);
    return el;
  }

  _spawnFlowQuestion() {
    if (this.flowQuestionIndex >= this.flowCurrentQuestions.length) {
      this._endFlowGame();
      return;
    }

    const q = this.flowCurrentQuestions[this.flowQuestionIndex];
    this.dom.flowQuestionCount.textContent = `ข้อ ${this.flowQuestionIndex + 1} / ${this.flowCurrentQuestions.length}`;
    this.dom.osuPlayfield.innerHTML = '';
    this.flowBlocks = [];
    this.flowSlots = [];
    this.flowGrabbedBlock = null;
    this.flowIsHoveringSubmit = false;
    this.flowSubmitHoldStart = 0;
    if (this.dom.flowSubmitContainer) { this.dom.flowSubmitContainer.innerHTML = ''; this.dom.flowSubmitContainer.style.display = 'none'; }

    // Display question title
    const titleEl = document.createElement('div');
    titleEl.style.cssText = `position:absolute; top:100px; left:20px; z-index:15; 
      background:rgba(0,0,0,0.7); padding:10px 24px; border-radius:12px; border:1px solid rgba(74,222,128,0.4);
      font-size:18px; font-weight:700; color:white; pointer-events:none;`;
    titleEl.textContent = q.title;
    this.dom.osuPlayfield.appendChild(titleEl);

    const steps = q.steps;
    const layout = q.layout;
    
    // Resolve scale factor: default 1. Negative numbers represent reduction (e.g. -0.2 becomes 0.8)
    let scaleFactor = 1;
    if (typeof q.scale === 'number') {
      if (q.scale < 0) {
        scaleFactor = 1 + q.scale;
      } else {
        scaleFactor = q.scale;
      }
    }
    
    // Resolve split index and check if it splits the layout
    const noSplit = q.noConnector || q.noSplit || false;
    const splitIdx = noSplit ? layout.length : (typeof q.splitIdx === 'number' ? q.splitIdx : (layout.length > 5 ? Math.ceil(layout.length / 2) : layout.length));
    const isLong = !noSplit && (splitIdx < layout.length);
    
    // Main wrapper for columns
    const mainWrapper = document.createElement('div');
    mainWrapper.id = 'fc-slots-container';
    mainWrapper.className = 'fc-slots-container';
    mainWrapper.style.cssText = 'display:flex; flex-direction:row; justify-content:center; gap:150px; align-items:flex-start; position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); z-index:10; pointer-events:all;';

    const col1 = document.createElement('div');
    col1.style.cssText = 'display:flex; flex-direction:column; align-items:center; gap:12px;';
    
    const col2 = document.createElement('div');
    col2.style.cssText = 'display:flex; flex-direction:column; align-items:center; gap:12px;';

    const createConnectorBlock = () => {
      const cWrap = document.createElement('div');
      cWrap.style.cssText = 'display:flex; justify-content:center; padding:10px;';
      const cInner = document.createElement('div');
      cInner.className = 'fc-connector';
      cInner.style.cssText = 'width:50px; height:50px; font-size:24px; border-width:3px;';
      cInner.textContent = 'A';
      cWrap.appendChild(cInner);
      return cWrap;
    };

    const createArrow = () => {
      const arrow = document.createElement('div');
      arrow.style.cssText = 'color:rgba(74,222,128,0.6); font-size:24px; font-weight:900; margin:-8px 0;';
      arrow.textContent = '↓';
      return arrow;
    };

    layout.forEach((row, rowIdx) => {
      const targetCol = rowIdx < splitIdx ? col1 : col2;

      // Add arrow before block (unless it's the very first block in col1, or very first block in col2 AND not after connector)
      if (rowIdx > 0 && rowIdx !== splitIdx) {
        targetCol.appendChild(createArrow());
      }

      // Prepend Connector A if it's the start of the second column
      if (isLong && rowIdx === splitIdx) {
        targetCol.appendChild(createConnectorBlock());
        targetCol.appendChild(createArrow());
      }

      if (row.length === 1) {
        // Single slot
        const item = row[0];
        const idx = typeof item === 'number' ? item : item.idx;
        const slotEl = this._createFlowSlot(idx, scaleFactor);
        if (typeof item === 'object' && item.lbl) {
          const wrapper = document.createElement('div');
          wrapper.style.cssText = 'display:flex; flex-direction:column; align-items:center; gap:4px;';
          const lbl = document.createElement('div');
          lbl.style.cssText = 'color:#4ade80; font-weight:bold; font-size:14px;';
          lbl.textContent = item.lbl;
          wrapper.appendChild(lbl);
          wrapper.appendChild(slotEl);
          targetCol.appendChild(wrapper);
        } else {
          targetCol.appendChild(slotEl);
        }
        this.flowSlots.push({ idx, el: slotEl, filled: false, blockId: null });
      } else {
        // Multi-column row (Branching)
        const rowContainer = document.createElement('div');
        rowContainer.style.cssText = 'display:flex; gap:60px; justify-content:center; align-items:flex-start;';
        row.forEach((item) => {
          const idx = typeof item === 'number' ? item : item.idx;
          const slotEl = this._createFlowSlot(idx, scaleFactor);
          const wrapper = document.createElement('div');
          wrapper.style.cssText = 'display:flex; flex-direction:column; align-items:center; gap:8px;';
          
          // Branch lines
          const branchLine = document.createElement('div');
          branchLine.style.cssText = 'color:rgba(74,222,128,0.6); font-size:24px; font-weight:900; margin:-12px 0 0 0;';
          branchLine.textContent = '↓';
          wrapper.appendChild(branchLine);
          
          if (typeof item === 'object' && item.lbl) {
            const lbl = document.createElement('div');
            lbl.style.cssText = 'color:#4ade80; font-weight:bold; font-size:16px; background:rgba(0,0,0,0.5); padding:2px 10px; border-radius:10px; border:1px solid #4ade80; z-index:5;';
            lbl.textContent = item.lbl;
            wrapper.appendChild(lbl);
          }
          wrapper.appendChild(slotEl);
          rowContainer.appendChild(wrapper);
          this.flowSlots.push({ idx, el: slotEl, filled: false, blockId: null });
        });
        targetCol.appendChild(rowContainer);
      }

      // Append Connector A if it's the end of the first column
      if (isLong && rowIdx === splitIdx - 1) {
        targetCol.appendChild(createArrow());
        targetCol.appendChild(createConnectorBlock());
      }
    });

    mainWrapper.appendChild(col1);
    if (isLong) mainWrapper.appendChild(col2);
    this.dom.osuPlayfield.appendChild(mainWrapper);

    // Shuffle steps for floating blocks
    const shuffled = steps.map((s, i) => ({...s, origIdx: i})).sort(() => Math.random() - 0.5);

    // Random positions avoiding center column and margin bounds
    const marginX = this.game.margins.horizontal ?? 90;
    const marginTop = this.game.margins.top ?? 75;
    const marginBot = this.game.margins.bottom ?? 60;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const centerX = W / 2;
    const avoidPoints = [];

    shuffled.forEach((step, i) => {
      let x, y, tries = 0;
      do {
        // Prefer left or right side, avoid center 200px band and margins
        const side = Math.random() > 0.5 ? 1 : -1;
        x = centerX + side * (180 + Math.random() * (W/2 - marginX - 200));
        y = marginTop + 80 + Math.random() * (H - marginTop - marginBot - 200);
        x = Math.min(W - marginX - 80, Math.max(marginX + 80, x));
        y = Math.min(H - marginBot - 60, Math.max(marginTop + 60, y));
        tries++;
      } while (tries < 100 && avoidPoints.some(p => Math.hypot(p.x - x, p.y - y) < 130));

      avoidPoints.push({x, y});
      const id = i;
      const blockEl = this._createFlowBlock(id, step, x, y, scaleFactor);
      this.dom.osuPlayfield.appendChild(blockEl);
      this.flowBlocks.push({ id, el: blockEl, step, origIdx: step.origIdx, x, y, grabbed: false, slotIdx: null, scaleFactor });
    });

    this.flowGamePhase = 'play';
  }

  _handleFlowPlay(cursors, now) {
    // Check all slots filled
    const allFilled = this.flowSlots.every(s => s.filled);

    if (allFilled && this.dom.flowSubmitContainer.style.display === 'none') {
      // Show submit circle but stay in 'play' phase to allow editing
      this._showFlowSubmitCircle();
    } else if (!allFilled && this.dom.flowSubmitContainer.style.display !== 'none') {
      // Hide submit circle if a block is removed
      this.dom.flowSubmitContainer.style.display = 'none';
      this.dom.flowSubmitContainer.innerHTML = '';
      this.flowIsHoveringSubmit = false;
    }

    // Drag logic: grab block with grab when within range
    // Release when no grab cursors near block OR when placed on slot
    const GRAB_RADIUS = 150;
    const DROP_RADIUS = 100;

    // Handle placed blocks removal (1s hold + 3s countdown)
    if (!this.flowGrabbedBlock) {
      let isRemovingAny = false;
      for (const block of this.flowBlocks) {
        if (block.removeHoldStart) { isRemovingAny = true; break; }
      }

      for (const block of this.flowBlocks) {
        if (block.slotIdx !== null) {
          // Find grabbing cursors near this placed block
          let grabbing = cursors.filter(c => (c.isPinching || c.isFist) && Math.hypot(c.x - block.x, c.y - block.y) < GRAB_RADIUS);
          if (grabbing.length >= 1) {
            if (!block.removeHoldStart && isRemovingAny) {
              continue; // Only allow one block to be removed at a time
            }

            if (!block.removeHoldStart) {
              block.removeHoldStart = now;
              isRemovingAny = true;
            }
            
            const elapsed = now - block.removeHoldStart;
            
            // After 1 second, start blinking and countdown
            if (elapsed >= 1000) {
              if (!block.el.classList.contains('fc-removing')) {
                block.el.classList.add('fc-removing');
                const badge = document.createElement('div');
                badge.className = 'remove-countdown';
                block.el.appendChild(badge);
              }
              const remain = Math.ceil((4000 - elapsed) / 1000);
              const badgeEl = block.el.querySelector('.remove-countdown');
              if (badgeEl && remain > 0) badgeEl.textContent = remain;
            }
            
            if (elapsed > 4000) {
              // Remove from slot
              const slot = this.flowSlots.find(s => s.idx === block.slotIdx);
              if (slot) {
                slot.filled = false;
                slot.blockId = null;
                slot.el.classList.remove('filled');
                const lbl = slot.el.querySelector('.slot-label');
                if (lbl) lbl.style.display = 'block';
              }
              block.slotIdx = null;
              block.removeHoldStart = 0;
              block.el.classList.remove('fc-removing');
              const badgeEl = block.el.querySelector('.remove-countdown');
              if (badgeEl) badgeEl.remove();

              // Teleport randomly
              const marginX = this.game.margins.horizontal ?? 90;
              const marginTop = this.game.margins.top ?? 75;
              const marginBot = this.game.margins.bottom ?? 60;
              const W = window.innerWidth;
              const H = window.innerHeight;
              const centerX = W / 2;
              const side = Math.random() > 0.5 ? 1 : -1;
              block.x = Math.min(W - marginX - 80, Math.max(marginX + 80, centerX + side * (180 + Math.random() * (W/2 - marginX - 200))));
              block.y = Math.min(H - marginBot - 60, Math.max(marginTop + 60, marginTop + 80 + Math.random() * (H - marginTop - marginBot - 200)));
              block.el.style.left = block.x + 'px';
              block.el.style.top = block.y + 'px';
              block.el.style.transform = '';
              block.el.style.zIndex = '10';
              this.sound.playTapNegative(2); // Provide negative/removed sound
              isRemovingAny = false;
            }
          } else {
            if (block.removeHoldStart) {
              block.removeHoldStart = 0;
              block.el.classList.remove('fc-removing');
              const badgeEl = block.el.querySelector('.remove-countdown');
              if (badgeEl) badgeEl.remove();
            }
          }
        }
      }
    }

    if (!this.flowGrabbedBlock) {
      // Try to grab with pinch/fist
      for (const block of this.flowBlocks) {
        if (block.slotIdx !== null) continue; // already placed
        let grabbing = cursors.filter(c => (c.isPinching || c.isFist) && Math.hypot(c.x - block.x, c.y - block.y) < GRAB_RADIUS);
        if (grabbing.length >= 1) {
          this.flowGrabbedBlock = block;
          block.grabbed = true;
          block.el.classList.add('grabbed');
          this.sound.playTapPositive(1);
          break;
        }
      }
    } else {
      // Move grabbed block with average of grabbing cursors
      const block = this.flowGrabbedBlock;
      let grabbing = cursors.filter(c => (c.isPinching || c.isFist) && Math.hypot(c.x - block.x, c.y - block.y) < GRAB_RADIUS * 1.5);
      
      // If hands moved away, drop it
      if (grabbing.length < 1) {
        block.grabbed = false;
        block.el.classList.remove('grabbed');
        this.flowGrabbedBlock = null;
        
        // Check if dropped on an empty slot
        let closestSlot = null;
        let minDistance = DROP_RADIUS;
        
        for (const slot of this.flowSlots) {
          if (slot.filled) continue;
          const slotEl = slot.el;
          const rect = slotEl.getBoundingClientRect();
          const slotCx = rect.left + rect.width / 2;
          const slotCy = rect.top + rect.height / 2;

          const dist = Math.hypot(block.x - slotCx, block.y - slotCy);
          if (dist < minDistance) {
            minDistance = dist;
            closestSlot = { slot, slotCx, slotCy };
          }
        }

        if (closestSlot) {
          const { slot, slotCx, slotCy } = closestSlot;
          // Drop here
          block.slotIdx = slot.idx;
          slot.filled = true;
          slot.blockId = block.id;

          // Place block inside slot visually
          block.x = slotCx;
          block.y = slotCy;
          block.el.style.left = slotCx + 'px';
          block.el.style.top = slotCy + 'px';
          block.el.style.transform = 'translate(-50%, -50%) scale(calc(var(--scale, 1) * 0.85))';
          block.el.style.zIndex = '12';

          // Update slot UI
          slot.el.classList.add('filled');
          const lbl = slot.el.querySelector('.slot-label');
          if (lbl) lbl.style.display = 'none';

          this.sound.playTapPositive(1);
        } else {
          block.el.style.zIndex = '10';
        }
        return;
      }

      const avg = grabbing.reduce((acc, c) => ({x: acc.x + c.x/grabbing.length, y: acc.y + c.y/grabbing.length}), {x:0,y:0});

      block.x = avg.x;
      block.y = avg.y;
      block.el.style.left = avg.x + 'px';
      block.el.style.top = avg.y + 'px';
    }
  }

  _showFlowSubmitCircle() {
    const marginX = this.game.margins.horizontal ?? 90;
    const marginY = this.game.margins.bottom ?? 60;
    const sx = window.innerWidth - marginX - 60;
    const sy = window.innerHeight - marginY - 60;
    this.flowSubmitX = sx;
    this.flowSubmitY = sy;

    if (!this.dom.flowSubmitContainer) return;
    this.dom.flowSubmitContainer.style.display = 'block';
    this.dom.flowSubmitContainer.className = 'absolute inset-0 pointer-events-none z-50';
    this.dom.flowSubmitContainer.innerHTML = `
      <div id="flow-submit-circle" class="osu-circle" style="left:${sx}px; top:${sy}px;">
        <div class="circle-body flow-body flex items-center justify-center text-white font-bold pointer-events-none" style="width:80px; height:80px; font-size:16px; z-index:10; text-align:center;">ส่ง</div>
        <div id="flow-submit-progress" class="absolute rounded-full border-4 border-white opacity-60 pointer-events-none" style="inset:0; z-index:15; clip-path: polygon(50% 50%, 50% 0%, 50% 0%);"></div>
      </div>
    `;
  }

  _handleFlowSubmitHold(cursors, now) {
    const sx = this.flowSubmitX;
    const sy = this.flowSubmitY;

    let isHovering = cursors.some(c => Math.hypot(c.x - sx, c.y - sy) < 55);

    if (isHovering) {
      if (!this.flowIsHoveringSubmit) {
        this.flowIsHoveringSubmit = true;
        this.flowSubmitHoldStart = now;
      }
      const holdTime = now - this.flowSubmitHoldStart;
      const progress = Math.min(1, holdTime / 3000);
      const p = document.getElementById('flow-submit-progress');
      if (p) {
        const deg = progress * 360;
        if (deg <= 45) p.style.clipPath = `polygon(50% 50%, 50% 0%, ${50 + Math.tan(deg*Math.PI/180)*50}% 0%)`;
        else if (deg <= 135) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% ${50 + Math.tan((deg-90)*Math.PI/180)*50}%)`;
        else if (deg <= 225) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, ${50 - Math.tan((deg-180)*Math.PI/180)*50}% 100%)`;
        else if (deg <= 315) p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% ${50 - Math.tan((deg-270)*Math.PI/180)*50}%)`;
        else p.style.clipPath = `polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${50 + Math.tan((deg-360)*Math.PI/180)*50}% 0%)`;
      }
      if (holdTime >= 3000) {
        this.flowIsHoveringSubmit = false;
        this.flowGamePhase = 'checking';
        if (this.dom.flowSubmitContainer) { this.dom.flowSubmitContainer.innerHTML = ''; this.dom.flowSubmitContainer.style.display = 'none'; }
        this._checkFlowAnswers();
      }
    } else {
      if (this.flowIsHoveringSubmit) {
        this.flowIsHoveringSubmit = false;
        const p = document.getElementById('flow-submit-progress');
        if (p) p.style.clipPath = `polygon(50% 50%, 50% 0%, 50% 0%)`;
      }
    }
  }

  _checkFlowAnswers() {
    const q = this.flowCurrentQuestions[this.flowQuestionIndex];
    const steps = q.steps;

    // Build answer array: what origIdx is placed in each slot?
    // flowSlots[i].blockId -> flowBlocks[blockId].origIdx
    let score = 0;
    const results = [];

    steps.forEach((correctStep, slotIdx) => {
      const slot = this.flowSlots[slotIdx];
      let placedBlock = null;
      if (slot.filled && slot.blockId !== null) {
        placedBlock = this.flowBlocks.find(b => b.id === slot.blockId);
      }
      const isCorrect = placedBlock && placedBlock.origIdx === slotIdx;
      if (isCorrect) score += this.flowSettings.score;
      results.push({ slotIdx, isCorrect, block: placedBlock, correctLabel: correctStep.label });
    });

    // Animate results step by step
    let delay = 0;
    results.forEach((res, i) => {
      const stepDuration = res.isCorrect ? 600 : 3000; // show duration
      const stepWait = res.isCorrect ? 1000 : 3400;    // delay before next step

      setTimeout(() => {
        const popup = document.createElement('div');
        popup.className = `fc-result-popup ${res.isCorrect ? 'correct' : 'wrong'}`;
        if (res.isCorrect) {
          popup.textContent = `✅ ข้อ ${res.slotIdx + 1} ถูกต้อง! +${this.flowSettings.score}`;
          this.sound.playTapPositive(3);
        } else {
          popup.innerHTML = `❌ ข้อ ${res.slotIdx + 1} ผิด!<br><span style="font-size:16px;">(ที่ถูกคือ: ${res.correctLabel})</span>`;
          this.miniGameWrongCount++;
          if (this.sound && this.sound.playWrongMiniGame) this.sound.playWrongMiniGame();
          if (this.sound && this.sound.playMinigameWrong) this.sound.playMinigameWrong(this.miniGameWrongCount);
        }
        document.body.appendChild(popup);
        setTimeout(() => {
          popup.style.opacity = '0';
          popup.style.transition = 'opacity 0.4s';
          setTimeout(() => popup.remove(), 400);
        }, stepDuration);
      }, delay);
      
      delay += stepWait;
    });

    // After all results shown, move to next question
    setTimeout(() => {
      this.flowGameScore += score;
      if (this.dom.flowScoreDisplay) this.dom.flowScoreDisplay.textContent = this.flowGameScore;
      if (this.dom.flowScoreLabel) {
        this.dom.flowScoreLabel.textContent = `+${score} คะแนน`;
      }
      this.flowQuestionIndex++;
      setTimeout(() => {
        this.flowGamePhase = 'play';
        this._spawnFlowQuestion();
      }, 800);
    }, delay + 200);
  }

  _endFlowGame() {
    this.flowGameActive = false;
    this.flowGamePhase = 'none';
    this.miniGameWrongCount = 0;
    this._hideAllFlowOverlays();
    if (this.dom.flowPlayHud) this.dom.flowPlayHud.classList.remove('active');
    if (this.dom.flowSubmitContainer) { this.dom.flowSubmitContainer.innerHTML = ''; this.dom.flowSubmitContainer.style.display = 'none'; }
    this.dom.osuPlayfield.innerHTML = '';
    this.game.deactivateFreeze();

    if (this.flowGameScore > 0) {
      this.game.score += this.flowGameScore;
      this._spawnScorePopup(window.innerWidth/2, window.innerHeight/2, {
        score: this.flowGameScore,
        label: `ผังงาน! +${this.flowGameScore}`,
        type: 'positive'
      });
    }
    this.lastRenderedTime = -1;
    this.lastRenderedScore = -1;
  }

  _updateSettingsLabels() {
    if (this.dom.valMarginTop) this.dom.valMarginTop.textContent = this.dom.inputMarginTop.value + 'px';
    if (this.dom.valMarginBottom) this.dom.valMarginBottom.textContent = this.dom.inputMarginBottom.value + 'px';
    if (this.dom.valMarginHorizontal) this.dom.valMarginHorizontal.textContent = this.dom.inputMarginHorizontal.value + 'px';

    if (this.dom.valEffSpeed) this.dom.valEffSpeed.textContent = parseFloat(this.dom.effSpeed.value).toFixed(1) + 'x';
    
    if (this.dom.valHandMaxNum && this.dom.handMaxNum) this.dom.valHandMaxNum.textContent = this.dom.handMaxNum.value + ' มือ';
    if (this.dom.valHandMinDetectConf && this.dom.handMinDetectConf) this.dom.valHandMinDetectConf.textContent = this.dom.handMinDetectConf.value + '%';
    if (this.dom.valHandMinTrackConf && this.dom.handMinTrackConf) this.dom.valHandMinTrackConf.textContent = this.dom.handMinTrackConf.value + '%';
    if (this.dom.valHandOpacity) this.dom.valHandOpacity.textContent = this.dom.handOpacity.value + '%';
    if (this.dom.valHandSize) this.dom.valHandSize.textContent = this.dom.handSize.value + 'px';
    if (this.dom.valHandSens) this.dom.valHandSens.textContent = this.dom.handSens.value + '%';
    if (this.dom.valHandRingOpacity && this.dom.handRingOpacity) this.dom.valHandRingOpacity.textContent = this.dom.handRingOpacity.value + '%';
    
    if (this.dom.valCamBright) this.dom.valCamBright.textContent = this.dom.camBright.value + '%';
    if (this.dom.valCamZoom) this.dom.valCamZoom.textContent = parseFloat(this.dom.camZoom.value).toFixed(2) + 'x';
    if (this.dom.valCamPanX) this.dom.valCamPanX.textContent = this.dom.camPanX.value + 'px';
    if (this.dom.valCamPanY) this.dom.valCamPanY.textContent = this.dom.camPanY.value + 'px';
    if (this.dom.valCamRot) this.dom.valCamRot.textContent = this.dom.camRot.value + '°';

    // Graphics labels
    if (this.dom.valGfxCanvasScale && this.dom.gfxCanvasScale) this.dom.valGfxCanvasScale.textContent = this.dom.gfxCanvasScale.value + '%';
    
    if (this.dom.valGfxCamRes && this.dom.gfxCamRes) {
      const res = this.dom.gfxCamRes.value;
      if (res === '1280') this.dom.valGfxCamRes.textContent = '1280x720';
      else if (res === '640') this.dom.valGfxCamRes.textContent = '640x480';
      else this.dom.valGfxCamRes.textContent = '320x240';
    }
    
    if (this.dom.valGfxDetectFps && this.dom.gfxDetectFps) {
      const fps = this.dom.gfxDetectFps.value;
      if (fps === '16') this.dom.valGfxDetectFps.textContent = '60 FPS';
      else if (fps === '33') this.dom.valGfxDetectFps.textContent = '30 FPS';
      else this.dom.valGfxDetectFps.textContent = '15 FPS';
    }

    if (this.dom.settingsPreviewBox) {
      this.dom.settingsPreviewBox.style.top = this.dom.inputMarginTop.value + 'px';
      this.dom.settingsPreviewBox.style.bottom = this.dom.inputMarginBottom.value + 'px';
      this.dom.settingsPreviewBox.style.left = this.dom.inputMarginHorizontal.value + 'px';
      this.dom.settingsPreviewBox.style.right = this.dom.inputMarginHorizontal.value + 'px';
    }
  }

  // ====== JOURNEY MINIGAME ======

  _startJourneyGame() {
    this.journeyGameActive = true;
    this.journeyLevel = 1;
    this.journeyScore = 0;
    this.dom.osuPlayfield.innerHTML = '';
    this.game._deactivateAll();
    this.game.activateFreeze(999999);

    this.dom.journeyIntroOverlay.classList.add('active');
    this.dom.journeyIntroCountdown.style.display = 'block';
    
    let countdown = 5;
    this.dom.journeyIntroCountdown.textContent = countdown;
    
    const countInt = setInterval(() => {
      countdown--;
      if (countdown > 0) {
        this.dom.journeyIntroCountdown.textContent = countdown;
        this.sound.playTick();
      } else {
        clearInterval(countInt);
        this.dom.journeyIntroOverlay.classList.remove('active');
        this.dom.journeyPlayHud.classList.add('active');
        this.sound.playPositive();
        this._setupJourneyLevel();
      }
    }, 1000);
  }

  _setupJourneyLevel() {
    // Generate Level Data
    const levels = [
      {
        character: 'boy', startX: 0, startY: 0, goalX: 4, goalY: 0, goalImg: 'boy_house.png',
        item: null, itemX: -1, itemY: -1,
        obstacles: [
          {x: 2, y: 0, img: 'dog1.png'}, {x: 1, y: 2, img: 'forest.png'}, {x: 2, y: 2, img: 'box1.png'},
          {x: 4, y: 1, img: 'stone.png'}, {x: 3, y: 2, img: 'box2.png'}
        ],
        steps: 10, instructions: "พา 'กาน' เดินไปบ้านของตัวเอง"
      },
      {
        character: 'girl', startX: 4, startY: 4, goalX: 4, goalY: 0, goalImg: 'boy_house.png',
        item: null, itemX: -1, itemY: -1,
        obstacles: [
          {x: 4, y: 3, img: 'dog1.png'}, {x: 3, y: 1, img: 'box1.png'}, {x: 2, y: 4, img: 'forest.png'},
          {x: 2, y: 1, img: 'box2.png'}, {x: 3, y: 0, img: 'stone.png'}
        ],
        steps: 10, instructions: "พา 'เหมย' เดินไปบ้านของกาน"
      },
      {
        character: 'boy', startX: 0, startY: 4, goalX: 2, goalY: 0, goalImg: 'gilr_house.png',
        item: 'kapow.png', itemX: 2, itemY: 4,
        obstacles: [
          {x: 3, y: 4, img: 'dog2.png'}, {x: 2, y: 2, img: 'box1.png'}, {x: 3, y: 3, img: 'stone.png'},
          {x: 1, y: 0, img: 'forest.png'}, {x: 3, y: 1, img: 'box2.png'}, {x: 0, y: 3, img: 'box1.png'}
        ],
        steps: 10, instructions: "พา 'กาน' ไปเก็บกะเพรา และไปบ้านเหมย"
      },
      {
        character: 'girl', startX: 0, startY: 0, goalX: 4, goalY: 2, goalImg: 'school.png',
        item: 'cake.png', itemX: 0, itemY: 2,
        obstacles: [
          {x: 1, y: 1, img: 'dog1.png'}, {x: 1, y: 4, img: 'box2.png'}, {x: 2, y: 2, img: 'stone.png'},
          {x: 3, y: 1, img: 'forest.png'}, {x: 2, y: 0, img: 'box1.png'}, {x: 4, y: 3, img: 'box2.png'}
        ],
        steps: 10, instructions: "พา 'เหมย' ไปเก็บเค้ก และไปโรงเรียน"
      },
      {
        character: 'boy', startX: 4, startY: 4, goalX: 0, goalY: 0, goalImg: 'school.png',
        item: 'noodle.png', itemX: 4, itemY: 0,
        obstacles: [
          {x: 3, y: 4, img: 'dog2.png'}, {x: 3, y: 2, img: 'box1.png'}, {x: 3, y: 1, img: 'stone.png'},
          {x: 1, y: 0, img: 'box2.png'}, {x: 2, y: 2, img: 'forest.png'}, {x: 1, y: 2, img: 'box1.png'},
          {x: 0, y: 2, img: 'box2.png'}
        ],
        steps: 10, instructions: "พา 'กาน' ไปเก็บก๋วยเตี๋ยว และไปโรงเรียน"
      }
    ];

    if (this.journeyLevel > 5) {
      this._endJourneyGame(this.journeyScore);
      return;
    }

    this.journeyCurrentData = levels[this.journeyLevel - 1];
    this.journeyState = {
      x: this.journeyCurrentData.startX,
      y: this.journeyCurrentData.startY,
      itemCollected: false,
      isAnimating: false,
      answers: []
    };

    // Update UI
    this.dom.journeyLevelCount.textContent = `ด่าน ${this.journeyLevel} / 5`;
    this.dom.journeyInstructionText.textContent = this.journeyCurrentData.instructions;
    
    this._renderJourneyGrid();
    this._renderJourneySlots();
    
    // Setup submit circle
    const startBtn = document.createElement('div');
    startBtn.className = 'journey-start-btn';
    startBtn.innerHTML = `เริ่ม<div class="journey-start-progress" id="journey-start-prog"></div>`;
    this.dom.journeySlotsContainer.appendChild(startBtn);

    this.journeyStartHoldTime = 0;
    this.journeyDeleteHoldTime = 0;
    this.journeyDeleteHoverIdx = -1;
    this.journeyBlocks = [];
    this.journeyLastSpawn = 0;
  }

  _renderJourneyGrid() {
    const grid = this.dom.journeyGrid;
    grid.innerHTML = '';
    const d = this.journeyCurrentData;

    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const cell = document.createElement('div');
        cell.className = 'journey-cell';
        cell.id = `jcell-${x}-${y}`;

        // Goal
        if (x === d.goalX && y === d.goalY) {
          const img = document.createElement('img');
          img.src = `icon/journey/${d.goalImg}`;
          img.className = 'journey-entity';
          cell.appendChild(img);
        }
        // Item
        if (d.item && x === d.itemX && y === d.itemY) {
          const img = document.createElement('img');
          img.src = `icon/journey/${d.item}`;
          img.className = 'journey-entity';
          img.id = 'journey-item-img';
          cell.appendChild(img);
        }
        // Obstacles
        const obs = d.obstacles.find(o => o.x === x && o.y === y);
        if (obs) {
          const img = document.createElement('img');
          img.src = `icon/journey/${obs.img}`;
          img.className = 'journey-entity';
          cell.appendChild(img);
        }
        // Character
        if (x === d.startX && y === d.startY) {
          const img = document.createElement('img');
          img.src = `icon/journey/${d.character}/${d.character}.png`;
          img.className = 'journey-entity journey-character';
          img.id = 'journey-char-img';
          cell.appendChild(img);
        }

        grid.appendChild(cell);
      }
    }
  }

  _renderJourneySlots() {
    const container = this.dom.journeySlotsContainer;
    container.innerHTML = '';
    const numSlots = this.journeyCurrentData.steps <= 5 ? 5 : 10;
    
    for (let i = 0; i < numSlots; i++) {
      const slot = document.createElement('div');
      slot.className = 'journey-slot';
      slot.id = `jslot-${i}`;
      container.appendChild(slot);
    }
  }

  _spawnJourneyBlocks(now) {
    if (now - this.journeyLastSpawn > 3000) {
      this.journeyLastSpawn = now;

      // Remove old journey blocks that are not grabbed and not placed
      document.querySelectorAll('.journey-block').forEach(el => {
        const isGrabbed = this.journeyGrabbedBlock && this.journeyGrabbedBlock.el === el;
        if (!isGrabbed) {
          el.remove();
        }
      });

      this.journeyBlocks = [];
      const dirs = ['up', 'down', 'left', 'right'];

      // Divide right half of viewport into 4 non-overlapping quadrants
      const rx = this.viewportWidth / 2;
      const rw = this.viewportWidth / 2;
      const startY = 120;
      const endY = this.viewportHeight - 220;
      const hY = endY - startY;

      const centers = [
        { x: rx + rw * 0.25, y: startY + hY * 0.25 },
        { x: rx + rw * 0.75, y: startY + hY * 0.25 },
        { x: rx + rw * 0.25, y: startY + hY * 0.75 },
        { x: rx + rw * 0.75, y: startY + hY * 0.75 }
      ];

      // Shuffle centers to randomize positions
      centers.sort(() => Math.random() - 0.5);
      
      dirs.forEach((dir, i) => {
        const block = document.createElement('div');
        block.className = 'journey-block';
        block.innerHTML = `<img src="icon/journey/${dir}.png" />`;
        
        // Add minor random jitter within quadrant
        const jitterX = (Math.random() - 0.5) * 30;
        const jitterY = (Math.random() - 0.5) * 30;
        const x = centers[i].x + jitterX;
        const y = centers[i].y + jitterY;
        
        block.style.left = `${x}px`;
        block.style.top = `${y}px`;
        
        block.dataset.dir = dir;
        block.dataset.id = `jblock-${i}`;
        
        document.body.appendChild(block);
        this.journeyBlocks.push({
          id: block.dataset.id,
          dir: dir,
          el: block,
          x: x,
          y: y,
          grabbed: false,
          placedIndex: -1
        });
      });
    }
  }

  _updateJourneyGame(cursors) {
    if (!this.journeyState || this.journeyState.isAnimating) return;
    
    const now = performance.now();
    this._spawnJourneyBlocks(now);

    const numSlots = this.journeyCurrentData.steps <= 5 ? 5 : 10;
    const slots = document.querySelectorAll('.journey-slot');

    // 1. Check Start button hold (evaluate across ALL cursors)
    let isStartHovered = false;
    const submitBtn = document.querySelector('.journey-start-btn');
    if (submitBtn) {
      const rect = submitBtn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      for (let c of cursors) {
        if (c.active && Math.hypot(c.x - centerX, c.y - centerY) < 50) {
          isStartHovered = true;
          break;
        }
      }
      
      if (isStartHovered) {
        this.journeyStartHoldTime += 16;
        const prog = document.getElementById('journey-start-prog');
        if (prog) {
          const pct = Math.min(100, (this.journeyStartHoldTime / 1000) * 100);
          prog.style.clipPath = `polygon(50% 50%, 50% 0, ${pct > 12.5 ? '100% 0,' : ''} ${pct > 37.5 ? '100% 100%,' : ''} ${pct > 62.5 ? '0 100%,' : ''} ${pct > 87.5 ? '0 0,' : ''} ${this._getPolygonPoint(pct)})`;
        }
        
        if (this.journeyStartHoldTime >= 1000) {
          this.journeyStartHoldTime = 0;
          this._executeJourneyPath();
          return;
        }
      } else {
        if (this.journeyStartHoldTime > 0) {
          this.journeyStartHoldTime = Math.max(0, this.journeyStartHoldTime - 32); // Smooth drop
          const prog = document.getElementById('journey-start-prog');
          if (prog) {
            const pct = Math.min(100, (this.journeyStartHoldTime / 1000) * 100);
            prog.style.clipPath = pct <= 0 ? `polygon(50% 50%, 50% 0, 50% 0, 50% 0, 50% 0, 50% 0, 50% 0)` : `polygon(50% 50%, 50% 0, ${pct > 12.5 ? '100% 0,' : ''} ${pct > 37.5 ? '100% 100%,' : ''} ${pct > 62.5 ? '0 100%,' : ''} ${pct > 87.5 ? '0 0,' : ''} ${this._getPolygonPoint(pct)})`;
          }
        }
      }
    }

    // 2. Check Delete Block hold (3 seconds) outside cursor loop
    let hoveredDeleteIdx = -1;
    for (let i = 0; i < slots.length; i++) {
      if (this.journeyState.answers[i]) {
        const sRect = slots[i].getBoundingClientRect();
        const sx = sRect.left + sRect.width / 2;
        const sy = sRect.top + sRect.height / 2;
        
        let isHovered = false;
        for (let c of cursors) {
          if (c.active && (c.isFist || c.isPinching) && Math.hypot(c.x - sx, c.y - sy) < 45) {
            isHovered = true;
            break;
          }
        }
        
        if (isHovered) {
          hoveredDeleteIdx = i;
          break; // Only one block deleted at a time
        }
      }
    }

    let layoutChanged = false;

    if (hoveredDeleteIdx !== -1) {
      if (this.journeyDeleteHoverIdx !== hoveredDeleteIdx) {
        // Reset old block opacity and glowing effect if we switched
        if (this.journeyDeleteHoverIdx !== -1 && slots[this.journeyDeleteHoverIdx]) {
           const oldImg = slots[this.journeyDeleteHoverIdx].querySelector('img');
           if (oldImg) oldImg.style.opacity = 1;
           const oldTimer = slots[this.journeyDeleteHoverIdx].querySelector('.delete-timer');
           if (oldTimer) oldTimer.remove();
           slots[this.journeyDeleteHoverIdx].classList.remove('deleting');
        }
        this.journeyDeleteHoverIdx = hoveredDeleteIdx;
        this.journeyDeleteHoldTime = 0;
      }
      
      this.journeyDeleteHoldTime += 16;
      
      slots[hoveredDeleteIdx].classList.add('deleting'); // Add red glow

      const img = slots[hoveredDeleteIdx].querySelector('img');
      if (img) {
        const pct = Math.min(100, (this.journeyDeleteHoldTime / 3000) * 100);
        img.style.opacity = 1 - (pct / 100);
      }
      
      // Countdown timer overlay
      let timerDiv = slots[hoveredDeleteIdx].querySelector('.delete-timer');
      if (!timerDiv) {
        timerDiv = document.createElement('div');
        timerDiv.className = 'delete-timer';
        timerDiv.style.position = 'absolute';
        timerDiv.style.top = '50%';
        timerDiv.style.left = '50%';
        timerDiv.style.transform = 'translate(-50%, -50%)';
        timerDiv.style.color = 'red';
        timerDiv.style.fontSize = '32px';
        timerDiv.style.fontWeight = '900';
        timerDiv.style.pointerEvents = 'none';
        timerDiv.style.textShadow = '2px 2px 0 #fff, -2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff, 0px 0px 5px rgba(0,0,0,0.5)';
        timerDiv.style.zIndex = '10'; // ensure it's above the image
        slots[hoveredDeleteIdx].appendChild(timerDiv);
      }
      const remainMs = 3000 - this.journeyDeleteHoldTime;
      timerDiv.textContent = Math.ceil(remainMs / 1000);
      
      if (this.journeyDeleteHoldTime >= 3000) {
        this.journeyState.answers.splice(hoveredDeleteIdx, 1);
        layoutChanged = true;
        this.sound.playTapNegative();
        this.journeyDeleteHoldTime = 0;
        slots[hoveredDeleteIdx].classList.remove('deleting');
        this.journeyDeleteHoverIdx = -1;
      }
    } else {
      if (this.journeyDeleteHoldTime > 0) {
        this.journeyDeleteHoldTime = Math.max(0, this.journeyDeleteHoldTime - 32);
        if (this.journeyDeleteHoverIdx !== -1 && slots[this.journeyDeleteHoverIdx]) {
           const img = slots[this.journeyDeleteHoverIdx].querySelector('img');
           if (img) {
             const pct = Math.min(100, (this.journeyDeleteHoldTime / 3000) * 100);
             img.style.opacity = 1 - (pct / 100);
           }
           const timerDiv = slots[this.journeyDeleteHoverIdx].querySelector('.delete-timer');
           if (this.journeyDeleteHoldTime > 0) {
             if (timerDiv) {
               const remainMs = 3000 - this.journeyDeleteHoldTime;
               timerDiv.textContent = Math.ceil(remainMs / 1000);
             }
           } else {
             if (timerDiv) timerDiv.remove();
             slots[this.journeyDeleteHoverIdx].classList.remove('deleting');
           }
        }
      } else {
        if (this.journeyDeleteHoverIdx !== -1 && slots[this.journeyDeleteHoverIdx]) {
           const timerDiv = slots[this.journeyDeleteHoverIdx].querySelector('.delete-timer');
           if (timerDiv) timerDiv.remove();
           slots[this.journeyDeleteHoverIdx].classList.remove('deleting');
        }
        this.journeyDeleteHoverIdx = -1;
      }
    }

    for (let c of cursors) {
      if (!c.active) continue;

      // 3. Touch/Hover Direction Block to AUTO-FILL the next empty slot
      if (!layoutChanged) {
        for (let b of this.journeyBlocks) {
          if (b.placedIndex !== -1) continue;
          
          const rect = b.el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          
          if (Math.hypot(c.x - cx, c.y - cy) < 55) {
            // Find first empty slot
            let emptySlotIdx = -1;
            for (let i = 0; i < numSlots; i++) {
              if (!this.journeyState.answers[i]) {
                emptySlotIdx = i;
                break;
              }
            }

            if (emptySlotIdx !== -1 && slots[emptySlotIdx]) {
              this.journeyState.answers[emptySlotIdx] = b.dir;
              b.el.remove();
              b.placedIndex = emptySlotIdx;
              layoutChanged = true;
              this.sound.playTick();
              break;
            }
          }
        }
      }
    }

    // Re-sync UI slots with the array
    if (layoutChanged) {
      for (let j = 0; j < slots.length; j++) {
        if (this.journeyState.answers[j]) {
          slots[j].innerHTML = `<img src="icon/journey/${this.journeyState.answers[j]}.png" />`;
          slots[j].classList.add('filled');
        } else {
          slots[j].innerHTML = '';
          slots[j].classList.remove('filled', 'active');
        }
      }
    }
  }

  _getPolygonPoint(pct) {
    if (pct <= 12.5) return `${50 + (pct/12.5)*50}% 0`;
    if (pct <= 37.5) return `100% ${(pct-12.5)/25*100}%`;
    if (pct <= 62.5) return `${100 - (pct-37.5)/25*100}% 100%`;
    if (pct <= 87.5) return `0 ${100 - (pct-62.5)/25*100}%`;
    return `${(pct-87.5)/12.5*50}% 0`;
  }

  async _executeJourneyPath() {
    this.journeyState.isAnimating = true;
    const startBtn = document.querySelector('.journey-start-btn');
    if (startBtn) startBtn.style.display = 'none';
    this.sound.playPositive();
    
    // Clear blocks
    document.querySelectorAll('.journey-block').forEach(el => el.remove());
    this.journeyBlocks = [];
    
    const d = this.journeyCurrentData;
    const charImg = document.getElementById('journey-char-img');
    if (!charImg) return;
    
    // Sequence
    const ans = this.journeyState.answers;
    let currX = d.startX;
    let currY = d.startY;
    let success = false;
    let hitObstacle = false;
    
    for (let i = 0; i < ans.length; i++) {
      if (!ans[i]) continue;
      
      // Update image
      const dirMap = { 'up': 'back', 'down': 'walk', 'left': 'left', 'right': 'right' };
      charImg.src = `icon/journey/${d.character}/${d.character}_${dirMap[ans[i]]}.png`;
      
      // Move
      if (ans[i] === 'up') currY--;
      else if (ans[i] === 'down') currY++;
      else if (ans[i] === 'left') currX--;
      else if (ans[i] === 'right') currX++;
      
      // Bounds check
      if (currX < 0 || currX > 4 || currY < 0 || currY > 4) {
        hitObstacle = true;
        break;
      }
      
      // Animate move to cell
      const targetCell = document.getElementById(`jcell-${currX}-${currY}`);
      targetCell.appendChild(charImg);
      this.sound.playTick();
      
      await new Promise(r => setTimeout(r, 600));
      
      // Obstacle check
      const isObstacle = d.obstacles.some(o => o.x === currX && o.y === currY);
      if (isObstacle) {
        hitObstacle = true;
        break;
      }
      
      // Item check
      if (d.item && currX === d.itemX && currY === d.itemY && !this.journeyState.itemCollected) {
        this.journeyState.itemCollected = true;
        const itemImg = document.getElementById('journey-item-img');
        if (itemImg) itemImg.remove();
        this.sound.playPositive(); // Item sound
        await new Promise(r => setTimeout(r, 400));
      }
      
      // Goal check
      if (currX === d.goalX && currY === d.goalY) {
        if (!d.item || this.journeyState.itemCollected) {
          success = true;
          break;
        } else {
          // Reached goal but didn't get item
          hitObstacle = true;
          break;
        }
      }
    }
    
    if (success) {
      charImg.src = `icon/journey/${d.character}/${d.character}_fun.png`;
      this.sound.playPositive();
      const sc = parseInt(this.dom.journeyScore?.value || 20);
      this.journeyScore += sc;
      this.dom.journeyScoreDisplay.textContent = this.journeyScore;
      
      this._spawnScorePopup(window.innerWidth/2, window.innerHeight/2, { type: 'positive', score: 3, label: `🎉 ผ่านด่านที่ ${this.journeyLevel}! (+${sc} คะแนน)` });
      
      await new Promise(r => setTimeout(r, 2000));
      this.journeyLevel++;
      this._setupJourneyLevel();
    } else {
      charImg.src = `icon/journey/${d.character}/${d.character}_sad.png`;
      this.sound.playComboFail5();
      
      // Popup "ไปไม่ถึงเส้นทาง"
      this._spawnScorePopup(window.innerWidth/2, window.innerHeight/2, { type: 'negative', score: 0, label: "ไปไม่ถึงเส้นทาง" });
      
      await new Promise(r => setTimeout(r, 2000));
      this.journeyLevel++;
      this._setupJourneyLevel();
    }
  }

  _endJourneyGame(score) {
    this.journeyGameActive = false;
    this.dom.journeyPlayHud.classList.remove('active');
    this.game.deactivateFreeze();
    
    // Clear blocks
    document.querySelectorAll('.journey-block').forEach(el => el.remove());
    
    if (this.isTestMode) {
      this.showScreen('test');
      this.dom.btnExitTestGame.classList.add('hidden');
    } else {
      this.game.addScore(score);
    }
  }

  async _startCameraPreview(forceRestart = false) {
    // Populate devices
    if(this.dom.cameraSelect && this.dom.cameraSelect.options.length <= 1) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        this.dom.cameraSelect.innerHTML = '';
        videoDevices.forEach((d, i) => {
          const opt = document.createElement('option');
          opt.value = d.deviceId;
          opt.textContent = d.label || `Camera ${i + 1}`;
          opt.classList.add('text-black');
          this.dom.cameraSelect.appendChild(opt);
        });
        // Select saved
        const s = JSON.parse(localStorage.getItem('osu_settings') || '{}');
        if(s.camera && s.camera.deviceId) {
          this.dom.cameraSelect.value = s.camera.deviceId;
        }
      } catch(e) { console.warn("Failed to enum devices", e); }
    }

    if(this.cameraPreviewFrameId) cancelAnimationFrame(this.cameraPreviewFrameId);

    const deviceId = this.dom.cameraSelect?.value;
    
    if(!this.camera.isRunning() || forceRestart) {
      if(this.camera.isRunning()) this.camera.stop();
      await this.camera.start(this.dom.cameraVideo, false, deviceId);
    }

    const cvs = this.dom.cameraPreviewCanvas;
    if(!cvs) return;
    const ctx = cvs.getContext('2d');
    
    const loop = () => {
      if(this.currentScreen !== 'settings-camera') return;
      
      const dpr = window.devicePixelRatio > 1 ? 1.5 : 1;
      const targetW = Math.floor(cvs.clientWidth * dpr);
      const targetH = Math.floor(cvs.clientHeight * dpr);
      if (cvs.width !== targetW || cvs.height !== targetH) {
        cvs.width = targetW;
        cvs.height = targetH;
      }
      
      ctx.clearRect(0,0, cvs.width, cvs.height);
      this.camera.drawToCanvas(ctx, cvs);
      
      this.cameraPreviewFrameId = requestAnimationFrame(loop);
    };
    this.cameraPreviewFrameId = requestAnimationFrame(loop);
  }

  _stopCameraPreview() {
    if(this.cameraPreviewFrameId) cancelAnimationFrame(this.cameraPreviewFrameId);
    if(this.camera.isRunning() && this.currentScreen !== 'game' && this.currentScreen !== 'calibration') {
      this.camera.stop();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
