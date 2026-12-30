// Two habits that only show on the finished page, measured there (D5 and S8 in standard.md).
// Run it in the open page: paste it into the console, or hand the file's text to your browser tool's "evaluate".
// The idea of measuring them comes from OP Studio (MIT), which does so in its own design files.
// It changes nothing. It answers { rows, cards }: `rows` should be empty; `cards` is a question, not a verdict.
(() => {
  const box = (e) => e.getBoundingClientRect(), style = (e) => getComputedStyle(e)
  const visible = (e) => { const r = box(e), s = style(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && s.opacity !== "0" && !e.closest("[hidden],[inert]") }
  const clear = (c) => c === "transparent" || /(,|\/)\s*0(\.0+)?\)$/.test(c)
  const name = (e) => (e.innerText ?? "").trim().replace(/\s+/g, " ").slice(0, 60)
  const page = document.querySelector("main") ?? document.body

  // S8: how much of the page lies in cards. A card in a card counts once, with the outer one.
  const isCard = (e) => {
    const s = style(e), r = box(e)
    if (r.width < 140 || r.height < 64 || Math.min(parseFloat(s.borderTopLeftRadius), parseFloat(s.borderBottomRightRadius)) < 10 || /^(BUTTON|A|INPUT|TEXTAREA|IMG|VIDEO|CANVAS|PRE)$/.test(e.tagName)) return false
    return !clear(s.backgroundColor) || s.backgroundImage !== "none" || s.boxShadow !== "none" || (parseFloat(s.borderTopWidth) > 0 && !clear(s.borderTopColor))
  }
  const cards = []
  const walk = (e) => { for (const c of e.children) { if (!visible(c)) continue; if (isCard(c)) cards.push(c); else walk(c) } }
  walk(page)
  const area = (e) => box(e).width * box(e).height, share = Math.round((cards.reduce((n, c) => n + area(c), 0) / area(page)) * 100)

  // D5: a row of equals that are each an icon, a title and a line, and nothing else.
  const claim = (e) => {
    const icon = [...e.querySelectorAll("svg,img")].filter(visible), words = [...e.querySelectorAll("*")].filter((x) => visible(x) && !x.closest("svg") && [...x.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))
    return icon.length === 1 && Math.max(box(icon[0]).width, box(icon[0]).height) <= 72 && words.length >= 1 && words.length <= 3 && name(e).length < 240 && !e.querySelector("input,select,textarea,button,video,canvas,table,pre,[role=progressbar]")
  }
  const rows = []
  for (const e of page.querySelectorAll("*")) {
    const kids = [...e.children].filter(visible)
    if (kids.length < 3 || kids.length > 6 || e.closest("nav,header,footer,[role=tablist],[role=menu],[role=toolbar]")) continue
    const one = box(kids[0])
    if (one.width < 140 || one.height < 72 || !kids.every((k) => Math.abs(box(k).top - one.top) < 4 && Math.abs(box(k).width - one.width) < 4 && claim(k))) continue
    rows.push(kids.map(name))
  }
  return { rows, cards: { count: cards.length, share: `${share}%`, ask: cards.length >= 6 && share >= 60 ? "Almost everything is in a card. Which of them could be picked up on its own? The others go back on the page." : null } }
})()
