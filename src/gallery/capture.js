// Bash keeps one capture handler for a page, and this page has several canvases: whichever is showing answers.
const all = []; let set = false;
export function onCapture(showing, draw) { all.push([showing, draw]); if (!set) { set = true; window.bash?.preview?.onCapture?.(async (o) => { const h = all.find(([on]) => on()); if (h) await h[1](o); else o.capture(); }); } return () => { const i = all.findIndex((h) => h[1] === draw); if (i >= 0) all.splice(i, 1); }; }
