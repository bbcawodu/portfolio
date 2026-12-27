/** Minimal strictly typed fake DOM element and global browser harness for controller & state unit tests. */

export class FakeElement extends EventTarget {
  readonly tagName: string;
  readonly children: FakeElement[] = [];
  readonly attributes = new Map<string, string>();
  readonly dataset: Record<string, string> = {};
  readonly styleProps = new Map<string, string>();
  readonly classes = new Set<string>();
  parentElement: FakeElement | null = null;
  hidden = false;
  disabled = false;
  tabIndex = 0;
  open = false;
  value = '';
  textContent = '';
  innerHTML = '';
  alt = '';
  complete = true;
  naturalWidth = 100;
  isContentEditable = false;
  focusCount = 0;
  rect = { left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 };
  bbox = { x: 0, y: 0, width: 120, height: 40 };

  readonly classList = {
    add: (...names: string[]) => names.forEach((n) => this.classes.add(n)),
    remove: (...names: string[]) => names.forEach((n) => this.classes.delete(n)),
    contains: (name: string) => this.classes.has(name),
    toggle: (name: string, force?: boolean) => {
      const next = force ?? !this.classes.has(name);
      if (next) this.classes.add(name);
      else this.classes.delete(name);
      return next;
    },
  };

  readonly style = {
    setProperty: (k: string, v: string) => void this.styleProps.set(k, v),
  };

  constructor(tag = 'div', id = '', attrs: Record<string, string> = {}) {
    super();
    this.tagName = tag.toUpperCase();
    if (id) this.attributes.set('id', id);
    for (const [k, v] of Object.entries(attrs)) this.setAttribute(k, v);
  }

  get id(): string { return this.attributes.get('id') ?? ''; }
  setAttribute(k: string, v: string): void {
    this.attributes.set(k, v);
    if (k.startsWith('data-')) {
      const camel = k.slice(5).replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      this.dataset[camel] = v;
    }
    if (k === 'class') v.split(/\s+/).filter(Boolean).forEach((c) => this.classes.add(c));
  }
  getAttribute(k: string): string | null { return this.attributes.get(k) ?? null; }
  hasAttribute(k: string): boolean { return this.attributes.has(k); }
  appendChild<T extends FakeElement>(child: T): T {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }
  contains(node: EventTarget | null): boolean {
    if (node === this) return true;
    return this.children.some((c) => c.contains(node));
  }
  focus(): void { this.focusCount += 1; }
  click(): void { this.dispatchEvent(new Event('click', { bubbles: true, cancelable: true })); }
  animate(): Record<string, unknown> { return {}; }
  insertAdjacentHTML(_pos: string, html: string): void { this.innerHTML += html; }
  getBoundingClientRect(): typeof this.rect { return this.rect; }
  getBBox(): typeof this.bbox { return this.bbox; }

