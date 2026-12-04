/**
 * The site's pages as the CMS sees them: each page's sections in the order the site displays them, and the source files
 * whose inline content belongs to it. Content written inside a page file is matched to its section by the content scan
 * (server/cmsScan.mjs); `files` adds whole files (section components) to a section. `fixed` sections are part of a
 * pinned, scroll-linked sequence (the homepage's logo reveals), so they keep their place and can't be hidden without
 * breaking the choreography.
 *
 * The admin-facing words (`label`, `about`, `lists`, `related`) are written for the person managing the site, not
 * for developers: they say what the visitor sees and where else its content is managed.
 */
export type SectionList = { id: string; label: string; hint?: string }
export type SectionLink = { to: string; label: string; hint?: string }
export type PageSectionDef = {
  id: string
  label: string
  /** One plain sentence: what this section shows visitors. */
  about?: string
  files?: string[]
  fixed?: boolean
  /** Lists of content (collections) edited inside this section. */
  lists?: SectionList[]
  /** Other admin areas where part of this section's content is managed. */
  related?: SectionLink[]
}
export type PageDef = { id: string; label: string; path: string; about?: string; files: string[]; sections: PageSectionDef[]; canHide?: boolean }

const shared = ['src/sections/Header.tsx', 'src/sections/Footer.tsx']

const FILTERS_LINK: SectionLink = { to: 'projects?tab=filters', label: 'Portfolio filters', hint: 'Add, rename, reorder or delete the filters above the projects.' }
const PROJECTS_LINK: SectionLink = { to: 'projects', label: 'Projects', hint: 'Add, remove, reorder or edit the projects shown here, and choose which have a published case study.' }
const STUDIO_CASES_LINK: SectionLink = { to: 'projects?tab=studio', label: 'Aurel Studio projects', hint: 'Edit the case studies shown here, their order and which are published.' }
const ENGINEERING_LINK: SectionLink = { to: 'projects?tab=engineering', label: 'Aurel Engineering projects', hint: 'Edit the case studies shown here, their order and which are published.' }

