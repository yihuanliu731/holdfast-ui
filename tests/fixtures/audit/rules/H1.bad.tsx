const tones = { ok: "#1f6b45" }
export const A = () => (
  <div style={{ color: "red", border: "1px solid #ccc" }} className="bg-[#fff] text-[rgb(0,0,0)]">
    <svg><path fill="#000" stroke="white" /></svg>
    <span className={`p-4 ${tones.ok} text-[oklch(0.5_0.1_200)]`} />
  </div>
)
