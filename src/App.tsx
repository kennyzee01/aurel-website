import { useEffect, type ComponentType } from 'react'
import { Footer } from './sections/Footer'
import { DivisionIntro } from './sections/DivisionIntro'
import { Header } from './sections/Header'
import { Hero } from './sections/Hero'
import { LogoReveal } from './components/LogoReveal'
import { Intro } from './sections/Intro'
import { PortfolioGallery } from './sections/PortfolioGallery'
import { Showreel } from './sections/Showreel'
import { Explorations } from './sections/Explorations'
import { Sketches, SketchesIntro } from './sections/Sketches'
import { Testimonials } from './sections/Testimonials'
import { Statement } from './sections/Statement'
import { DivisionQuote, DivisionShowcase } from './sections/DivisionShowcase'
import { SavoraCaseStudy } from './pages/SavoraCaseStudy'
import { StudioPage } from './pages/StudioPage'
import { EngineeringPage } from './pages/EngineeringPage'
import { AboutPage } from './pages/AboutPage'
import { WorksPage } from './pages/WorksPage'
import { CaseStudyPage } from './pages/CaseStudyPage'
import { EngineeringCaseStudy } from './pages/EngineeringCaseStudy'
import { ApproachPage } from './pages/ApproachPage'
import { StartPage } from './pages/StartPage'
import { findProject, type Project } from './content/projects'
import { findStudioCase } from './content/studio'
import type { StudioCase } from './content/studio/types'
import { caseStudyPublished } from './content/portfolio'
import { StudioCaseStudy } from './components/studio/StudioCaseStudy'
import { installRouter, usePath } from './router'
import { PageSections, S } from './cms/Sections'
import { cmsDoc, isPreview } from './cms/boot'
import { pageForPath } from './cms/pages'

/** Pages, by path. Case studies without a bespoke page use the shared template at /works/:slug. Anything else renders home. */
const PAGES: Record<string, ComponentType> = {
  '/studio': StudioPage,
  '/engineering': EngineeringPage,
  '/about': AboutPage,
  '/works': WorksPage,
  '/approach': ApproachPage,
  '/studio/savora': SavoraCaseStudy,
  '/start': StartPage,
}

/** In an admin preview only: a project left out of the public content because it is hidden, read from the draft. */
function draftOnly<T>(collection: 'projects' | 'studioCases', slug: string | undefined): T | undefined {
  if (!isPreview() || !slug) return undefined
  const list = cmsDoc().data?.[collection]
  return Array.isArray(list) ? (list as Array<{ slug?: string }>).find((x) => x?.slug === slug) as T | undefined : undefined
}

export default function App() {
  useEffect(installRouter, [])
  const path = usePath()
  // A page unpublished in the admin is treated as not found (it shows the homepage), like any unknown path.
  const hidden = cmsDoc().pages[pageForPath(path)?.id ?? '']?.status === 'hidden'
  // A project whose case study is switched off in the admin has no case-study page (it may still be in Featured Work).
  const slug = /^\/(studio|works)\/([^/]+)$/.exec(path)?.[2]
  // Previewing from the admin, a project that isn't published yet still opens on its own page (from the draft), so it
  // can be checked before it goes live. It stays out of every listing, as it will be on the website.
  const unpublished = !!slug && !caseStudyPublished(slug) && !isPreview()
  if (unpublished) return <Home key="home" />
  const Page = hidden ? undefined : PAGES[path]
  const project = path.startsWith('/works/') ? (findProject(path.slice('/works/'.length)) ?? draftOnly<Project>('projects', slug)) : undefined
  // Keyed by path, so each page mounts fresh (its entrance plays and its scroll effects start clean).
  if (Page) return <Page key={path} />
  // Aurel Studio case studies on the shared template (content/studio).
  const studioCase = path.startsWith('/studio/') ? (findStudioCase(path.slice('/studio/'.length)) ?? draftOnly<StudioCase>('studioCases', slug)) : undefined
  if (studioCase) return <StudioCaseStudy key={path} cs={studioCase} />
  // Engineering projects with a detailed study get the engineering case study; everything else the shared template.
  if (project?.engineering) return <EngineeringCaseStudy key={path} project={{ ...project, engineering: project.engineering }} />
  if (project) return <CaseStudyPage key={path} project={project} />
  return <Home key="home" />
}

function Home() {
  // Arriving from another page with a hash (e.g. /#studio-work): jump there once the page has laid out.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'auto' }), 60)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <>
      <Header />
      <main>
        <PageSections page="home">
          <S id="hero">
            <Hero />
          </S>
          <S id="gallery">
            <PortfolioGallery />
          </S>
          <S id="showreel">
            <Showreel />
          </S>
          <S id="explorations">
            <Explorations />
          </S>
          <S id="studio-reveal">
            <LogoReveal ringColor="#CFA3DA" intro={<Intro />} next={<DivisionIntro id="studio-intro" division="studio" title="Aurel Studio" />} />
          </S>
          <S id="studio-showcase">
            <DivisionShowcase division="studio" />
          </S>
          <S id="engineering-reveal">
            <LogoReveal
              shape="circle"
              ringColor="#06B211"
              anchorId="engineering"
              stageClassName="bg-surface"
              intro={<DivisionQuote division="studio" />}
              next={<DivisionIntro id="engineering-intro" division="engineering" title="Aurel Engineering" />}
            />
          </S>
          <S id="engineering-showcase">
            <DivisionShowcase division="engineering" />
          </S>
          <S id="sketches-reveal">
            <LogoReveal shape="star" ringColor="#06B211" anchorId="work" stageClassName="bg-surface" intro={<DivisionQuote division="engineering" />} next={<SketchesIntro />} />
          </S>
          <S id="sketches">
            <Sketches />
          </S>
          <S id="statement">
            {/* White on the homepage, so the bento above runs into it on one uninterrupted white page. */}
            <Statement className="bg-surface" />
          </S>
          <S id="testimonials">
            <Testimonials />
          </S>
          <S id="footer">
            <Footer />
          </S>
        </PageSections>
      </main>
    </>
  )
}
