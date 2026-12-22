import { confirm } from "@/components/holdfast-ui/confirm"
export async function remove(alert: (text: string) => void, toast: { alert(t: string): void }) {
  await confirm({ title: "Delete?" })
  alert("x")
  toast.alert("y")
}
