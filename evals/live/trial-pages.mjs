// Synthetic stimuli shared by the automated pilot and the participant trial.
export const checkout = `<!doctype html><meta charset="utf-8">
<style>body{margin:24px;font:16px system-ui}section{display:grid;gap:24px;width:280px;padding:12px}
button{border:none;border-radius:4px;padding:10px;font:inherit}h2{margin:0;font-size:18px}</style>
<main><h1>Checkuot</h1><section><h2>Package A</h2><button>Pay</button></section>
<section><h2>Package B</h2><button>Pay</button></section></main>`;

export const pages = [
  ['Team membership', 'All your tools together', 'Everything in one place', 'One workspace for everything'],
  ['Compare plans', 'Solo · 1 seat · $8', 'Team · 5 seats · $24', 'Office · 20 seats · $75'],
  ['Review order', 'Team · 5 seats · $24 due today']
];
export function fixture([title,...cards]) {
  const comparison = title === 'Compare plans';
  const action = comparison ? 'Go to plan selection' : title === 'Review order' ? 'Pay $24 now' : 'Continue';
  return `<!doctype html><meta charset="utf-8"><style>
    body{margin:16px;color:#142f42;font:16px system-ui}
    main{max-width:350px}h1{font-size:24px}
    article{padding:${comparison ? '14px 24px' : '24px'};background:#edf5fc;border-radius:8px;margin-bottom:12px}
    button{padding:12px}
  </style><main><section><h1>${title}</h1>
    ${cards.map(text=>'<article>'+text+'</article>').join('')}
    <button onclick="window.paid=true">${action}</button>
  </section></main>`;
}
