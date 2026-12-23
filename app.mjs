import { analyze } from './display.mjs'
const $ = (s) => document.querySelector(s)
const controls = $('#controls'),
  plot = $('#plot'),
  info = $('#insight'),
  panel = $('#analysis')
let rows = []
function sliders(names, initial, bounds, update) {
  const query = new URLSearchParams(location.search)
  names.forEach((name, i) => {
    const [min, max, step] = bounds[i],
      x = query.get('v' + i)
    const value =
      x !== null && Number.isFinite(+x) && +x >= min && +x <= max
        ? +x
        : initial[i]
    controls.insertAdjacentHTML(
      'beforeend',
      '<label>' +
        name +
        '<output></output><input type="range" value="' +
        value +
        '" min="' +
        min +
        '" max="' +
        max +
        '" step="' +
        step +
        '"></label>',
    )
  })
  const inputs = [...controls.querySelectorAll('input')]
  function change() {
    const args = inputs.map((el) => {
      el.previousElementSibling.value = el.value
      return +el.value
    })
    update(args)
  }
  inputs.forEach((el, i) => {
    el.oninput = change
    el.onchange = () => {
      const u = new URL(location.href)
      inputs.forEach((v, k) => u.searchParams.set('v' + k, v.value))
      history.replaceState(null, '', u)
    }
  })
  change()
}
function metrics(values) {
  $('#metrics').innerHTML = values
    .map(
      ([k, v]) =>
        '<div><small>' + k + '</small><strong>' + v + '</strong></div>',
    )
    .join('')
}
function bar(name, v, max, text) {
  return (
    '<div class="row"><span>' +
    name +
    '</span><b>' +
    text +
    '</b></div><div class="scale"><i style="width:' +
    (100 * v) / (max || 1) +
    '%"></i></div>'
  )
}
function svg(content, label) {
  return (
    '<svg role="img" aria-label="' +
    label +
    '" viewBox="0 0 640 260" fill="#eefafa" font-size="15">' +
    content +
    '</svg>'
  )
}
$('#reset').onclick = () => location.assign(location.pathname)
$('#csv').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([rows.map((r) => r.join(',')).join('\n') + '\n'], {
      type: 'text/csv',
    }),
  )
  a.download = document.title.split(' ·')[0] + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
import { defaults, study, report, names } from './model.mjs'
$('#kicker').textContent = 'OVERFILL SCENARIO / 32 FAULT STATES'
const pct = (x) => (100 * x).toFixed(2) + '%'
sliders(
  ['Demands / year', ...names.map((x) => x + ' %')],
  defaults,
  [
    [0.5, 20, 0.5],
    [0, 10, 0.1],
    [0, 30, 1],
    [0, 30, 1],
    [0, 60, 1],
    [0, 80, 1],
  ],
  (args) => {
    analyze(args)
    const r = study(args)
    rows = report(args)
    $('#sweep').textContent =
      'Shared outage stress test · expected releases per year at fixed demand and other faults. ' +
      [0, 1, 3, 5, 10]
        .map(
          (v) =>
            v +
            '% → ' +
            study([args[0], v, ...args.slice(2)]).frequency.toFixed(5),
        )
        .join(' / ')
    metrics([
      ['Releases / year', r.frequency.toFixed(5)],
      ['One or more / year', pct(r.annual)],
      ['Shared outage share', pct(r.sharedShare)],
    ])
    const labels = ['Auto trip', 'Operator stops', 'Contained', 'Release']
    plot.innerHTML = svg(
      labels
        .map((name, i) => {
          const x = 12 + i * 159
          return (
            '<g transform="translate(' +
            x +
            ' 0)"><rect x="0" y="64" width="139" height="94" rx="10" fill="' +
            (i === 3 ? '#7a4134' : '#23505a') +
            '"/><text x="69" y="99" text-anchor="middle">' +
            name +
            '</text><text x="69" y="132" text-anchor="middle" font-weight="bold">' +
            pct(r.outcomes[i]) +
            '</text>' +
            (i < 3
              ? '<path d="M139 111h20m-8 -6l8 6 -8 6" stroke="#fbc084" fill="none"/>'
              : '') +
            '</g>'
          )
        })
        .join('') +
        '<path d="M80 56V25H239V56" stroke="#ffbd89" fill="none" stroke-dasharray="4"/><text x="253" y="31" fill="#ffbd89">Shared outage disables both</text><text x="12" y="194">Outcome probabilities per demand</text>' +
        r.outcomes
          .map(
            (v, i) =>
              '<rect x="' +
              (12 + 616 * r.outcomes.slice(0, i).reduce((a, b) => a + b, 0)) +
              '" y="211" width="' +
              616 * v +
              '" height="19" fill="' +
              ['#98dfca', '#82b8ee', '#ecce7b', '#ff8863'][i] +
              '"/>',
          )
          .join(''),
      'Four mutually exclusive outcomes',
    )
    info.innerHTML =
      'Assuming independent layers gives <b>' +
      r.naive.toFixed(5) +
      '</b> releases per year. ' +
      (r.frequency
        ? 'That understates the modeled frequency by ' +
          pct(Math.max(0, 1 - r.naive / r.frequency)) +
          '.'
        : 'The modeled release frequency is zero.')
    panel.innerHTML =
      '<h2>Which failure matters most?</h2><p>Expected releases avoided per 1,000 years if one failure probability is halved. All other inputs stay fixed.</p>' +
      r.changes
        .map((c) =>
          bar(
            c.name,
            Math.max(0, c.avoided),
            r.changes[0].avoided,
            (1000 * c.avoided).toFixed(3),
          ),
        )
        .join('')
  },
)
