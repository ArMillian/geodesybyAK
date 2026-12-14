// Follow camera input at the same rate on high- and low-refresh displays.
window.GeoMotion = {
  quality:'auto',
  speed:1,
  get viewingPhoto(){const d=document.getElementById('dialog');return d.open&&d.dataset.kind==='photos';},
  dpr(){
    const scale={low:.72,medium:1,high:1.55,auto:1}[this.quality];
    return Math.min(2,(devicePixelRatio||1)*scale,this.quality==='auto'?1.55:2);
  },
  follow(pose, target, seconds, immediate) {
    const blend = immediate ? 1 : -Math.expm1(-20 * seconds);
    let changed = false;
    for (const key of Object.keys(target)) {
      const end = target[key];
      if (pose[key] === end) continue;
      let delta = end - pose[key];
      if (key === 'yaw') delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      pose[key] = !Number.isFinite(delta) || blend === 1 || Math.abs(delta) < .0001
        ? end : pose[key] + delta * blend;
      changed = true;
    }
    return changed;
  }
};
