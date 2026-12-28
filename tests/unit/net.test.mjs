// A connection that drops, answers with an error, or stops in the middle of a file.
import assert from "node:assert/strict"
import http from "node:http"
import { after, before, describe, it } from "node:test"

const serve = (work) => new Promise((done) => { const s = http.createServer(work); s.listen(0, "127.0.0.1", () => done({ at: `http://127.0.0.1:${s.address().port}`, close: () => { s.closeAllConnections(); s.close() } })) })
let first, second, seen = {}, most = 0, open = 0, sturdy

before(async () => {
  first = await serve((q, r) => {
    const n = (seen[q.url] = (seen[q.url] ?? 0) + 1)
    open++; most = Math.max(most, open); r.on("close", () => open--)
    if (q.url === "/drops") return n < 3 ? q.socket.destroy() : r.end("here")
    if (q.url === "/half") return n < 2 ? (r.writeHead(200, { "content-length": "100" }), r.write("ha"), setTimeout(() => q.socket.destroy(), 20)) : r.end("whole")
    if (q.url === "/busy") return n < 2 ? (r.writeHead(503), r.end()) : r.end("rested")
    if (q.url === "/site/r/flaky.json" && n > 1) return r.end("from the first after all")
    if (q.url === "/site/r/moved.json" || q.url === "/site/r/nowhere.json") { r.writeHead(404); return r.end("no") }
    if (q.url === "/never" || q.url.startsWith("/site/")) return q.socket.destroy()
    if (q.url.startsWith("/many")) return setTimeout(() => r.end("one"), 30)
    r.writeHead(404); r.end("gone")
  })
  second = await serve((q, r) => { if (/flaky|nowhere/.test(q.url)) { r.writeHead(404); return r.end("no") } r.end(`copy of ${q.url}`) })
  process.env.HOLDFAST_UI_SITE = `${first.at}/site`; process.env.HOLDFAST_UI_MIRROR = `${second.at}/copy`
  sturdy = (await import("../../cli/net.mjs")).sturdy(fetch)
})
after(() => { first.close(); second.close(); delete process.env.HOLDFAST_UI_SITE; delete process.env.HOLDFAST_UI_MIRROR })

describe("a request", () => {
  it("is made again when the connection drops", async () => { assert.equal(await (await sturdy(`${first.at}/drops`)).text(), "here"); assert.equal(seen["/drops"], 3) })
  it("is made again when the file stops in the middle", async () => assert.equal(await (await sturdy(`${first.at}/half`)).text(), "whole"))
  it("is made again when the server is busy", async () => assert.equal(await (await sturdy(`${first.at}/busy`)).text(), "rested"))
  it("takes no for an answer", async () => { assert.equal((await sturdy(`${first.at}/no`)).status, 404); assert.equal(seen["/no"], 1) })
  it("gives up in the end, and says why", async () => { await assert.rejects(sturdy(`${first.at}/never`), /fetch failed/); assert.equal(seen["/never"], 8) })
  it("goes to the second address when ours does not answer", async () => assert.equal(await (await sturdy(`${first.at}/site/r/a.json`)).text(), "copy of /copy/r/a.json"))
  it("does not believe the copy when it says no and ours has not answered yet", async () => assert.equal(await (await sturdy(`${first.at}/site/r/flaky.json`)).text(), "from the first after all"))
  it("looks at the copy when ours says no", async () => assert.equal(await (await sturdy(`${first.at}/site/r/moved.json`)).text(), "copy of /copy/r/moved.json"))
  it("says no when both do", async () => assert.equal((await sturdy(`${first.at}/site/r/nowhere.json`)).status, 404))
  it("does not ask for everything at once", async () => { most = 0; await Promise.all(Array.from({ length: 30 }, (_, i) => sturdy(`${first.at}/many${i}`))); assert.ok(most <= 6, String(most)) })
})
