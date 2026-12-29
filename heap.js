// Watches how much memory the label reader holds, so the app can restart it before the phone objects.
const heaps = [], RealMemory = WebAssembly.Memory;
WebAssembly.Memory = function (d) { const m = new RealMemory(d); heaps.push(m); return m; };
WebAssembly.Memory.prototype = RealMemory.prototype;
export const heapMB = () => Math.round(heaps.reduce((a, m) => a + m.buffer.byteLength, 0) / 1048576);
