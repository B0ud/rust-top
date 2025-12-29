import { h, render } from "https://esm.sh/preact@10.20.1";
import { useState, useEffect } from "https://esm.sh/preact@10.20.1/hooks";
import htm from "https://esm.sh/htm@3.1.1";

const html = htm.bind(h);

function Cpus({ cpus }) {
  return html`
    <div class="panel">
      <h2>CPU Usage</h2>
      ${cpus.map((cpu) => {
    return html`<div class="bar">
          <div class="bar-inner" style="width: ${cpu}%"></div>
          <label>${cpu.toFixed(2)}%</label>
        </div>`;
  })}
    </div>
  `;
}

function Memory({ memory }) {
  if (!memory) return html`<div class="panel"><h2>Memory Usage</h2><p>Loading...</p></div>`;

  return html`
    <div class="panel">
      <h2>Memory Usage</h2>
      <div class="memory-stats">
        <div class="stat-row">
            <span class="stat-label">Total:</span>
            <span class="stat-value">${memory.totalMemory} MB</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Used:</span>
            <span class="stat-value">${memory.usedMemory} MB</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Free:</span>
            <span class="stat-value">${memory.freeMemory} MB</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Available:</span>
            <span class="stat-value">${memory.availableMemory} MB</span>
        </div>
        <div class="bar" style="margin-top: 1rem;">
            <div class="bar-inner" style="width: ${(memory.usedMemory / memory.totalMemory) * 100}%"></div>
            <label>${((memory.usedMemory / memory.totalMemory) * 100).toFixed(2)}% Used</label>
        </div>
      </div>
    </div>
  `;
}

function Dashboard() {
  const [cpus, setCpus] = useState([]);
  const [memory, setMemory] = useState(null);

  useEffect(() => {
    let url = new URL("/realtime/cpus", window.location.href);
    url.protocol = url.protocol.replace("http", "ws");

    const ws = new WebSocket(url.href);
    ws.onmessage = (ev) => {
      let json = JSON.parse(ev.data);
      setCpus(json);
    };

    return () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    const eventSource = new EventSource('/realtime/memory');

    eventSource.onmessage = (event) => {
      if (event.data !== 'ping') {
        let json = JSON.parse(event.data);
        setMemory(json);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return html`
    <div class="dashboard">
        <${Cpus} cpus=${cpus} />
        <${Memory} memory=${memory} />
    </div>
  `;
}

render(html`<${Dashboard} />`, document.getElementById("app"));