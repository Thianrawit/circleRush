/* ============================================
   Hand Tracker - MediaPipe (Dual Hand Support)
   ============================================ */

export class HandTracker {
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
        const minDetect = (parseInt(handSettings.minDetectionConfidence ?? 50)) / 100;
        const minTrack = (parseInt(handSettings.minTrackingConfidence ?? 50)) / 100;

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
      const minDetect = (parseInt(this.settings?.minDetectionConfidence ?? 50)) / 100;
      const minTrack = (parseInt(this.settings?.minTrackingConfidence ?? 50)) / 100;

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
        const minDetect = (parseInt(this.settings?.minDetectionConfidence ?? 50)) / 100;
        const minTrack = (parseInt(this.settings?.minTrackingConfidence ?? 50)) / 100;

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
