# image-viewer

A picture grows out of its thumbnail and flies back into it. Swipe to the next one, zoom with the wheel, two fingers or a double press, and pull it down to put it away.

Use it for: Photos that people want to see large: products, damage reports, an album. Details matter, so they need to get closer than the screen allows.
Use something else for: Two versions of the same picture. Use `compare-slider`. Pictures that only decorate the page. Leave them where they are.

```tsx
import { ImageViewer } from "@/components/holdfast-ui/image-viewer"

<ImageViewer
  limit={6}
  images={photos.map((p) => ({ src: p.url, thumb: p.small, width: p.width, height: p.height, alt: p.alt, caption: p.note }))}
/>
```

ImageViewer: `images` { src, alt, width, height, thumb?, caption? }[]; `value` number | null; `defaultValue` number | null = null; `onValueChange` (value: number | null) => void; `limit` number; `container` RefObject<HTMLElement>; `labels` { open, more, title, close, previous, next, fit, strip, failed, retry }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/image-viewer.md