  private matchesOne(part: string): boolean {
    const s = part.trim();
    if (!s) return false;
    if (s === '*') return true;
    const attrMatch = /^([^[\]]+)?\[([^=\]]+)(?:="([^"]*)")?\]$/i.exec(s);
    if (attrMatch) {
      const [, prefix, attr, val] = attrMatch;
      if (prefix && !this.matchesOne(prefix)) return false;
      const cur = this.attributes.get(attr ?? '');
      return val === undefined ? cur !== undefined : cur === val;
    }
    if (s.startsWith('#')) return this.id === s.slice(1);
    if (s.startsWith('.')) return this.classes.has(s.slice(1));
    const dotSplit = s.split('.');
    if (dotSplit.length > 1) {
      const [head, cls] = dotSplit;
      const headOk = !head || this.tagName.toLowerCase() === head.toLowerCase();
      return headOk && Boolean(cls && this.classes.has(cls));
    }
    return this.tagName.toLowerCase() === s.toLowerCase();
  }

  matches(selector: string): boolean {
    return selector.split(',').some((p) => {
      const tokens = p.trim().split(/\s+/);
      const last = tokens[tokens.length - 1] ?? '';
      if (!this.matchesOne(last)) return false;
      if (tokens.length < 2) return true;
      const ancestorSel = tokens[tokens.length - 2] ?? '';
      let cur = this.parentElement;
      while (cur) {
        if (cur.matchesOne(ancestorSel)) return true;
        cur = cur.parentElement;
      }
      return false;
    });
  }
  closest(selector: string): FakeElement | null {
    let cur: FakeElement | null = this;
    while (cur) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  querySelectorAll(selector: string): FakeElement[] {
    const out: FakeElement[] = [];
    const walk = (el: FakeElement): void => {
      for (const ch of el.children) {
        if (ch.matches(selector)) out.push(ch);
        walk(ch);
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

/** Installs temporary browser globals for controller tests and returns a cleanup callback. */
export function installFakeBrowserGlobals(href = 'https://bradleyawodu.com/'): {
  rootEl: FakeElement;
  docEl: FakeElement;
  restore: () => void;
} {
  const rootEl = new FakeElement('div', 'app');
  const docEl = new FakeElement('html');
  docEl.appendChild(rootEl);

  const saved = new Map<string, PropertyDescriptor | undefined>();
  const setGlobal = (key: string, val: unknown): void => {
    if (!saved.has(key)) saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value: val, configurable: true, writable: true });
  };

  const url = new URL(href);
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  const historyState: {
    state: unknown;
    pushState: (data: unknown, unused: string, next?: string | URL | null) => void;
    replaceState: (data: unknown, unused: string, next?: string | URL | null) => void;
  } = {
    state: null,
    pushState: (data: unknown, _unused: string, next?: string | URL | null) => {
      historyState.state = data;
      if (next !== undefined && next !== null) url.href = new URL(String(next), url.origin).href;
    },
    replaceState: (data: unknown, _unused: string, next?: string | URL | null) => {
      historyState.state = data;
      if (next !== undefined && next !== null) url.href = new URL(String(next), url.origin).href;
    },
  };
  const win = new EventTarget();
  Object.assign(win, {
    innerWidth: 1280,
    location: url,
    history: historyState,
    localStorage: fakeStorage,
    sessionStorage: fakeStorage,
    matchMedia: () => ({ matches: false }),
    scrollTo: () => {},
  });

  setGlobal('HTMLElement', FakeElement);
  setGlobal('HTMLButtonElement', FakeElement);
  setGlobal('HTMLAnchorElement', FakeElement);
  setGlobal('HTMLInputElement', FakeElement);
  setGlobal('HTMLDetailsElement', FakeElement);
  setGlobal('HTMLImageElement', FakeElement);
  setGlobal('SVGElement', class FakeSvg extends FakeElement {});
  setGlobal('KeyboardEvent', class FakeKb extends Event { key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean; constructor(t: string, i: { key?: string; shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean } = {}) { super(t); this.key = i.key ?? ''; this.shiftKey = Boolean(i.shiftKey); this.ctrlKey = Boolean(i.ctrlKey); this.metaKey = Boolean(i.metaKey); this.altKey = Boolean(i.altKey); } });
  setGlobal('ResizeObserver', class FakeRO { observe(): void {} disconnect(): void {} });
  setGlobal('window', win);
  setGlobal('location', url);
  setGlobal('localStorage', fakeStorage);
  setGlobal('sessionStorage', fakeStorage);
  setGlobal('history', historyState);
  setGlobal('document', { documentElement: docEl, body: rootEl, activeElement: null, querySelectorAll: (s: string) => docEl.querySelectorAll(s), createElement: (t: string) => new FakeElement(t) });
  setGlobal('getComputedStyle', () => ({ display: 'block', visibility: 'visible', overflowX: 'visible', opacity: '1' }));

  return {
    rootEl,
    docEl,
    restore: () => {
      for (const [k, desc] of saved) {
        if (desc) Object.defineProperty(globalThis, k, desc);
        else Reflect.deleteProperty(globalThis, k);
      }
    },
  };
}
