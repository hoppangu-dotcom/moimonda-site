// 시험용 간이 그리기 도구 (실제 support.js 대신)
window.DCLogic = class { constructor(){ this.state = {}; this.props = {}; } setState(p){ Object.assign(this.state, typeof p==='function'?p(this.state):p); window.__dcRender(); } };
window.__dcErrors = [];
window.addEventListener('error', e => window.__dcErrors.push(String(e.message)));
document.addEventListener('DOMContentLoaded', () => {
  const xdc = document.querySelector('x-dc');
  const tpl = document.createElement('template'); tpl.innerHTML = xdc.innerHTML;
  const helmet = tpl.content.querySelector('helmet');
  if (helmet) { [...helmet.childNodes].forEach(n => document.head.appendChild(n.cloneNode(true))); helmet.remove(); }
  const src = document.querySelector('script[data-dc-script]').textContent;
  const Cls = new Function(src + '\n;return Component;')();
  const comp = new Cls();
  if (comp.componentDidMount) setTimeout(()=>comp.componentDidMount(),0);
  const host = document.createElement('div'); xdc.replaceWith(host);
  const get = (scope, path) => path.split('.').reduce((o,k)=> o==null?undefined:o[k], scope);
  const missing = new Set();
  const sub = (s, scope) => s.replace(/\{\{\s*([^}]*?)\s*\}\}/g, (m,p) => { if (!/^[\w$.]+$/.test(p)) { if (/^(true|false|\d+)$/.test(p)) return p; window.__dcErrors.push('식 사용: '+p); return ''; } const v=get(scope,p); if (v===undefined) missing.add(p); return v==null?'':v; });
  function render(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(sub(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const m = node.getAttribute('list').match(/\{\{\s*([\w$.]+)\s*\}\}/); const list = m ? get(scope, m[1]) : null; const as = node.getAttribute('as');
      if (!Array.isArray(list)) { missing.add('목록:'+(m&&m[1])); return; }
      list.forEach((it,i) => { const s = Object.assign(Object.create(scope), {[as]: it, index: i}); node.childNodes.forEach(c => render(c, s, out)); });
      return;
    }
    if (tag === 'sc-if') {
      const m = node.getAttribute('value').match(/\{\{\s*([\w$.!]+)\s*\}\}/); const v = m ? get(scope, m[1]) : false;
      if (v) node.childNodes.forEach(c => render(c, scope, out)); return;
    }
    if (tag === 'template') { return; }
    const el = document.createElementNS(node.namespaceURI, node.localName);
    for (const a of node.attributes) {
      if (/^on[A-Z]/.test(a.name) || /^on[a-z]+$/.test(a.name) && a.value.includes('{{')) {
        const m = a.value.match(/\{\{\s*([\w$.]+)\s*\}\}/); const fn = m && get(scope, m[1]);
        if (typeof fn === 'function') el.addEventListener(a.name.slice(2).toLowerCase(), fn); else missing.add('함수:'+(m&&m[1]));
      } else el.setAttribute(a.name, sub(a.value, scope));
    }
    node.childNodes.forEach(c => render(c, scope, el));
    out.appendChild(el);
  }
  window.__dcRender = () => {
    try { const vals = comp.renderVals(); const frag = document.createDocumentFragment(); tpl.content.childNodes.forEach(c => render(c, vals, frag)); host.replaceChildren(frag); }
    catch (e) { window.__dcErrors.push('그리기 오류: '+e.message); }
    window.__dcMissing = [...missing];
  };
  window.__dcRender();
});
