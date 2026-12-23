import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { HERO_STAGE, REPORT_STAGE, STRIP } from './stages'

/*
 * The shape of every page while it loads. These are also written into index.html when the site is built
 * (see vite.config.ts), so they show before any script has arrived. Keep them free of hooks and data,
 * and give each block the same text size and spacing as the content it stands for.
 */

/** A line of text to come. It takes the full line height of its text size, so the real text lands in the same place. */
const Line = ({ w, className = '' }: { w: string; className?: string }) => (
  <div className={`flex h-[1lh] items-center ${className}`}>
    <div className="skeleton h-[0.68em]" style={{ width: w }} />
  </div>
)
const Lines = ({ widths, className = '' }: { widths: string[]; className?: string }) => (
  <div className={className}>
    {widths.map((w, index) => (
      <Line key={index} w={w} />
    ))}
  </div>
)
/** Announces the wait, and hides the shapes from screen readers. */
export const Loading = ({ label, name, children }: { label: string; name?: string; children: ReactNode }) => (
  <div role="status" data-skeleton={name ?? 'part'}>
    <span className="sr-only">{label}</span>
    <div aria-hidden>{children}</div>
  </div>
)
const Block = ({ className }: { className: string }) => <div className={`skeleton ${className}`} />
const H1 = 'text-4xl md:text-5xl'

function Header({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-7">
      <Line w={title} className={H1} />
      {intro && <Line w={intro} className="mt-1.5" />}
    </div>
  )
}

export function PublicListSkeleton() {
  return (
    <div>
      {['62%', '70%', '48%'].map((w) => (
        <div key={w} className="grid items-center gap-x-10 gap-y-4 border-t border-ink/15 py-6 md:grid-cols-[minmax(0,1fr)_clamp(15rem,26vw,28rem)] md:py-8">
          <div className="max-md:order-2">
            <Line w={w} className="text-2xl md:text-4xl" />
            <Line w="38%" className="mt-3 text-lg md:text-xl" />
            <Line w="11rem" className="mt-3" />
          </div>
          <Block className="aspect-[16/9]" />
        </div>
      ))}
    </div>
  )
}

export function CheckListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="border-b border-ink/15">
      <div className="hidden pb-2.5 lg:block">
        <Line w="3rem" className="text-sm" />
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="grid gap-x-4 gap-y-2 border-t border-ink/15 py-4 lg:grid-cols-[minmax(0,1fr)_5.5rem_9.5rem_7rem_2.75rem] lg:items-center">
          <div className="flex items-center gap-4 sm:gap-6">
            <Block className="h-14 w-20 shrink-0 sm:h-20 sm:w-34" />
            <div className="flex-1">
              <Line w={['70%', '85%', '60%'][index % 3]} className="leading-snug sm:text-lg" />
              <Line w="35%" className="leading-snug sm:hidden" />
              <Line w="45%" className="mt-0.5 max-sm:text-sm" />
            </div>
          </div>
          <Line w="4rem" className="max-lg:hidden" />
          <Line w="6.5rem" className="max-lg:text-sm" />
          <Line w="5rem" className="text-sm max-lg:hidden" />
        </div>
      ))}
    </div>
  )
}

/** The dark stage and the input under it. */
export function HeroSkeleton({ stage }: { stage: string }) {
  return (
    <div className={`on-photo relative bg-night-2 ${stage}`}>
      <div className="absolute top-(--top) left-(--edge) max-md:right-(--edge) md:w-[38%]">
        <Line w="9rem" />
        <Lines widths={['95%', '70%']} className="mt-1.5 text-4xl leading-[1.15] xl:text-5xl" />
      </div>
      <div className="absolute max-md:inset-x-(--edge) max-md:bottom-[calc(var(--bottom)+3rem)] md:top-(--top) md:left-[calc(50%+3rem)] md:w-[36%]">
        <Line w="8rem" />
        <Lines widths={['90%', '75%']} className="mt-1.5 text-3xl leading-[1.15] md:text-4xl xl:text-5xl" />
      </div>
    </div>
  )
}

