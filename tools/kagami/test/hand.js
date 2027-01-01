// 試験の手。スマホの大きさでは本物の指（タッチ）、パソコンの大きさではマウスで、押す・なぞる・離す
module.exports = async (p, touch) => {
  if (!touch) return { press: s => p.click(s), at: q => p.mouse.click(...q), up: () => p.mouse.up(), line: async (a, pts) => { await p.mouse.move(...a); await p.mouse.down(); for (const q of pts) await p.mouse.move(q[0], q[1], { steps: 4 }); } };
  const c = await p.context().newCDPSession(p), T = (type, q) => c.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  return { press: async s => { await p.locator(s).tap(); await p.waitForTimeout(20); }, at: async q => { await p.touchscreen.tap(...q); await p.waitForTimeout(20); }, up: () => T('touchEnd'), line: async (a, pts) => { await T('touchStart', a); let z = a; for (const q of pts) { for (let k = 1; k <= 4; k++) await T('touchMove', [z[0] + (q[0] - z[0]) * k / 4, z[1] + (q[1] - z[1]) * k / 4]); z = q; } } };
};
