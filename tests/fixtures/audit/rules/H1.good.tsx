export const A = ({ color }: { color: string }) => (
  <div style={{ color, background: "var(--card)", borderColor: "transparent" }} className="bg-[color-mix(in_oklch,var(--primary),var(--card)_5%)]">
    <a href="#add">Order #1234 is red</a>
    <svg><path fill="currentColor" stroke="none" /><mask id="m"><rect fill="white" /></mask><path fill="url(#m)" /></svg>
    <Badge color="red" />
    <span className="text-[length:var(--size)]" />
  </div>
)
document.querySelector("#bad")
