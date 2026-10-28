import { connectRenderer, demoHandler } from './renderer.js';
const status = document.querySelector('#status'), config = document.querySelector('#config');
let client;
const settings = await (await fetch('./relay-config.json')).json();
document.querySelector('#connect').onclick = async () => { try {
    client?.close();
    status.textContent = 'Connecting…';
    const url = new URL(settings.wsEndpoint, location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    client = await connectRenderer({ url: url.href, authorization: localStorage.getItem('relay.authorization') ?? undefined, handler: demoHandler, onCredentials: m => localStorage.setItem('relay.authorization', m.authorization), onClose: () => status.textContent = 'Disconnected' });
    config.textContent = JSON.stringify({ url: new URL(settings.forwardPrefix, location.href).href, headers: { Authorization: client.authorization }, uuid: client.uuid }, null, 2);
    status.textContent = 'Ready: /echo, /bytes, /echo-body, /sse';
}
catch (e) {
    status.textContent = e.message;
} };
document.querySelector('#clear').onclick = () => { client?.close(); localStorage.removeItem('relay.authorization'); config.textContent = ''; status.textContent = 'Credentials cleared locally (not revoked).'; };
