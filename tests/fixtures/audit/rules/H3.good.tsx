export const A = () => (
  <>
    <Button>Go</Button>
    <input type="file" />
    <input type="hidden" name="a" />
    <input type="checkbox" className="peer sr-only" />
    <Dialog.Trigger render={<button type="button" />}>Open</Dialog.Trigger>
    <Menu.Item render={(props) => <button {...props} />}>Open</Menu.Item>
  </>
)
