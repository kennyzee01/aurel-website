import { DISCIPLINES, findProject } from './content/projects'

/**
 * Which top-level section a path belongs to, as the href of its navigation item ('/studio', '/engineering', '/works' …),
 * or undefined when it belongs to none (home, or an unknown page).
 *
 * Case studies on the shared template live at /works/:slug, but they belong to their project's division, not to the
 * Works archive: the division is read from the project itself (content/projects.ts). Everything else belongs to its
 * first path segment, so /studio/savora is Studio. Only the path is used, so a direct visit, a link and back/forward
 * all give the same answer.
 */
export function sectionOf(path: string): string | undefined {
  if (path === '/') return undefined
  if (path.startsWith('/works/')) {
    const project = findProject(path.slice('/works/'.length))
    return project ? DISCIPLINES[project.discipline].href : undefined
  }
  return '/' + path.split('/')[1]
}
