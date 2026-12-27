const styles = `
* { box-sizing:border-box }
body { margin:0; min-height:100vh; display:grid; place-items:center; padding:clamp(10px,4vw,36px);
  background:linear-gradient(145deg,#e1edff,#f6f9ff 60%,#edf1ff); color:#132849;
  font:16px/1.5 system-ui,sans-serif; }
main { width:min(100%,480px); min-width:0; padding:clamp(15px,5vw,36px); border-radius:26px;
  background:white; box-shadow:0 16px 54px #24499817; border:1px solid #dfe9fb }
h1 { margin:0 0 22px; font-size:clamp(22px,6vw,30px); letter-spacing:-.04em }
h1::before { content:""; display:inline-block; background:#245bef; width:9px; height:.74em;
  border-radius:4px; margin-right:12px }
button,input,textarea { font:inherit; border-radius:13px; color:inherit; min-width:0 }
button { min-height:46px; border:none; font-weight:600; padding:8px 14px; cursor:pointer; background:#eef4ff; color:#204bbb }
button:hover { filter:brightness(.95) }
button:active { transform:scale(.97) }
.primary { background:#2357dd; color:white }
:focus-visible { outline:3px solid #6892ff; outline-offset:2px }
input,textarea { padding:10px; border:1px solid #c9d6ec; background:#fbfcff; flex:1 }
textarea { width:100%; min-height:140px; resize:vertical }
.row,li,label { display:flex; gap:9px; align-items:center; flex-wrap:wrap }
.row>* { flex:1 1 auto }
.row>input { flex:5 1 130px }
ul { padding:0; margin:16px 0 0 }
li { padding:13px 0; border-top:1px solid #e7eef9 }
label,li span { flex:1; min-width:0; overflow-wrap:anywhere; white-space:pre-wrap }
input[type=checkbox] { flex:none; width:21px; height:21px; accent-color:#2357dd }
:checked+span { color:#667692; text-decoration:line-through }
p { color:#516584; font-size:14px; margin:14px 0 0 }
output { display:block; font-variant-numeric:tabular-nums; background:#f2f6ff; text-align:center;
  padding:22px 8px; border-radius:18px; font-size:clamp(32px,12vw,64px); font-weight:600;
  overflow-wrap:anywhere; margin:16px 0; line-height:1.2 }
#keys { display:grid; grid-template-columns:repeat(4,1fr); gap:8px }
#keys button { font-size:20px; padding:6px; min-height:52px }
#keys button:first-child { grid-column:span 2 }
#result { text-align:right; font-size:clamp(22px,6vw,36px); padding:16px }
#increase,#decrease { font-size:26px }
`

function listApp() {
  const form = document.querySelector('form')
  const field = form.elements.entry
  const tasks = field.tagName === 'INPUT'
  const key = tasks ? 'daily.tasks.v1' : 'daily.notes.v1'
  const list = document.querySelector('ul')
  const status = document.querySelector('p')
  let items = []
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved)) items = saved.filter(item => typeof item?.text === 'string')
  } catch {}
  function update(save = true) {
    let count = tasks ? 'Осталось задач — ' + items.filter(item => !item.done).length
                      : 'Заметок — ' + items.length
    try {
      if (save) localStorage.setItem(key, JSON.stringify(items))
      else localStorage.getItem(key)
    } catch { count += ' · Только до закрытия страницы' }
    status.textContent = count
  }
  function draw() {
    list.replaceChildren()
    for (const item of items) {
      const row = document.createElement('li')
      const text = document.createElement('span')
      text.textContent = item.text
      if (tasks) {
        const label = document.createElement('label')
        const check = document.createElement('input')
        check.type = 'checkbox'
        check.checked = !!item.done
        check.onchange = () => { item.done = check.checked; update() }
        label.append(check, text)
        row.append(label)
      } else row.append(text)
      const remove = document.createElement('button')
      remove.textContent = 'Удалить'
      remove.onclick = () => {
        items = items.filter(other => other !== item)
        draw()
        update()
        field.focus()
      }
      row.append(remove)
      list.append(row)
    }
  }
  form.onsubmit = event => {
    event.preventDefault()
    const text = field.value.trim()
    if (!text) return field.focus()
    items.unshift({ text, done:false })
    field.value = ''
    draw()
    update()
    field.focus()
  }
  draw()
  update(false)
}

function counter() {
  const display = document.querySelector('output')
  let value = 0
  document.querySelector('#increase').onclick = () => display.value = ++value
  document.querySelector('#decrease').onclick = () => display.value = --value
  document.querySelector('#reset').onclick = () => display.value = value = 0
}

