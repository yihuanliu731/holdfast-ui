import{j as r,r as h}from"./vendor-QwCBTvFQ.js";import{A as u}from"./part-answer-stream-V94Qd6C8.js";import{B as v,u as y}from"./kit-Dfit5hqb.js";import"./part-tip-group-BMeutxkT.js";import"./part-data-grid-DF5oiebm.js";import"./part-selection-bar-DmTORykP.js";import"./part-date-range-CoYWSL3r.js";import"./part-segmented-CJMt3iBD.js";import"./part-stat-tile-BLscFveb.js";import"./part-trend-chart-BnGa_us8.js";function m(){const e=y()==="zh";return(t,a)=>e?a:t}const j=e=>e(`Of the two offers, **North Shore is the better one**, as long as you stay below 400 parcels a month [1].

| Parcels a month | North Shore | Hill & Dale |
| --- | ---: | ---: |
| 200 | $148 | $192 |
| 400 | $296 | $304 |
| 600 | $474 | $416 |

From the 401st parcel on, North Shore adds a *peak surcharge* of nine cents each [2]. Hill & Dale has no such clause [3].

### What I would do

1. Sign with North Shore for three months, for \`300\` parcels and without an upper limit.
2. Add one sentence: a new surcharge has to be announced 30 days ahead. As it stands, it can change at any time [2].
3. Look at the real numbers again in March:

\`\`\`js
const cheaper = parcels <= 400 ? "north" : "hill"
\`\`\``,`两份报价里，**北岸物流更划算**，前提是每月不超过 400 单 [1]。

| 每月单量 | 北岸 | 群山 |
| --- | ---: | ---: |
| 200 | 1,480 元 | 1,920 元 |
| 400 | 2,960 元 | 3,040 元 |
| 600 | 4,740 元 | 4,160 元 |

从第 401 单起，北岸每单要多收 0.9 元的*旺季附加费* [2]，群山没有这一条 [3]。

### 我的建议

1. 先跟北岸签三个月，单量写 \`300\`，不写上限。
2. 合同里加一句：附加费变动要提前 30 天通知。现在的条款是随时可以调整 [2]。
3. 三月份按实际单量再算一次：

\`\`\`js
const cheaper = parcels <= 400 ? "north" : "hill"
\`\`\``),p=e=>[{title:e("Offer from North Shore, page 2","北岸物流报价单，第 2 页"),url:"https://north.example.com/offer.pdf",quote:e("$0.74 per parcel up to 400 parcels in one calendar month.","单个自然月内 400 单以内，每单 7.4 元。")},{title:e("Terms and surcharges, 2027","2027 年附加费说明"),url:"https://north.example.com/terms",quote:e("A peak surcharge of $0.09 applies from the 401st parcel of a month. It may change at any time.","当月第 401 单起，每单加收旺季附加费 0.9 元。标准可随时调整。")},{title:e("Offer from Hill & Dale","群山快运报价单"),url:"https://hill.example.com/offer",quote:e("Our price is the price. There are no seasonal surcharges.","报价即全部费用，不收旺季附加费。")}],b=e=>[e("Reading both offers and noting the price per parcel.","先看两份报价，记下每单的价格。"),e("North Shore is cheaper, but page 4 mentions a surcharge.","北岸便宜一些，不过第 4 页提到附加费。"),e("Working out the month in which it stops being cheaper.","算一下单量到多少就不划算了。")];function k(e,t,{gust:a=34,breakAt:i,start:s="done"}={}){const[o,n]=h.useState({status:s,length:s==="done"?e.length:i??0,thought:t.length}),c=h.useRef(void 0);h.useEffect(()=>()=>clearTimeout(c.current),[]);const g=(l,$)=>{const f=$??e.length;if(l>=f)return n(x=>({...x,status:f<e.length?"failed":"done",length:f}));n(x=>({...x,status:"writing",length:l})),c.current=setTimeout(()=>g(l+Math.round(a*(.3+l*7%10/6)),$),120+l*13%7*95)},w=l=>{n({status:"thinking",length:0,thought:l}),c.current=setTimeout(()=>l<t.length?w(l+1):g(0,i),1e3)};return{text:e.slice(0,o.length),status:o.status,thinking:t.slice(0,o.thought).join(`
`),begin:()=>{clearTimeout(c.current),w(1)},stop:()=>{clearTimeout(c.current),n(l=>({...l,status:"stopped"}))},resume:()=>{clearTimeout(c.current),g(o.length)}}}function T({gust:e=34,outcome:t="done"}){const a=m(),i=j(a),s=k(i,b(a),{gust:e,breakAt:t==="failed"?260:void 0,start:"done"});return r.jsx(u,{className:"max-w-xl",text:s.text,status:s.status,thinking:s.thinking,thoughtFor:s.status==="done"?3:void 0,sources:p(a),error:a("The connection was lost.","连接中断了。"),onStop:s.stop,onResume:s.resume,onRewrite:s.begin,onRate:()=>{}})}function N(){const e=m(),t="averyveryverylongunbrokenword".repeat(8),a=`# ${e("Everything at once","什么都有")} ${t}

${e("A paragraph with","这一段里有")} \`${t}\` ${e("and a","，还有一个")} [${e("link with a very long name","名字特别长的链接").repeat(5)}](https://example.com/${t}) ${e("and **bold _and slanted_** words","和**又粗_又斜_**的字")} [1][2][3][12].

- ${e("One","一")}
  - ${e("Two","二")}
    1. ${e("Three, and a long sentence that has to wrap several times on a narrow screen because nobody made it shorter","三，再加上一句特别长的话，在窄屏上要折好几行，因为没有人把它改短一点")}
    2. ${t}

> ${e("Somebody said this.","有人这么说过。")}
> - ${e("And this","还有这个")}

| ${Array.from({length:8},(s,o)=>e(`Column ${o+1}`,`第 ${o+1} 列`)).join(" | ")} |
|${" --- |".repeat(8)}
${Array.from({length:4},(s,o)=>`| ${Array.from({length:8},(n,c)=>(o*8+c)**3).join(" | ")} |`).join(`
`)}

---

\`\`\`
const line = "${t}"
<script>alert("never")<\/script>
\`\`\`

<img src=x onerror=alert(1)> [${e("no such address","没有这种地址")}](javascript:alert(1))`,i=Array.from({length:12},(s,o)=>({title:o?e(`Report ${o+1}`,`报告 ${o+1}`):e("The longest title that anybody has ever given to one single report","有人给一份报告起过的最长最长最长最长最长的标题"),url:`https://${o?"example.com":`${"long-".repeat(12)}name.example.com`}/${o}`}));return r.jsx(u,{className:"max-w-xl",text:a,status:"failed",error:e("The other side did not answer for five minutes, so the connection was closed.","对方五分钟没有回应，连接已经关闭。"),thinking:t,thoughtFor:312,sources:i,onResume:()=>{},onRewrite:()=>{},onRate:()=>{}})}function d({height:e,plain:t,...a}){const i=m(),[s,o]=h.useState(""),n=k(t?i("The van leaves at seven and comes back before noon. ","货车七点出发，中午前回来。").repeat(12):j(i),b(i).slice(0,1),{gust:a.gust??120,breakAt:a.breakAt,start:"stopped"});return r.jsxs("div",{className:"flex w-full max-w-lg flex-col gap-3",children:[r.jsx(v,{className:"self-start",onClick:n.begin,children:i("Ask","提问")}),r.jsx(u,{text:n.text,status:n.text||n.status!=="stopped"?n.status:"done",thinking:n.thinking,sources:p(i),error:"The connection was lost.",maxHeight:e,onStop:n.stop,onResume:n.resume,onRewrite:n.begin,onRate:c=>o(String(c))}),r.jsx("output",{"data-testid":"arrived",className:"sr-only",children:n.text.length}),r.jsx("output",{"data-testid":"rated",className:"text-xs",children:s})]})}const q={normal:()=>r.jsx(T,{}),worst:()=>r.jsx(N,{}),driven:()=>r.jsx(d,{}),even:()=>r.jsx(d,{plain:!0,gust:40}),boxed:()=>r.jsx(d,{height:180,gust:60}),breaking:()=>r.jsx(d,{breakAt:240}),growing:()=>{const e=m(),[t,a]=h.useState(!1);h.useEffect(()=>{const s=()=>a(!0);return window.addEventListener("go-on",s),()=>window.removeEventListener("go-on",s)},[]);const i=e("The price holds for 400 parcels a month [1]","这个价格每月 400 单以内有效 [1]");return r.jsx(u,{className:"max-w-lg",text:t?i+e(". Above that, nine cents are added.","。再往上每单加 0.9 元。"):i,status:"writing",sources:p(e)})},parts:()=>{const e=m();return r.jsx(u,{className:"max-w-lg",text:e("North Shore asks 0.74 a parcel [1], while Hill & Dale never adds a surcharge [3]. The terms [2] can change at any time. I would sign for three months.","北岸每单 7.4 元 [1]，群山从不加收附加费 [3]。按现在的条款 [2]，标准随时可以调整。我会先签三个月。"),status:"done",sources:p(e)})},held:()=>{const e=h.useRef(null);return r.jsxs("div",{className:"flex w-full max-w-lg flex-col gap-3",children:[r.jsx(v,{className:"self-start",onClick:()=>e.current?.focus(),children:"Go to the answer"}),r.jsx(u,{ref:e,text:"The van leaves at seven.",status:"done"})]})}};export{T as Playground,q as demos};
