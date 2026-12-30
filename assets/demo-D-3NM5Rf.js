import{j as t,r as c}from"./vendor-QwCBTvFQ.js";import{D as l}from"./part-diff-review-D8Xs9Dkz.js";import{B as p,u as x,I as h}from"./kit-Dfit5hqb.js";import"./part-tip-group-BMeutxkT.js";import"./part-data-grid-DF5oiebm.js";import"./part-selection-bar-DmTORykP.js";import"./part-date-range-CoYWSL3r.js";import"./part-segmented-CJMt3iBD.js";import"./part-stat-tile-BLscFveb.js";import"./part-trend-chart-BnGa_us8.js";function m(){const e=x()==="zh";return(r,a)=>e?a:r}const w=e=>`import { db } from "./db"
import { sendMail } from "./mail"

const DAY = 24 * 60 * 60 * 1000

/** ${e("Invoices that are not paid yet.","还没付清的账单。")} */
export async function openInvoices() {
  return db.invoice.findMany({ where: { paidAt: null } })
}

export function daysLate(dueAt: Date, now = new Date()) {
  return Math.floor((now.getTime() - dueAt.getTime()) / DAY)
}

export function formatAmount(cents: number) {
  return "$" + (cents / 100).toFixed(2)
}

export function greeting(name: string) {
  return \`${e("Hello ${name},","${name}，您好：")}\`
}

export async function remind() {
  const invoices = await openInvoices()
  for (const invoice of invoices) {
    if (daysLate(invoice.dueAt) > 0) {
      await sendMail(invoice.email, "Invoice overdue")
    }
  }
}

export async function markPaid(id: string) {
  // TODO: check the amount
  await db.invoice.update({ where: { id }, data: { paidAt: new Date() } })
}`,g=e=>`import { db } from "./db"
import { sendMail } from "./mail"
import { log } from "./log"

const DAY = 24 * 60 * 60 * 1000

/** ${e("Invoices that are not paid yet.","还没付清的账单。")} */
export async function openInvoices() {
  return db.invoice.findMany({ where: { paidAt: null }, orderBy: { dueAt: "asc" } })
}

export function daysLate(dueAt: Date, now = new Date()) {
  return Math.floor((now.getTime() - dueAt.getTime()) / DAY)
}

export function formatAmount(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100)
}

export function greeting(name: string) {
  return \`${e("Hello ${name},","${name}，您好：")}\`
}

/** ${e("Three reminders at most, a week apart.","最多提醒三次，每次隔一周。")} */
export function isDue(late: number) {
  return late > 0 && late % 7 === 1 && late < 21
}

export async function remind() {
  const invoices = await openInvoices()
  for (const invoice of invoices) {
    if (isDue(daysLate(invoice.dueAt))) {
      await sendMail(invoice.email, \`Invoice over \${formatAmount(invoice.total)} is overdue\`)
      log("reminded", invoice.id)
    }
  }
}

export async function markPaid(id: string) {
  await db.invoice.update({ where: { id }, data: { paidAt: new Date() } })
}`;function v(e,{text:r,from:a}){const n=[];let i=0;for(const s of r.split(/(\/\*\*.*\*\/|\/\/.*|"[^"]*"|`[^`]*`|\b(?:import|from|export|async|function|return|const|await|for|of|if|new)\b)/)){const o=e.slice(Math.max(i-a,0),Math.max(i+s.length-a,0));o&&n.push(t.jsx("span",{className:/^["`]/.test(s)?"text-success":/^\/[/*]/.test(s)?"italic":/^[a-z]+$/.test(s)&&n.length%2?"text-info":void 0,children:o},i)),i+=s.length}return n}function u({view:e="unified",context:r=3,colours:a=!1,shortcuts:n=!0}){const i=m();return t.jsx(l,{title:"send-reminders.ts",before:w(i),after:g(i),defaultView:e,context:r,shortcuts:n,renderLine:a?v:void 0,className:"max-w-4xl"},e)}function y(){const e=m(),r=Array.from({length:1e3},(s,o)=>e(`Line ${o+1} of the agreement: both sides answer within ${o%9+2} days.`,`协议第 ${o+1} 条：双方都要在 ${o%9+2} 天内答复。`)),a=r.flatMap((s,o)=>o%17!==5?[s]:o%3===0?[]:o%3===1?[s.replace(/\d+(?=\D*$)/,"30")]:[s,"https://example.com/"+"a-very-long-address-without-any-space".repeat(6)]),[n,i]=c.useState("");return t.jsxs("div",{className:"flex w-full flex-col gap-3",children:[t.jsx(l,{title:`${"quarterly_agreement_final_".repeat(8)}v2.md`,before:r.join(`
`),after:a.join(`
`),onFinish:({text:s,accepted:o})=>i(s===(o?a:r).join(`
`)?e("Exactly the new text.","和新版本一字不差。"):e("Something else.","和新版本不一样。"))}),t.jsx("output",{"data-testid":"result",className:"text-sm",children:n})]})}function d(e){const[r,a]=c.useState([]),[n,i]=c.useState();return t.jsxs("div",{className:"flex w-full max-w-xl flex-col gap-3",children:[t.jsx(l,{title:t.jsxs("label",{className:"flex items-center gap-2",children:["menu.txt ",t.jsx(h,{"data-testid":"note",className:"w-24"})]}),before:`soup
bread
old fish
rice
tea
salad
beans
pasta
cake
coffee
mint
water`,after:`soup
bread
fresh fish
rice
tea
salad
beans
pasta
coffee
mint
water
lemonade`,onDecide:({index:s},o)=>a(f=>[...f,`${s}:${o??"open"}`]),onFinish:i,...e}),t.jsx("output",{"data-testid":"log",className:"text-sm",children:r.join(" ")}),t.jsx("output",{"data-testid":"result",className:"text-sm whitespace-pre-wrap",children:n&&`${n.accepted}/${n.rejected} ${n.text.replaceAll(`
`,",")}`})]})}const T={normal:()=>t.jsx(u,{}),worst:()=>t.jsx(y,{}),empty:()=>t.jsx(l,{className:"max-w-xl",title:"menu.txt",before:"soup",after:"soup"}),split:()=>t.jsx(u,{view:"split"}),one:()=>t.jsx(d,{}),silent:()=>t.jsx(d,{shortcuts:!1}),tabs:()=>t.jsx(l,{className:"max-w-sm",title:"main.go",before:`func main() {
	for _, order := range orders {
		send(order.Customer, order.Total, time.Now())
	}
}`,after:`func main() {
	for _, order := range orders {
		send(order.Customer, order.Total, clock.Now())
	}
}`}),held:()=>{const e=c.useRef(null),[r,a]=c.useState("");return t.jsxs("div",{className:"flex w-full max-w-xl flex-col items-start gap-3",children:[t.jsx(p,{onClick:()=>e.current?.querySelector("[role=region]")?.focus(),children:"Go to the review"}),t.jsx(d,{ref:e,onFocus:()=>a(n=>`${n}focus `),onKeyDown:n=>a(i=>`${i}${n.key} `)}),t.jsx("output",{"data-testid":"said",className:"text-sm",children:r})]})}};export{u as Playground,T as demos};
