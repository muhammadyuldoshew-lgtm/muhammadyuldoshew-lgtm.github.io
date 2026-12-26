// Mikrofondan kelgan xom ovozni sahifaga uzatadi
registerProcessor("mic", class extends AudioWorkletProcessor {
  process(inp) { const c = inp[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; }
});
