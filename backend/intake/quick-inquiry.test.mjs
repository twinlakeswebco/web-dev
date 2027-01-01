import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { webcrypto, randomUUID } from 'node:crypto';

const script = readFileSync(new URL('../../scripts/quick-inquiry.js', import.meta.url), 'utf8');
const spanishScript = readFileSync(new URL('../../es/scripts/quick-inquiry.js', import.meta.url), 'utf8');
const analytics = readFileSync(new URL('../../scripts/analytics.js', import.meta.url), 'utf8');
assert.equal(spanishScript, script);

function harness(lang, failFirst = false) {
  const element = (extra = {}) => ({ value: '', listeners: {}, addEventListener(event, callback) { this.listeners[event] = callback; }, ...extra });
  const options = [{ value: '', dataset: {} }, { value: 'The Boat Ramp', dataset: { package: 'boat-ramp' } }];
  const gate = { disabled: true }, fallback = { hidden: false }, calls = [], tracked = [], stored = new Map(), windowListeners = {};
  const nodes = {
    'quick-form': element({querySelector(selector) { return selector === '[data-intake-gate]' ? gate : null; }, reset() { nodes.package.value = ''; }}),
    'submit-btn': element(), 'status-banner': element(), 'status-title': element(), 'status-message': element(),
    package: element({options}), 'site-language': element(), 'company_website': element(),
    name: element({value: 'QA Example'}), email: element({value: 'qa@example.test'}),
    business: element({value: 'QA Business'}), project: element({value: 'Fake test inquiry'}), budget: element({value: '500'}),
  };
  Object.defineProperty(nodes.package, 'selectedOptions', {get() { return [options.find(option => option.value === this.value)]; }});
  const link = element({dataset: {package: 'boat-ramp'}});
  let turnstile;
  const window = {
    addEventListener(event, callback) { windowListeners[event] = callback; },
    dispatchEvent(event) { windowListeners[event.type]?.(event); },
    gtag(...args) { tracked.push(args); },
    turnstile: {render(_, config) { turnstile = config; config.callback('fake-token'); return 1; }, reset() { turnstile.callback('fake-token'); }},
  };
  const document = {
    documentElement: {lang}, getElementById: id => nodes[id] || null, querySelectorAll: () => [link],
    querySelector: () => fallback, addEventListener() {}, createElement: () => element(),
    head: {appendChild(scriptNode) { nodes[scriptNode.id] = scriptNode; window.onQuickTurnstileReady(); }},
  };
  const context = { window, document, URLSearchParams, TextEncoder, location: {search: '?package=boat-ramp&site-language=both'},
    sessionStorage: {getItem: k => stored.get(k) || null, setItem: (k,v) => stored.set(k,v), removeItem: k => stored.delete(k)},
    crypto: {subtle: webcrypto.subtle, randomUUID}, AbortSignal: {timeout: () => null},
    CustomEvent: class { constructor(type, {detail}) { this.type = type; this.detail = detail; } },
    fetch: async (url, options) => {
      calls.push({url, body: JSON.parse(options.body)});
      if (failFirst && calls.length === 1) throw Error('Offline');
      return {ok: true, json: async () => url.endsWith('/start') ? {success:true, token:'fake', completed:false} : {success:true, completed:true}};
    },
  };
  vm.runInNewContext(script, context);
  vm.runInNewContext(analytics, context);
  return { nodes, gate, fallback, calls, tracked, stored, submit: () => nodes['quick-form'].listeners.submit({preventDefault(){}}), focus: () => nodes['quick-form'].listeners.focusin() };
}

for (const lang of ['en', 'es']) {
  test(lang + ' quick inquiry carries selected package, site language and locale', async () => {
    const h = harness(lang);
    assert.equal(h.gate.disabled, false);
    assert.equal(h.fallback.hidden, true);
    assert.equal(h.nodes.package.value, 'The Boat Ramp');
    assert.equal(h.nodes['site-language'].value, 'both');
    h.focus();
    await h.submit();
    assert.equal(h.calls.length, 2);
    const f = h.calls[0].body.fields;
    assert.equal(f.business, lang === 'es' ? '[ES] QA Business' : 'QA Business');
    assert.match(f.primary_purpose, /The Boat Ramp.*English and Spanish/);
    assert.equal(h.tracked[0][1], 'generate_lead');
    assert.equal(h.tracked[0][2].page_language, lang);
    assert.equal(h.stored.size, 0);
  });

  test(lang + ' retry stores no plaintext lead data and reuses submission ID', async () => {
    const h = harness(lang, true);
    h.focus();
    await h.submit();
    assert.equal(h.calls.length, 1);
    const saved = JSON.parse(h.stored.get('twinLakesQuickInquiryV2'));
    assert.match(saved.key, /^[a-f0-9]{64}$/);
    assert.equal(saved.id, h.calls[0].body.submissionId);
    assert.doesNotMatch(JSON.stringify(saved), /QA Business|qa@example.test|Fake test inquiry/);
    assert.equal(h.tracked.length, 0);
    await h.submit();
    assert.equal(h.calls[1].body.submissionId, saved.id);
    assert.equal(h.stored.size, 0);
    assert.equal(h.tracked.length, 1);
  });
}
