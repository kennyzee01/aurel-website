import { usePageMeta } from '../components/usePageMeta'
import { START_INTRO } from '../content/start'
import { Footer } from '../sections/Footer'
import { Header } from '../sections/Header'
import { division, useStart } from '../start/brief'
import { StartAu } from '../start/StartAu'
import { StartFlow } from '../start/StartFlow'
import { Colophon, IntroTop, Practices } from '../start/StartIntro'
import { StartSent } from '../start/StartSent'
import { accentOf } from '../start/ui'

/*
  Start a project (/start), where every "Let's solve it" leads. Three ways in, one shared project:
    - "I have an idea": guided discovery, a question at a time
    - "I know what I need": a direct brief
    - "I'd rather talk": AU, the AI assistant, inside the page
  The visitor can move between them at any point without losing anything (start/brief.ts holds the project; AU's
  conversation is components/au/conversation.ts). Content is managed in the admin (content/start.ts).

  Composed like two facing pages of a document, not an app in a card: the introduction on the left, the conversation
  on the right, divided by one full-height hairline. Phones: the introduction's opening, then the questions, then the
  rest of the introduction, so the first question is never far away.
*/

export function StartPage() {
  const st = useStart()
  usePageMeta(`${START_INTRO.eyebrow} — Aurel Technologies`, START_INTRO.text)
  const panel = st.sent && st.mode === 'form' ? <StartSent /> : st.mode === 'au' ? <StartAu /> : <StartFlow />
  return (
    <>
      <span id="top" aria-hidden className="absolute top-0" />
      <Header />
      <main className="bg-page" style={accentOf(division(st.brief))}>
        <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] px-5 pt-10 pb-24 sm:px-8 md:px-12 md:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr_auto] lg:pt-20 lg:pb-32 xl:px-[100px]">
          <div className="lg:col-start-1 lg:row-start-1 lg:pr-14 xl:pr-20">
            <IntroTop />
          </div>
          <section
            id="start-panel"
            aria-label="Start your project"
            className="hero-rise mt-14 min-w-0 self-stretch md:mt-16 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:border-l lg:border-fg/12 lg:pl-14 xl:pl-20"
            style={{ ['--d' as string]: '300ms' }}
          >
            <div className="max-w-[680px]">{panel}</div>
          </section>
          <div className="mt-20 lg:col-start-1 lg:row-start-2 lg:mt-16 lg:pr-14 xl:pr-20">
            <Practices />
          </div>
          <div className="mt-24 lg:col-span-2 lg:row-start-3 lg:mt-28">
            <Colophon />
          </div>
        </div>
      </main>
      <Footer cta={false} />
    </>
  )
}