export function StripSkeleton() {
  return (
    <div className={`on-photo flex flex-col gap-px bg-night lg:flex-row ${STRIP}`}>
      {['80%', '70%', '85%'].map((w) => (
        <div key={w} className="flex flex-1 flex-col justify-end bg-night-2 p-5 max-lg:h-88 max-lg:flex-none sm:px-(--page) sm:pb-9 lg:px-9">
          <Line w={w} className="text-2xl xl:text-3xl" />
          <Line w="55%" className="mt-2 text-lg leading-snug" />
          <Line w="9rem" className="mt-3" />
        </div>
      ))}
    </div>
  )
}

function Home() {
  return (
    <>
      <div className="bg-night">
        <HeroSkeleton stage={HERO_STAGE} />
      </div>
    </>
  )
}

function Explore() {
  return (
    <div className="page pt-9 pb-20">
      <Header title="16rem" intro="15rem" />
      <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <Block className="h-12" />
        <Block className="h-12" />
      </div>
      <PublicListSkeleton />
    </div>
  )
}

export function ReportSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <Line w="8rem" className="h-11!" />
        <Block className="h-11 w-36" />
      </div>
      <Line w="65%" className={`mt-6 ${H1}`} />
      <Line w="18rem" className="mt-4" />
      <div className="mt-7">
        <HeroSkeleton stage={REPORT_STAGE} />
      </div>
      <div className="mt-12 grid items-start gap-x-14 gap-y-10 lg:grid-cols-[56fr_44fr]">
        <div>
          <Line w="60%" className="text-5xl leading-none md:text-6xl" />
          <Lines widths={['95%', '70%']} className="mt-6 text-xl leading-relaxed" />
          <Lines widths={['45%', '85%', '75%']} className="mt-6" />
        </div>
        <Block className="aspect-video" />
      </div>
    </div>
  )
}

