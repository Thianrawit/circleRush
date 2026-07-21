/* ============================================
   OSU Game Logic - Circles, Scoring, Timer
   ============================================ */

export class OsuGame {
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
