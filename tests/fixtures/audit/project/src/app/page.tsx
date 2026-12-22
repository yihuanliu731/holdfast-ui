export function Page({ tone }) {
  return (
    <main className={`bg-${tone}-500 p-4`}>
      {/* holdfast-ui-ignore H3: the date library needs a real button */}
      <button
        className="p-4"
      >
        Today
      </button>
      {/* holdfast-ui-ignore H3 */}
      <button>Tomorrow</button>
      <Button>Fine</Button> {/* wrappers are reported where they are defined */}
    </main>
  )
}