function Guide() {
  return (
    <div>
      <Line w="85%" className={`sm:hidden ${H1}`} />
      <Lines widths={['min(30rem,90%)', 'min(34rem,100%)']} className={H1} />
      <Lines widths={['95%', '100%']} className="mt-4 text-lg sm:hidden" />
      <Lines widths={['min(38rem,100%)', 'min(28rem,80%)']} className="mb-12 text-lg sm:mt-4" />
      {[5, 6].map((rows) => (
        <div key={rows} className="grid gap-x-12 gap-y-4 border-t border-line py-10 lg:grid-cols-[1fr_2fr]">
          <Line w="13rem" className="text-2xl" />
          <div className="divide-y divide-line">
            {Array.from({ length: rows }, (_, index) => (
              <div key={index} className="grid gap-2 py-3.5 first:pt-0 sm:grid-cols-[10rem_1fr]">
                <Line w="6.5rem" />
                <Line w={index % 2 ? '70%' : '55%'} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Evidence() {
  return (
    <div className="page max-w-3xl pt-10 pb-20">
      <Lines widths={['95%', '55%']} className="mb-8 p-4" />
      <Lines widths={['100%', '45%']} className="text-4xl" />
      <Line w="13rem" className="mt-2" />
      <Lines widths={['100%', '60%']} className="mt-6 text-lg" />
    </div>
  )
}

const Tabs = () => (
  <div className="flex h-12.25 items-center gap-8 border-b border-brand/20 px-3 sm:px-5">
    <Line w="4rem" />
    <Line w="4rem" />
    <Line w="7rem" />
  </div>
)
const InputRow = () => (
  <div className="flex flex-col gap-3 sm:flex-row">
    <Block className="h-12 flex-1 max-sm:flex-none" />
    <Block className="h-12 sm:w-36" />
  </div>
)

function Dashboard() {
  return (
    <>
      <Header title="15rem" />
      <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[7fr_3fr]">
        <div>
          <Line w="80%" className="text-3xl sm:hidden" />
          <Line w="min(28rem,55%)" className="mb-5 text-3xl md:text-4xl" />
          <Tabs />
          <div className="min-h-48 pt-5 sm:min-h-32">
            <InputRow />
            <Line w="16rem" className="mt-1.5 text-sm" />
          </div>
        </div>
      </div>
      <div className="mt-14 mb-4 flex h-11 items-center justify-between">
        <Line w="11rem" className="text-2xl" />
        <Line w="5rem" />
      </div>
      <CheckListSkeleton />
    </>
  )
}

function NewCheck() {
  return (
    <>
      <Header title="15rem" intro="18rem" />
      <div className="h-8 sm:hidden" />
      <Tabs />
      <Line w="11rem" className="mt-5 mb-2" />
      <InputRow />
      <div className="mt-16">
        <Line w="11rem" className="text-2xl md:text-3xl" />
        <Line w="min(34rem,90%)" className="mt-1" />
        <div className="mt-5 grid gap-x-10 border-b border-ink/15 sm:grid-cols-2">
          {Array.from({ length: 8 }, (_, index) => (
            <Line key={index} w={index % 2 ? '35%' : '50%'} className="h-14.25! border-t border-ink/15" />
          ))}
        </div>
      </div>
    </>
  )
}

export function ProgressSkeleton() {
  return (
    <>
      <Header title="min(30rem,90%)" />
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <Block className="aspect-video" />
        <div>
          {['55%', '70%', '60%', '45%'].map((w) => (
            <div key={w} className="flex gap-4 pb-8 last:pb-0">
              <Block className="size-9 shrink-0 rounded-full!" />
              <div className="flex-1 pt-1">
                <Line w={w} className="text-lg leading-snug" />
                <Line w="80%" className="text-sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 border-t border-ink/15 pt-6">
        <Line w="10rem" />
        <Line w="60%" className="mt-1 text-3xl leading-tight md:text-4xl" />
      </div>
    </>
  )
}

function History() {
  return (
    <>
      <Header title="12rem" intro="17rem" />
      <div className="@container mb-6">
        <div className="grid grid-cols-[1fr_auto] items-end gap-3 md:grid-cols-2 @[50rem]:grid-cols-4 @[62rem]:grid-cols-[1.1fr_repeat(4,1fr)]">
          {[0, 1, 2, 3, 4].map((index) => (
            <div key={index} className={index ? 'max-md:hidden' : 'md:col-span-2 @[50rem]:col-span-4 @[62rem]:col-span-1'}>
              <Line w="3.5rem" className="mb-1 text-sm" />
              <Block className="h-12" />
            </div>
          ))}
          <Block className="h-12 w-28 md:hidden" />
        </div>
      </div>
      <Line w="4.5rem" className="mb-3 h-11! text-sm" />
      <CheckListSkeleton rows={6} />
    </>
  )
}

function Saved() {
  return (
    <>
      <Header title="10rem" intro="17rem" />
      <CheckListSkeleton rows={3} />
    </>
  )
}

function Settings() {
  return (
    <>
      <Header title="13rem" />
      {[1, 2, 1, 1].map((controls, index) => (
        <div key={index} className="grid gap-4 border-t border-line py-7 md:grid-cols-2">
          <div>
            <Line w="8rem" className="text-lg" />
            <Lines widths={['min(22rem,90%)', 'min(12rem,60%)']} className="mt-1 text-sm" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: controls }, (_, control) => (
              <Block key={control} className="h-11 w-44" />
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

const wrapped = (className: string, body: ReactNode) => <div className={className}>{body}</div>

/** First match wins. `site` pages have the public header, `app` pages the sidebar. */
const PAGES: { path: RegExp; shell: 'home' | 'site' | 'app'; name: string; body: ReactNode }[] = [
  { path: /^\/$/, shell: 'home', name: 'home', body: <Home /> },
  { path: /^\/explore\/?$/, shell: 'site', name: 'explore', body: <Explore /> },
  { path: /^\/explore\/./, shell: 'site', name: 'public-report', body: wrapped('page pt-6 pb-16', <ReportSkeleton />) },
  { path: /^\/how-it-works/, shell: 'site', name: 'guide', body: wrapped('page pt-10 pb-20', <Guide />) },
  { path: /^\/demo\//, shell: 'site', name: 'evidence', body: <Evidence /> },
  { path: /^\/dashboard/, shell: 'app', name: 'dashboard', body: <Dashboard /> },
  { path: /^\/checks\/new/, shell: 'app', name: 'new-check', body: <NewCheck /> },
  { path: /^\/checks\//, shell: 'app', name: 'progress', body: <ProgressSkeleton /> },
  { path: /^\/reports\//, shell: 'app', name: 'report', body: <ReportSkeleton /> },
  { path: /^\/history/, shell: 'app', name: 'history', body: <History /> },
  { path: /^\/saved/, shell: 'app', name: 'saved', body: <Saved /> },
  { path: /^\/settings/, shell: 'app', name: 'settings', body: <Settings /> },
  { path: /^\/help/, shell: 'app', name: 'help', body: <Guide /> },
]

export const pageFor = (pathname: string) => PAGES.find(({ path }) => path.test(pathname))

/** The page's content only, for when its header or sidebar is already on screen. */
export function PageSkeleton({ pathname, label }: { pathname: string; label: string }) {
  const page = pageFor(pathname)
  return (
    <Loading label={label} name={page?.name}>
      {page?.body}
    </Loading>
  )
}

/** The whole screen: header or sidebar, and the page. */
export function ScreenSkeleton({ pathname, label = '' }: { pathname: string; label?: string }) {
  const shell = pageFor(pathname)?.shell ?? 'site'
  const page = <PageSkeleton pathname={pathname} label={label} />
  if (shell === 'app')
    return (
      <div className="app-shell min-h-dvh md:grid md:gap-2 md:bg-canvas md:p-2">
        <div aria-hidden className="on-photo sticky top-2 hidden h-[calc(100dvh-1rem)] flex-col justify-between overflow-hidden rounded-capsule bg-night p-3 text-white md:flex">
          <div>
            <div className="mt-2.5 mb-6 ml-1.5">
              <Logo />
            </div>
            {['60%', '65%', '45%', '40%'].map((w) => (
              <Line key={w} w={w} className="mb-1 h-12! px-3.5" />
            ))}
          </div>
          <div>
            <Block className="mb-2 h-11 rounded-control!" />
            <Line w="50%" className="mb-1 h-12! px-3.5" />
            <Line w="35%" className="h-12! px-3.5" />
          </div>
        </div>
        <div aria-hidden className="sticky top-3 mx-3 mt-3 flex h-14 items-center rounded-capsule bg-night pl-4 text-white md:hidden">
          <Logo />
        </div>
        <div className="min-w-0 md:rounded-capsule md:bg-white">
          <div className="page max-w-none pt-6 pb-20 md:pt-9 lg:px-10">{page}</div>
        </div>
      </div>
    )
  return (
    <div className="relative min-h-dvh bg-ground">
      <div aria-hidden className={shell === 'home' ? 'on-photo absolute inset-x-0 top-0 z-10 text-white' : 'text-ink'}>
        <div className="page flex h-17 items-start py-3">
          <div className="mt-1 w-55">
            <Logo />
          </div>
          <Line w="14rem" className="h-11! max-md:hidden" />
          <Block className="ml-auto h-11 w-40 rounded-control! max-md:w-36" />
        </div>
      </div>
      {page}
    </div>
  )
}

/** One of each, for index.html. */
export const SCREENS = ['/', '/explore', '/explore/x', '/how-it-works', '/demo/x', '/dashboard', '/checks/new', '/checks/x', '/reports/x', '/history', '/saved', '/settings', '/help'].map(
  (pathname) => ({ pattern: pageFor(pathname)!.path.source, element: <ScreenSkeleton pathname={pathname} /> }),
)
