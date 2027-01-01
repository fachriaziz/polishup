// Serialized into the managed document. Only the session controller can restore a comparison.
export function createVerification(saved) {
  let snapshot = saved ? JSON.parse(saved) : null;
  let live = [];
  let reloaded = !!saved;
  const viewport = () => ({
    width:innerWidth, height:innerHeight, dpr:devicePixelRatio, zoom:window.visualViewport?.scale ?? 1,
    locale:document.documentElement.lang || navigator.language,
    theme:[document.documentElement.dataset.theme, document.body.dataset.theme,
      getComputedStyle(document.documentElement).colorScheme, matchMedia('(prefers-color-scheme:dark)').matches,
      document.documentElement.classList.contains('dark'), document.body.classList.contains('dark')].join('|').slice(0,160)
  });
  const state = node => ['aria-expanded','aria-pressed','aria-selected','aria-disabled','aria-checked','aria-hidden','data-state']
    .map(name => node.getAttribute(name)?.slice(0,40)).concat(node.matches(':disabled')).join('|');
  // Keep local row evidence out of agent requests. React/Vue may reuse the same node.
  const rowOf = node => node.parentElement?.closest('li,tr,section,article,[role=row],[data-id],[data-key]');
  function rowLabel(node, row = rowOf(node)) {
    if (!row || row.closest('[data-private],[contenteditable],[role=textbox]')) return null;
    // Bound work on large lists. Only consider a short, direct and non-editable heading.
    for (let el=row.firstElementChild,i=0; el && i<8; el=el.nextElementSibling,i++) {
      if (!el.matches('h1,h2,h3,h4,h5,h6,th,[role=heading]') || el.contains(node)) continue;
      if (el.matches('[hidden],[aria-hidden=true],[data-private],[contenteditable]') ||
          el.childNodes.length !== 1 || el.firstChild.nodeType !== Node.TEXT_NODE ||
          el.firstChild.length > 100) return null;
      return el;
    }
    return null;
  }
  function binding(node, originalText) {
    const row = rowOf(node);
    const label = rowLabel(node,row);
    const title = label && (originalText?.(label) ?? label.textContent);
    return JSON.stringify([node.getAttribute('data-id'),node.getAttribute('data-key'),
      title,row?.id,row?.getAttribute('data-id'),row?.getAttribute('data-key'),row?.getAttribute('aria-label')]);
  }
  const shape = node => [node.localName,node.getAttribute('role'),node.parentElement?.localName,
    node.parentElement?.getAttribute('role')].join('|').slice(0,160);
  const size = node => {
    const r = node.getBoundingClientRect();
    return [r.width,r.height].map(n => Math.round(n*100)/100);
  };
  const overflow = node => Math.max(0,node.scrollWidth-node.clientWidth);
  const clippedHeight = node => {
    const extra = node.scrollHeight - node.clientHeight;
    return extra > 0 && ['clip','hidden'].includes(getComputedStyle(node).overflowY) ? extra : 0;
  };
  const pageOverflow = () => overflow(document.documentElement);
  const unique = id => {
    if (!id) return null;
    const nodes = document.querySelectorAll('#'+CSS.escape(id));
    return nodes.length === 1 ? nodes[0] : null;
  };
  const identity = node => node.id && node.id.length <= 120 && unique(node.id) === node ? node.id : '';
  function visible(node) {
    if (!node?.isConnected || !node.getClientRects().length || size(node).some(n => n <= 0)) return false;
    if (node.checkVisibility) return node.checkVisibility({opacityProperty:true,visibilityProperty:true});
    if (getComputedStyle(node).visibility !== 'visible') return false;
    for (let parent = node; parent; parent = parent.parentElement) {
      if (getComputedStyle(parent).opacity === '0') return false;
    }
    return true;
  }
  const fingerprint = async text => {
    if (text === null || !crypto.subtle) return null;
    const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return btoa(String.fromCharCode(...new Uint8Array(bytes)));
  };
  const directText = node => [...node.childNodes].filter(n =>
    n.nodeType === Node.TEXT_NODE && n.data.trim() && n.length <= 1200);
  const unchangedText = (node,edits) => {
    const parts = edits.length ? directText(node) : [];
    const changed = new Set(edits.map(e => parts[(e.segment ?? 1)-1]));
    const walker = document.createTreeWalker(node,NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let text = '', count = 0;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (++count > 512 || n.matches?.('[data-private],textarea,script,style,[contenteditable=true],[role=textbox]')) return null;
      if (n.nodeType !== Node.TEXT_NODE || changed.has(n)) continue;
      if (text.length+n.length > 4096) return null;
      text += n.data;
    }
    return text;
  };

  // Local comparison only. Never put the raw text in a request or a reload snapshot.
  function evidence(node) {
    const privateNode = node.closest('[data-private],textarea,[contenteditable],[role=textbox]');
    return [node.id,binding(node),shape(node),state(node),privateNode ? null : unchangedText(node,[])];
  }

  async function capture(q,nodes) {
    const context = viewport();
    const entries = await Promise.all(q.targets.map(async (item,i) => {
      if (item.kind === 'area') return {number:item.number,area:true};
      const node = nodes[i];
      const edits = item.text ? [item.text].flat() : [];
      const neighbor = [node.nextElementSibling,node.previousElementSibling]
        .find(el => el && !nodes.includes(el) && visible(el) && identity(el));
      return {
        number:item.number, binding:await fingerprint(binding(node)), id:identity(node), shape:shape(node), state:state(node),
        before:item.before, after:item.after, edits, overflow:overflow(node), clipped:clippedHeight(node),
        neighbor:neighbor && {id:neighbor.id,size:size(neighbor),overflow:overflow(neighbor),clipped:clippedHeight(neighbor)},
        content:await fingerprint(unchangedText(node,edits))
      };
    }));
    return {context,entries,locked:q.locked,keepWording:!!q.keepWording,overflow:pageOverflow(),
      styleGuide:q.styleGuide,viewportOnly:q.viewportOnly};
  }

  // Wait for fonts and consecutive equal layout samples, even if the tab is throttled.
  async function settle(nodes) {
    let timer, frame, finished = false;
    try {
      return await Promise.race([
        new Promise(resolve => { timer = setTimeout(() => resolve(false),1500); }),
        document.fonts.ready.then(() => new Promise(resolve => {
          if (finished) return resolve(false);
          let previous, stable = 0;
          const sample = () => {
            const current = JSON.stringify([innerWidth,innerHeight,pageOverflow(),...nodes.map(size)]);
            stable = previous === current ? stable+1 : 0;
            previous = current;
            if (stable >= 2) resolve(true);
            else frame = requestAnimationFrame(sample);
          };
          frame = requestAnimationFrame(sample);
        }))
      ]);
    } finally { finished = true; clearTimeout(timer); cancelAnimationFrame(frame); }
  }

  function resolve(entry,index) {
    const node = live[index]?.ref.deref();
    if (node?.isConnected && node.id === live[index].id && (!entry.id || node.id === entry.id)) return node;
    return live[index] ? null : unique(entry.id);
  }
  function bind(index,node) {
    const item = snapshot.entries[index];
    if (!visible(node) || (live[index] && node.id !== live[index].id) || (item.id && node.id !== item.id) || shape(node) !== item.shape ||
        snapshot.entries.some((other,i) => i !== index && !other.area && resolve(other,i) === node)) return false;
    live[index] = {ref:new WeakRef(node),id:node.id};
    return true;
  }
  const unable = reason => ({status:'Unable to verify',reason,rows:[]});
  const manual = item => item.area || (!Object.keys(item.after).length && !item.edits.length);
  const manualReport = item => ({status:'Check manually',reason:item.area ?
    'Compare this area with the requested change.' : 'This request describes a change in words. Check the updated page against the request.',rows:[]});

  async function check(matchesStyle) {
    const saved = snapshot;
    if (saved.entries.every(manual)) return saved.entries.map(manualReport);
    const nodes = saved.entries.map((item,i) => item.area ? null : resolve(item,i));
    if (!await settle(nodes.filter(Boolean))) return [{...unable('Layout did not settle. Try again.'),label:'Page'}];
    const now = viewport();
    const changed = Object.keys(now).filter(k => now[k] !== saved.context[k]);
    if (changed.length) return [{label:'Page',...unable('Restore the approved context (' + changed.join(', ') + '). Expected ' +
      saved.context.width + ' × ' + saved.context.height + ' px.')}];

    const results = await Promise.all(saved.entries.map(async (item,i) => {
      if (manual(item)) return manualReport(item);
      const node = nodes[i];
      if (!node || shape(node) !== item.shape || resolve(item,i) !== node)
        return {...unable('Select the intended element and check again.'),reselect:true};
      if (!visible(node)) return unable('Target is hidden or has no visible size.');
      if (state(node) !== item.state) return unable('Restore the original control state.');
      if (node.closest('[data-private],[contenteditable=true],[role=textbox]')) return unable('Private or editable content.');
      const context = binding(node);
      const text = unchangedText(node,item.edits);
      const [content,row] = await Promise.all([fingerprint(text),fingerprint(context)]);
      if (!content || !item.content) return unable('Content could not be compared safely.');
      if (content !== item.content && !saved.keepWording) return unable('Surrounding content changed.');
      if (saved !== snapshot || context !== binding(node) || item.binding !== row)
        return unable('The selected row changed. Check the original target.');
      if (text !== unchangedText(node,item.edits)) return unable('Content changed during verification. Check again.');
      if (!visible(node) || resolve(item,i) !== node || state(node) !== item.state || node.getAnimations().some(a => a.playState === 'running'))
        return unable('Target moved or is still animating.');

      const rows = [];
      const add = (name,before,expected,actual,match = expected === actual) =>
        rows.push({name,before,expected,actual,match});
      const css = getComputedStyle(node);
      const flexible = saved.styleGuide && Object.keys(item.after).length > 0;
      for (const [key,wanted] of Object.entries(flexible ? saved.locked : {...item.after,...saved.locked})) {
        const value = css.getPropertyValue(key);
        if (!value) return unable('Cannot measure '+key+'.');
        add(key,item.before[key] ?? wanted,wanted,value,value === wanted || matchesStyle(key,value,wanted));
      }
      for (const edit of item.edits) {
        const text = directText(node)[(edit.segment ?? 1)-1]?.data;
        if (text === undefined || (!edit.segment && node.childNodes.length !== 1))
          return unable('The text structure changed.');
        // Never copy newly rendered page text into feedback.
        add('Wording'+(edit.segment ? ' '+edit.segment : ''),edit.before,edit.after,
          text === edit.after ? edit.after : text === edit.before ? edit.before : 'Other wording',text === edit.after);
      }
      if (saved.keepWording) add('Protected wording','Original','Unchanged',content === item.content ? 'Unchanged' : 'Changed');
      if (overflow(node) > item.overflow)
        add('Horizontal overflow',item.overflow+'px',item.overflow+'px',overflow(node)+'px');
      const clipped = clippedHeight(node);
      if (clipped > item.clipped) add('Vertical clipping',item.clipped+'px',item.clipped+'px',clipped+'px');
      if (item.neighbor) {
        const other = unique(item.neighbor.id);
        if (!visible(other) || other.parentElement !== node.parentElement) return unable('Neighbor changed or is missing.');
        const actual = size(other), expected = item.neighbor.size;
        if (actual.some((n,j) => Math.abs(n-expected[j]) > 0.5))
          add('Neighbor size',expected.join(' × '),expected.join(' × '),actual.join(' × '));
        const lost = clippedHeight(other);
        if (lost > item.neighbor.clipped)
          add('Neighbor vertical clipping',item.neighbor.clipped+'px',item.neighbor.clipped+'px',lost+'px');
        if (overflow(other) > item.neighbor.overflow)
          add('Neighbor overflow',item.neighbor.overflow+'px',item.neighbor.overflow+'px',overflow(other)+'px');
      }
      let coverage = '';
      if (node.matches('button,a[href],input,select,textarea,[role=button]')) {
        const r = node.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if (!hit) coverage = 'Center point outside the view. Check manually.';
        else if (!node.contains(hit)) coverage = 'Another element receives pointer input at the center. Check coverage.';
      }
      const reason = [coverage,flexible && 'Review the visual direction against the preview.',
        saved.viewportOnly && 'Check other breakpoints separately.'].filter(Boolean).join(' ');
      const status = rows.some(r=>!r.match) ? 'Differences found' : reason ? 'Needs review' : 'Matched';
      const guide = flexible ? Object.entries(item.after).map(([key,value]) =>
        ({key,value,actual:css.getPropertyValue(key)})) : [];
      return {status,reason,guide,rows,node};
    }));
    if (pageOverflow() > saved.overflow) results.push({label:'Page',status:'Differences found',reason:
      'Page overflow increased from '+saved.overflow+'px to '+pageOverflow()+'px.',rows:[]});
    return results;
  }

  return {
    binding, rowLabel, evidence, capture, check, bind, settle, pageOverflow,
    reloaded:() => reloaded,
    available:() => !!snapshot,
    manualOnly:() => !!snapshot && snapshot.entries.every(manual),
    remember(data,nodes) {
      snapshot = data;
      reloaded = false;
      live = nodes.map(node => node instanceof HTMLElement ? {ref:new WeakRef(node),id:node.id} : null);
    },
    forget() { snapshot = null; live = []; }
  };
}