export const PAGES: PageDef[] = [
  {
    id: 'home',
    label: 'Homepage',
    path: '/',
    about: 'The first page visitors see.',
    canHide: false,
    files: ['src/App.tsx'],
    sections: [
      {
        id: 'hero',
        label: 'Hero',
        about: 'The opening headline, introduction and buttons at the top of the homepage.',
        files: ['src/sections/Hero.tsx', 'src/components/HeroCursorField.tsx'],
        lists: [{ id: 'heroMessages', label: 'Messages that follow the cursor', hint: 'Short phrases shown near the pointer as visitors move over the hero.' }],
      },
      {
        id: 'gallery',
        label: 'Project videos',
        about: 'The six project videos that drift under the hero. Each plays silently on a loop and opens a player with sound.',
        files: ['src/sections/PortfolioGallery.tsx', 'src/components/ProjectVideoPlayer.tsx'],
        lists: [{ id: 'portfolioPanels', label: 'Project Videos › Homepage gallery', hint: 'Each project’s name, video and poster. Click one to edit it.' }],
        related: [PROJECTS_LINK],
      },
      {
        id: 'showreel',
        label: 'Featured work',
        about: 'The featured project player with its film and project details.',
        files: ['src/sections/Showreel.tsx', 'src/components/NowPlaying.tsx'],
        lists: [{ id: 'featuredWork', label: 'Featured projects', hint: 'Which projects play here, in order, for each division. Open a project to change its film.' }],
        related: [PROJECTS_LINK],
      },
      { id: 'explorations', label: 'Independent explorations', about: 'Personal and self-initiated projects.', files: ['src/sections/Explorations.tsx'], lists: [{ id: 'explorations', label: 'Brands', hint: 'Each brand’s name and logo, and which of the two is shown.' }] },
      {
        id: 'studio-reveal',
        label: 'Metrics and Aurel Studio introduction',
        about: 'The key numbers, then the animated introduction to Aurel Studio.',
        files: ['src/sections/Intro.tsx', 'src/sections/DivisionIntro.tsx', 'src/components/LogoReveal.tsx'],
        fixed: true,
        lists: [
          { id: 'metrics', label: 'Metrics', hint: 'The numbers shown before the Aurel Studio introduction.' },
          { id: 'introCards', label: 'Division introduction cards', hint: 'The cards that introduce Aurel Studio and Aurel Engineering.' },
        ],
      },
      { id: 'studio-showcase', label: 'Aurel Studio work', about: 'A showcase of Aurel Studio case studies.', files: ['src/sections/DivisionShowcase.tsx'], related: [STUDIO_CASES_LINK, FILTERS_LINK] },
      {
        id: 'engineering-reveal',
        label: 'Studio quote and Aurel Engineering introduction',
        about: 'A closing quote for Aurel Studio, then the animated introduction to Aurel Engineering.',
        files: ['src/components/AurelQuote.tsx', 'src/components/quoteSource.ts'],
        fixed: true,
      },
      { id: 'engineering-showcase', label: 'Aurel Engineering work', about: 'A showcase of Aurel Engineering projects. Its wording is shared with “Aurel Studio work”.', related: [ENGINEERING_LINK, FILTERS_LINK] },
      { id: 'sketches-reveal', label: 'Engineering quote and “What it could be”', about: 'A closing quote for Aurel Engineering, then the start of “What it could be”.', fixed: true },
      { id: 'sketches', label: 'What it could be', about: 'Sketches of the kinds of things visitors could bring to Aurel.', files: ['src/sections/Sketches.tsx'] },
      { id: 'statement', label: 'Closing statement', about: 'The statement before the testimonials.', files: ['src/sections/Statement.tsx'] },
      { id: 'testimonials', label: 'Testimonials', about: 'Quotes from clients.', files: ['src/sections/Testimonials.tsx'], lists: [{ id: 'testimonials', label: 'Testimonials', hint: 'The quotes in the carousel, in order.' }] },
      {
        id: 'footer',
        label: 'Footer',
        about: 'The closing call to action and footer, shown at the bottom of every page.',
        files: [...shared, 'src/components/FooterPhysics.tsx'],
        fixed: true,
        related: [{ to: 'navigation', label: 'Navigation & Footer', hint: 'Edit the footer links, social profiles and legal links.' }],
      },
    ],
  },
  {
    id: 'studio',
    label: 'Aurel Studio',
    path: '/studio',
    about: 'The Aurel Studio division page.',
    files: ['src/pages/StudioPage.tsx'],
    sections: [
      { id: 'hero', label: 'Hero', about: 'The opening headline, introduction and buttons.' },
      {
        id: 'services',
        label: 'Services',
        about: 'What the studio does, beside one film that stays the same whichever service is chosen.',
        files: ['src/sections/ServicesFilm.tsx'],
        lists: [{ id: 'studioFilm', label: 'Showcase film', hint: 'It plays with sound where the browser allows it, with a sound on/off button.' }],
      },
      { id: 'selected-work', label: 'Selected work', about: 'The studio’s projects and case studies.', files: ['src/sections/SelectedWork.tsx'], related: [STUDIO_CASES_LINK, FILTERS_LINK] },
      { id: 'process', label: 'Process', about: 'How the studio works, step by step.' },
      { id: 'way-we-build', label: 'The way we build', about: 'Think, make, refine: how ideas become products.', files: ['src/sections/WayWeBuild.tsx'] },
      { id: 'closing', label: 'Closing quote', about: 'A closing quote before the footer.' },
    ],
  },
  {
    id: 'engineering',
    label: 'Aurel Engineering',
    path: '/engineering',
    about: 'The Aurel Engineering division page.',
    files: ['src/pages/EngineeringPage.tsx', 'src/components/EngineeringDrawings.tsx', 'src/components/Walkthrough.tsx'],
    sections: [
      { id: 'hero', label: 'Hero', about: 'The opening headline, introduction and buttons.' },
      { id: 'capabilities', label: 'Capabilities', about: 'What Aurel Engineering does, with drawings and a walkthrough.' },
      { id: 'selected-work', label: 'Selected work', about: 'Aurel Engineering projects.', related: [ENGINEERING_LINK, FILTERS_LINK] },
      { id: 'process', label: 'Process', about: 'How the engineering work is done, step by step.' },
      { id: 'closing', label: 'Closing quote', about: 'A closing quote before the footer.' },
    ],
  },
  {
    id: 'about',
    label: 'About',
    path: '/about',
    about: 'Who Aurel is and what it believes.',
    files: ['src/pages/AboutPage.tsx'],
    sections: [
      { id: 'hero', label: 'Philosophy (hero)', about: 'The opening statement of the About page.' },
      { id: 'why', label: 'Why Aurel exists' },
      { id: 'statement', label: 'What we believe' },
      { id: 'disciplines', label: 'Two disciplines', about: 'Aurel Studio and Aurel Engineering side by side.' },
      { id: 'principles', label: 'Principles', about: 'How Aurel approaches problems.' },
    ],
  },
  {
    id: 'works',
    label: 'Works',
    path: '/works',
    about: 'The archive of all work.',
    files: ['src/pages/WorksPage.tsx', 'src/components/WorksArchive.tsx'],
    sections: [
      { id: 'hero', label: 'Hero', about: 'The opening headline of the Works page.' },
      { id: 'archive', label: 'Works archive', about: 'Every piece of work, with filters.', lists: [{ id: 'works', label: 'Works', hint: 'The pieces in the archive, in order.' }] },
    ],
  },
  {
    id: 'approach',
    label: 'The way we build',
    path: '/approach',
    about: 'How Aurel works with tools and judgement.',
    files: ['src/pages/ApproachPage.tsx'],
    sections: [
      { id: 'hero', label: 'Hero' },
      { id: 'stages', label: 'Think, make, refine' },
      { id: 'split', label: 'What we do, what you do' },
    ],
  },
  {
    id: 'start',
    label: 'Start a project',
    path: '/start',
    about: 'Where every “Let’s solve it” button leads: guided questions, a direct brief, or a conversation with AU.',
    canHide: false,
    files: ['src/pages/StartPage.tsx'],
    sections: [
      {
        id: 'intro',
        label: 'Introduction',
        about: 'The headline, supporting text, the two divisions and the reassurances beside the questions.',
        fixed: true,
        lists: [{ id: 'startIntro', label: 'Introduction', hint: 'Turn off “Show metrics” to hide the numbers from the homepage.' }],
      },
      {
        id: 'questions',
        label: 'Questions and answer choices',
        about: 'Every question, its answer choices, the budget ranges, contact options, the privacy note and the invitation to chat with AU.',
        fixed: true,
        lists: [{ id: 'startQuestions', label: 'Questions', hint: 'Reword anything. Choices can be added, removed or reordered; which questions follow which stays the same.' }],
      },
      {
        id: 'confirmation',
        label: 'Confirmation',
        about: 'Shown once an enquiry has been received.',
        fixed: true,
        lists: [{ id: 'startConfirmation', label: 'Confirmation' }],
      },
    ],
  },
  {
    id: 'savora',
    label: 'Savora case study',
    path: '/studio/savora',
    about: 'A case study with its own design. Its sections are listed in the order they appear.',
    files: ['src/pages/SavoraCaseStudy.tsx'],
    sections: [],
  },
]

/** Files whose content appears on every page (the header and footer), and the templates case studies are built from. */
export const SHARED_FILES = shared
export const TEMPLATE_FILES = [
  'src/components/studio/StudioCaseStudy.tsx',
  'src/pages/CaseStudyPage.tsx',
  'src/pages/EngineeringCaseStudy.tsx',
  'src/components/CaseStudyKit.tsx',
  'src/components/PageKit.tsx',
  'src/components/RelatedProjects.tsx',
  'src/components/CaseFilm.tsx',
  'src/components/Lightbox.tsx',
  'src/components/BoardBreakdown.tsx',
]

export const pageForPath = (path: string) => PAGES.find((p) => p.path === path)
