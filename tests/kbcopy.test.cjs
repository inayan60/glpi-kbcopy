const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../kbcopy/public/js/kbcopy.js'), 'utf8');
function fixture({secure = true, reject = false, fallback = true, editing = false, code = true} = {}) {
    const bodyChildren = [], frames = [], timers = [];
    const box = {top: 20, bottom: 200, left: 20, right: 400};
    const text = 'printf "<example>"\n  exit 0\n';
    const pre = {textContent: text, parentElement: null, querySelector: () => code ? {textContent: text} : null,
        getBoundingClientRect: () => box, getClientRects: () => [box]};
    let editable = editing, present = true, copied = null, observer;
    const classes = new Set();
    const host = {matches: () => editable, querySelector: () => null, querySelectorAll: () => [pre],
        classList: {contains: x => classes.has(x), toggle: (x, yes) => yes ? classes.add(x) : classes.delete(x)}};
    const body = {append: x => bodyChildren.push(x)};
    const document = {readyState: 'complete', body, addEventListener() {}, querySelectorAll: () => present ? [host] : [],
        execCommand: () => fallback,
        createElement: tag => ({tag, style: {}, offsetWidth: 70, events: {}, setAttribute() {},
            addEventListener(name, fn) {this.events[name] = fn;}, select() {}, focus() {},
            remove() {const i = bodyChildren.indexOf(this); if (i >= 0) bodyChildren.splice(i, 1);}})};
    const window = {isSecureContext: secure, addEventListener() {}};
    const context = vm.createContext({document, window, navigator: {clipboard: {writeText: async s => {if (reject) throw Error('denied'); copied = s;}}},
        Map, Set, innerHeight: 800, innerWidth: 1000, getComputedStyle: () => ({overflowX: 'visible', overflowY: 'visible'}),
        requestAnimationFrame: fn => {frames.push(fn); return frames.length;},
        MutationObserver: class {constructor(fn) {observer = fn;} observe() {}},
        setTimeout: fn => {timers.push(fn); return timers.length;}, clearTimeout() {}});
    function flush() {while (frames.length) frames.shift()();}
    vm.runInContext(source, context); flush();
    return {bodyChildren, pre, box, host, text, classes, context, timers, flush,
        get copied() {return copied;},
        update(opts) {if ('editing' in opts) editable = opts.editing; if ('present' in opts) present = opts.present; observer(); flush();}};
}
test('copia texto literal via Clipboard API sem alterar artigo', async () => {
    const f = fixture(), button = f.bodyChildren[0];
    await button.events.click();
    assert.equal(f.copied, f.text); assert.equal(button.textContent, 'Copiado!');
    assert.equal(f.pre.textContent, f.text); assert.ok(f.classes.has('kbcopy-reading'));
    f.timers[0](); assert.equal(button.textContent, 'Copiar');
});
test('fallback usa textarea temporária e remove após copiar', async () => {
    const f = fixture({secure: false}); await f.bodyChildren[0].events.click();
    assert.equal(f.bodyChildren.length, 1); assert.equal(f.bodyChildren[0].textContent, 'Copiado!');
});
test('negação da Clipboard API apresenta falha', async () => {
    const f = fixture({reject: true}); await f.bodyChildren[0].events.click();
    assert.equal(f.bodyChildren[0].textContent, 'Falha ao copiar');
});
test('falha no fallback remove textarea mesmo assim', async () => {
    const f = fixture({secure: false, fallback: false}); await f.bodyChildren[0].events.click();
    assert.equal(f.bodyChildren.length, 1); assert.equal(f.bodyChildren[0].textContent, 'Falha ao copiar');
});
test('sem code copia diretamente o pre', async () => {
    const f = fixture({code: false}); await f.bodyChildren[0].events.click(); assert.equal(f.copied, f.text);
});
test('editor não recebe botão; alternância e remoção limpam botões', () => {
    const f = fixture({editing: true}); assert.equal(f.bodyChildren.length, 0);
    f.update({editing: false}); assert.equal(f.bodyChildren.length, 1);
    f.update({editing: true}); assert.equal(f.bodyChildren.length, 0);
    f.update({editing: false}); f.update({present: false}); assert.equal(f.bodyChildren.length, 0);
});
test('inicialização repetida não duplica botão', () => {
    const f = fixture(); vm.runInContext(source, f.context); f.flush(); assert.equal(f.bodyChildren.length, 1);
    f.update({}); assert.equal(f.bodyChildren.length, 1);
});
test('bloco fora da área visível esconde botão', () => {
    const f = fixture(); assert.equal(f.bodyChildren[0].hidden, false);
    f.box.top = -20; f.update({}); assert.equal(f.bodyChildren[0].hidden, true);
});