function timer() {
  const field = document.querySelector('input')
  const display = document.querySelector('output')
  const start = document.querySelector('#start')
  const status = document.querySelector('p')
  let remaining, deadline, interval
  function show() {
    const seconds = Math.ceil(remaining / 1000)
    display.value = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,'0')).join(':')
  }
  function stop(message) {
    clearInterval(interval)
    interval = null
    field.disabled = false
    start.textContent = 'Старт'
    status.textContent = message
  }
  function reset() {
    stop('')
    remaining = field.validity.valid ? field.valueAsNumber * 1000 : 0
    show()
  }
  function tick() {
    remaining = Math.max(0, deadline - Date.now())
    show()
    if (!remaining) stop('Время вышло!')
  }
  start.onclick = () => {
    if (interval) {
      tick()
      if (remaining) {
        clearInterval(interval)
        interval = null
        start.textContent = 'Продолжить'
        status.textContent = 'На паузе'
      }
    } else {
      if (!field.reportValidity()) return
      if (!remaining) reset()
      field.disabled = true
      deadline = Date.now() + remaining
      interval = setInterval(tick, 100)
      start.textContent = 'Пауза'
      status.textContent = 'Идёт отсчёт'
    }
  }
  field.oninput = reset
  document.querySelector('#reset').onclick = reset
  reset()
}

function calculator() {
  const display = document.querySelector('output')
  const hint = document.querySelector('p')
  const operations = new Map([
    ['+', (a,b) => a+b], ['−', (a,b) => a-b],
    ['×', (a,b) => a*b], ['÷', (a,b) => a/b]
  ])
  let value = '0', left = 0, op = '', fresh = true
  function press(key) {
    if (key === 'C' || value === 'Ошибка') {
      value = '0'
      op = ''
      fresh = true
    }
    if (/^[0-9,]$/.test(key)) {
      if (fresh) value = '0'
      fresh = false
      if (key === ',') {
        if (!value.includes('.')) value += '.'
      } else if (value.length < 14) value = value === '0' ? key : value + key
    } else if (key === '⌫' && !fresh) {
      value = value.slice(0,-1) || '0'
    } else if (operations.has(key) || key === '=') {
      if (op && !fresh) {
        const answer = operations.get(op)(left, Number(value))
        value = Number.isFinite(answer) ? String(Number(answer.toPrecision(14))) : 'Ошибка'
      }
      left = Number(value)
      op = key === '=' || value === 'Ошибка' ? '' : key
      fresh = true
    }
    hint.textContent = op ? String(left).replace('.', ',') + ' ' + op : ''
    display.value = value.replace('.', ',')
  }
  for (const key of 'C ⌫ ÷ 7 8 9 × 4 5 6 − 1 2 3 + 0 , ='.split(' ')) {
    const button = document.createElement('button')
    button.textContent = key
    if (key === '=') {
      button.className = 'primary'
      button.style.gridColumn = 'span 2'
    }
    button.onclick = () => press(key)
    document.querySelector('#keys').append(button)
  }
  document.onkeydown = event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = new Map([['Enter','='],['Backspace','⌫'],['Escape','C'],['.',','],['-','−'],['*','×'],['/','÷']]).get(event.key) ?? event.key
    if (/^[0-9,+−×÷=⌫C]$/.test(key)) {
      event.preventDefault()
      press(key)
    }
  }
}

const apps = new Map([
  ['todo', ['Мои задачи', `<form class="row"><input name="entry" aria-label="Новая задача" placeholder="Новая задача" required maxlength="500"><button class="primary">Добавить</button></form><p role="status"></p><ul></ul>`, listApp]],
  ['notes', ['Заметки', `<form><textarea name="entry" aria-label="Текст заметки" placeholder="Запишите мысль…" required maxlength="10000"></textarea><button class="primary">Сохранить</button></form><p role="status"></p><ul></ul>`, listApp]],
  ['counter', ['Счётчик', `<output id="count">0</output><div class="row"><button id="decrease" aria-label="Уменьшить">−</button><button id="reset">Сбросить</button><button class="primary" id="increase" aria-label="Увеличить">+</button></div>`, counter]],
  ['timer', ['Таймер', `<label>Секунды<input type="number" min="1" max="5999" value="60" required></label><output role="timer">01:00</output><div class="row"><button class="primary" id="start">Старт</button><button id="reset">Сбросить</button></div><p role="status"></p>`, timer]],
  ['calculator', ['Калькулятор', '<p></p><output id="result">0</output><div id="keys"></div>', calculator]]
])

export function renderApp(kind) {
  if (!apps.has(kind)) throw new RangeError('Неизвестный тип приложения')
  const [title, body, run] = apps.get(kind)
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><title>${title}</title><style>${styles}</style></head>
<body><main><h1>${title}</h1>${body}</main>
<script>(${run.toString()})();</script></body></html>`
}
