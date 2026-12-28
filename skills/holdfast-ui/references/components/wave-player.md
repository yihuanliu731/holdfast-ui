# wave-player

Plays a voice message along its own waveform. The bars rise towards the pointer and show the time there; press and drag to find the place.

Use it for: Voice messages, recorded calls, interviews: speech that people jump around in. Several recordings on one page. Starting one stops the others.
Use something else for: A short signal, such as a notification. Use an `<audio>` element without controls. Video. Use the browser's own controls.

```tsx
import { peaksOf, WavePlayer } from "@/components/holdfast-ui/wave-player"

// Once, when the recording is uploaded. Store the result next to it.
const peaks = await peaksOf(file)

<WavePlayer label="Voice message from Mara" src={note.url} peaks={note.peaks} duration={note.seconds} />
```

WavePlayer: `label` string; `src` string; `peaks` number[]; `duration` number; `position` number; `playing` boolean; `onPlayingChange` (playing: boolean) => void; `onPositionChange` (seconds: number) => void; `rates` number[] = [1, 1.5, 2]; `labels` { play, pause, position, at, speed, failed, retry }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/wave-player.md
