// How finely to draw. Everything is as sharp as the screen allows while it can keep up. If turning a piece stutters, it is
// drawn a little coarser while the hand is on it, and goes back to sharp the moment it is let go.
export class Crisp {
  constructor(budget, most = 3) { this.budget = budget; this.most = most; this.ease = 1; this.slow = 0; this.last = 0; this.moving = false; }
  ratio(w, h) { return Math.min(devicePixelRatio || 1, this.most, Math.sqrt(this.budget / Math.max(1, w * h))) * (this.moving ? this.ease : 1); }
  /** Call once a frame. True when the sharpness has just changed and the picture should be drawn again. */
  watch(t, moving) { const gap = t - this.last; this.last = t; moving = !!moving; if (moving !== this.moving) { this.moving = moving; this.slow = 0; return this.ease < 1; }
    if (!moving || gap > 400) return false; this.slow = Math.max(0, this.slow + (gap > 24 ? 1 : -0.5)); if (this.slow < 8 || this.ease < 0.5) return false; this.slow = 0; this.ease *= 0.78; return true; }
}
