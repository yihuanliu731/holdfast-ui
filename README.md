# Holdfast UI

<a href="https://yihuanliu731.github.io/holdfast-ui/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/images/home-dark.webp"><img src=".github/images/home-light.webp" alt="The home page: a purple creature holds on to a button marked Yours and takes a box marked New with its other hand"></picture></a>

React components that finish the job, a design standard your AI can follow, and updates that keep your edits.

A holdfast is what keeps seaweed on its rock while the water keeps moving. Components you copy into your project have the same problem: upstream moves on, and your changes should stay.

**[Website](https://yihuanliu731.github.io/holdfast-ui/)** · [中文](README.zh.md) · [Design standard](DESIGN.md) · [Changes](CHANGELOG.md)

## What is in it

**55 components.** Some are for the hand: a slider whose ruler rises around your finger, a wheel that spins and settles, a table whose columns you drag. Some finish a task: a button that waits for its result, a confirmation that says what will be lost, a list that can load, fail and be empty. Some are for working with agents: tool calls on one ruler of time, a terminal that tidies up after itself, a history that shows what else an undo would take with it. No animation, chart, date or drag library comes with them. They sit on top of [shadcn/ui](https://ui.shadcn.com) and [Base UI](https://base-ui.com). Buttons, dialogs and menus stay shadcn/ui's own. Six page layouts, from a dashboard to an agent console, put them together.

**A design standard** with 62 numbered rules and a table of what to use for what. The rules that can be counted are counted by a command.

**A Skill** that teaches both to Claude Code and other tools that read Skills. Put it in your project, commit it, and ask for pages in plain words.

**An update command** for any shadcn-style component you have copied and changed, ours or not, Base UI or Radix.

## Use the components

You need React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (`base-*`).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://yihuanliu731.github.io/holdfast-ui/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/confirm
```

The built-in texts are in English and Chinese: wrap the app in `<HoldfastLocale locale="zh">` from `@/lib/holdfast-ui/labels`, or pass `labels` to a component.

The address always serves the newest components that passed every test. Without a terminal, for example in CI, the shadcn command stops when a file it needs is already there and different; `npx --no-install holdfast-ui add @holdfast-ui/confirm` (after `init`) leaves your files alone and goes on.

## Give your AI the standard

```sh
npx github:yihuanliu731/holdfast-ui#v0.3.1 init
```

It lists what it will change and asks first: a development dependency fixed to one commit, the Skill in `.agents/skills`, a link so Claude Code finds it, and a short section in `AGENTS.md` (and `CLAUDE.md`, if you have one). `--theme` also switches the whole site to our colours, `--ci` checks pull requests. `uninit` takes all of it out again.

A Skill is advice, and a model does not always take it. That is why there is a check:

```sh
npx --no-install holdfast-ui audit
```

It counts what breaks the standard, says what to use instead, and tells you what it could not look at. It cannot tell whether a page is good.

## Update what you copied

```sh
npx --no-install holdfast-ui track button dialog   # find the originals of parts you already have
npx --no-install holdfast-ui update                # bring in what is new, keep what you changed
```

`update` says so when there is a newer version of holdfast-ui itself. Then run the `init` line from above with the new number: the command, the Skill and the rules move up together, and what you changed in them stays.

How well does that work? We took the shadcn/ui components in the Base UI style as `shadcn add` first delivered them (from December 2025 on), and updated them to what it delivers now (22 December 2026). 57 have changed in between. A script changed corners, heights and shadows in the 32 of them that have any:

| | merged without help |
|---|---|
| `git merge-file` | 1 of 32 |
| [regpick](https://akariworks.dev/regpick/) 0.93 | 1 of 32 |
| holdfast-ui | 29 of 32 |

For an edit that leaves class names alone, such as one new prop, all three do equally well. The difference is one idea. A component's look sits in long lines of class names, so two unrelated edits collide in a merge that compares lines. This one merges class by class, and stops when both sides set the same thing differently. The edits were made by a script; real ones are messier, and copies that were left alone for years need more of your help. Run it yourself: `node tests/replay/run.mjs`.

When it is not sure, it writes nothing and shows you. `shadcn-sync` and `wingo-ui` solve parts of the same problem and are worth a look.

## What was tested, and what was not

Every component, automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark and with four difficult accent colours, reduced motion, 320 px, 200% zoom. In Chromium also 44 px touch targets.

The Skill was tried with one model, in eighteen fresh projects and on three sites made to look like old ones. [All results](tests/trials), including where it made no difference.

Not tested: listening with a real screen reader, real phones, and the on-screen keyboard of a real phone.

## Work on it

See [CONTRIBUTING.md](CONTRIBUTING.md). MIT licensed; [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES) lists what it is built on. Not affiliated with shadcn/ui or Base UI.
