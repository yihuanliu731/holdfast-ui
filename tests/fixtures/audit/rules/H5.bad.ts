export function remove() {
  if (!confirm("Sure?")) return
  window.alert("Done")
  globalThis.prompt("Name")
}
