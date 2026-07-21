/* ============================================
   Camera Manager - getUserMedia Wrapper
   ============================================ */

export class CameraManager {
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
