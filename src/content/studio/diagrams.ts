/*
  Information architecture and flow diagrams, redrawn from the projects' own diagrams (the Figma and Behance exports
  in public/assets/studio/<slug>/flow|ia|flowchart-*.webp). Every node, label and connection is the source's; only the
  drawing is new: one grid, one type style, the case study's colours. They replace those images on the page (see
  DIAGRAMS below); an image uploaded in the admin in their place is shown instead.
*/

export type Side = 't' | 'b' | 'l' | 'r'
export type DNode = { id: string; label: string; at: [number, number]; w: number; h: number; kind?: 'root' | 'start' | 'section' | 'node' | 'key' | 'decision' }
export type DEdge = { from: string; to: string; fs?: Side; ts?: Side; via?: Array<[number, number]>; label?: string; labelAt?: [number, number]; arrow?: 'end' | 'both' | 'none' }
export type DiagramSpec = { id: string; w: number; h: number; min?: number; font?: number; nodes: DNode[]; edges: DEdge[] }

/** A small builder: nodes at centres on a grid, connectors that elbow halfway when their ends don't line up. */
function build(id: string, w: number, h: number, size: [number, number], opts: { min?: number; font?: number } = {}) {
  const nodes: DNode[] = []
  const edges: DEdge[] = []
  const get = (k: string) => nodes.find((n) => n.id === k)!
  const api = {
    n(key: string, label: string, x: number, y: number, kind?: DNode['kind'], nw = size[0], nh = size[1]) {
      nodes.push({ id: key, label, at: [x, y], w: nw, h: nh, kind })
      return api
    },
    /** Down from a's bottom to b's top. */
    down(a: string, b: string, extra: Partial<DEdge> = {}) {
      const [ax, ay] = get(a).at
      const [bx, by] = get(b).at
      const mid = (ay + get(a).h / 2 + by - get(b).h / 2) / 2
      edges.push({ from: a, to: b, fs: 'b', ts: 't', via: ax === bx ? [] : [[ax, mid], [bx, mid]], ...extra })
      return api
    },
    /** Across from a's right to b's left (or a's left to b's right when b is to the left). */
    across(a: string, b: string, extra: Partial<DEdge> = {}) {
      const [ax, ay] = get(a).at
      const [bx, by] = get(b).at
      const back = bx < ax
      const sx = ax + (back ? -1 : 1) * (get(a).w / 2)
      const ex = bx + (back ? 1 : -1) * (get(b).w / 2)
      const mid = (sx + ex) / 2
      edges.push({ from: a, to: b, fs: back ? 'l' : 'r', ts: back ? 'r' : 'l', via: ay === by ? [] : [[mid, ay], [mid, by]], ...extra })
      return api
    },
    /** One parent to several children below it, through a shared horizontal bus at `bus`. */
    fan(a: string, kids: string[], bus: number, arrow: DEdge['arrow'] = 'end') {
      const [ax] = get(a).at
      for (const k of kids) {
        const [kx] = get(k).at
        edges.push({ from: a, to: k, fs: 'b', ts: 't', via: [[ax, bus], [kx, bus]], arrow })
      }
      return api
    },
    /** A vertical chain of nodes, each joined to the next. */
    chain(keys: string[], arrow: DEdge['arrow'] = 'none') {
      for (let i = 1; i < keys.length; i++) api.down(keys[i - 1], keys[i], { arrow })
      return api
    },
    e(edge: DEdge) {
      edges.push(edge)
      return api
    },
    done: (): DiagramSpec => ({ id, w, h, nodes, edges, ...opts }),
  }
  return api
}

/* Passpadi — information architecture. */
const passpadi = build('passpadi-ia', 1180, 900, [200, 84], { min: 760, font: 17 })
  .n('root', 'Passpadi', 450, 110, 'root', 240, 120)
  .n('home', 'Home', 140, 110, 'section')
  .n('study', 'Study', 760, 110, 'section')
  .n('profile', 'Profile', 1040, 110, 'section')
  .n('snap', 'Snap\nquestion', 140, 345, 'decision', 190, 160)
  .n('solve', 'Get step-by-step\nsolution', 450, 345, 'node', 240, 84)
  .n('upload', 'Upload\ndocument', 140, 585, 'decision', 190, 160)
  .n('sum', 'Summarize\nmaterial', 450, 585, 'node', 240, 84)
  .n('turn', 'Turn note to\nquestion', 760, 585, 'node', 240, 84)
  .n('recent', 'View recent\nquiz', 140, 800)
  .across('root', 'home')
  .across('root', 'study')
  .across('study', 'profile')
  .down('home', 'snap')
  .across('snap', 'solve')
  .down('snap', 'upload')
  .across('upload', 'sum')
  .across('sum', 'turn')
  .down('upload', 'recent')
  .done()

/* SureSay — information architecture: four tabs, and the business profile beside Profile. */
const ssCols = [130, 380, 630, 880, 1130]
const ss = build('suresay-ia', 1260, 860, [210, 54], { min: 900, font: 16 })
  .n('root', 'SureSay', 505, 60, 'root', 200, 76)
  .n('home', 'Home', ssCols[0], 200, 'section')
  .n('search', 'Search', ssCols[1], 200, 'section')
  .n('review', 'Review', ssCols[2], 200, 'section')
  .n('profile', 'Profile', ssCols[3], 200, 'section')
  .n('biz', 'Business Profile', ssCols[4], 200, 'section')
const ssLists: Array<[string, number, string[]]> = [
  ['home', 0, ['Notification', 'Search', 'Menu', 'Categories', 'Trending', 'Local', 'Recents']],
  ['search', 1, ['Most Searched', 'Filter', 'Recent']],
  ['review', 2, ['Recent Reviews', 'Top Picks', 'Filter', 'Leave a review']],
  ['profile', 3, ['Bookmark', 'Review Overview', 'Near You', 'Settings', 'Dark mode', 'FAQs']],
  ['biz', 4, ['Manage Reviews', 'Business Insights', 'Feedback']],
]
for (const [parent, col, items] of ssLists) {
  const keys = items.map((t, i) => {
    const k = `${parent}-${i}`
    ss.n(k, t, ssCols[col], 290 + i * 80)
    return k
  })
  ss.chain([parent, ...keys])
}
const suresayIa = ss.fan('root', ['home', 'search', 'review', 'profile'], 130).across('profile', 'biz').done()

/* SureSay — the review flow (the source's positions, on a tidier grid). */
const sx = (x: number) => Math.round((x - 140) * 0.85 + 60)
const sy = (y: number) => Math.round((y - 40) * 0.85 + 30)
const suresayFlow = build('suresay-flow', 1660, 860, [160, 62], { min: 980, font: 15 })
  .n('start', 'Start', sx(232), sy(98), 'start', 130, 62)
  .n('explore', 'Explore reviews', sx(473), sy(98))
  .n('view', 'View reviews', sx(877), sy(98))
  .n('interact', 'Interact with\nreviews', sx(877), sy(272), 'decision', 170, 130)
  .n('vote', 'Upvote, downvote\nor comment', sx(640), sy(272), 'node', 170, 66)
  .n('flag', 'Flag or bookmark\nreview', sx(1110), sy(272), 'node', 170, 66)
  .n('enter', 'Enter review', sx(877), sy(446))
  .n('error', 'Show error', sx(600), sy(446))
  .n('receipt', 'Upload\nreceipt', sx(1210), sy(446), 'decision', 150, 116)
  .n('upload', 'Upload', sx(1210), sy(643))
  .n('check', 'Check status', sx(1520), sy(643))
  .n('status', 'Status?', sx(1520), sy(800), 'decision', 150, 116)
  .n('wait', 'Wait for update', sx(1840), sy(800))
  .n('updates', 'View updates', sx(1520), sy(964), 'key')
  .across('start', 'explore')
  .across('explore', 'view', { label: 'Select category', labelAt: [(sx(473) + sx(877)) / 2, sy(98)] })
  .down('view', 'interact', { label: 'Choose review', labelAt: [sx(877), (sy(98) + sy(272)) / 2] })
  .across('interact', 'vote', { arrow: 'both' })
  .across('interact', 'flag', { arrow: 'both' })
  .down('interact', 'enter', { label: 'Leave a review', labelAt: [sx(877), (sy(272) + sy(446)) / 2 + 12] })
  .across('error', 'enter', { label: 'Retry', labelAt: [(sx(600) + sx(877)) / 2, sy(446)] })
  .across('enter', 'receipt', { label: 'Submit review', labelAt: [(sx(877) + sx(1210)) / 2, sy(446)] })
  .down('receipt', 'upload', { label: 'Yes', labelAt: [sx(1210), (sy(446) + sy(643)) / 2 + 10] })
  .e({ from: 'receipt', to: 'check', fs: 'r', ts: 't', via: [[sx(1520), sy(446)]], label: 'No', labelAt: [sx(1520), sy(520)] })
  .across('upload', 'check', { label: 'Track status', labelAt: [(sx(1210) + sx(1520)) / 2, sy(643)] })
  .down('check', 'status', { label: 'Status updated?', labelAt: [sx(1520), (sy(643) + sy(800)) / 2 - 6] })
  .across('status', 'wait', { label: 'No', labelAt: [(sx(1520) + sx(1840)) / 2, sy(800)] })
  .e({ from: 'wait', to: 'check', fs: 't', ts: 'r', via: [[sx(1840), sy(720)], [sx(1660), sy(720)], [sx(1660), sy(643)]], label: 'Check again', labelAt: [sx(1750), sy(720)] })
  .down('status', 'updates', { label: 'Yes', labelAt: [sx(1520), (sy(800) + sy(964)) / 2 + 8] })
  .e({ from: 'updates', to: 'explore', fs: 'l', ts: 'b', via: [[sx(473), sy(964)]] })
  .done()

/* Grouby — the user flow. */
const gx = (x: number) => Math.round((x - 100) * 1.25 + 30)
const gy = (y: number) => Math.round((y - 30) * 1.2 + 10)
const g = build('grouby-flow', 1490, 1430, [150, 58], { min: 960, font: 15 })
  .n('launch', 'App launch', gx(300), gy(68), 'start')
  .n('onboard', 'Onboarding', gx(300), gy(146))
  .n('account', 'Select account\ntype', gx(300), gy(223), 'key', 150, 64)
  .n('assistant', 'Shopping\nassistant', gx(178), gy(290), 'section', 150, 64)
  .n('buyer', 'Buyer', gx(448), gy(290), 'section')
  .n('login', 'Sign up / Login', gx(448), gy(381))
  .n('home', 'Home', gx(220), gy(493), 'section')
  .n('order', 'Order', gx(417), gy(493), 'section')
  .n('wallet', 'Wallet', gx(614), gy(493), 'section')
  .n('profile', 'Profile', gx(810), gy(493), 'section')
  .n('location', 'Choose location', gx(220), gy(579))
  .n('notif', 'Notification', gx(220), gy(680))
  .n('search', 'Search', gx(220), gy(781))
  .n('cats', 'Categories', gx(220), gy(881))
  .n('reorder', 'Reorder groceries', gx(220), gy(982))
  .n('all', 'All products', gx(220), gy(1083))
  .n('details', 'View product\ndetails', gx(417), gy(881), 'node', 150, 64)
  .n('cart', 'Add to cart', gx(417), gy(982))
  .n('fav', 'Add to favourite', gx(417), gy(1083))
  .n('viewcart', 'View cart', gx(614), gy(982), 'key')
  .n('shopper', 'Select shopper', gx(810), gy(781))
  .n('options', 'View options', gx(810), gy(881))
  .n('qty', 'Add quantity', gx(810), gy(982))
  .n('delete', 'Delete item', gx(810), gy(1083))
  .n('total', 'View total cost', gx(810), gy(1184))
  .n('confirm', 'Send for\nconfirmation', gx(1007), gy(982), 'decision', 170, 110)
  .n('send', 'Send to personal\nshopper for\nconfirmation', gx(1170), gy(982) + 0, 'section', 170, 84)
  .n('continue', 'Continue\nshopping', gx(1007), gy(1133), 'section', 150, 64)
  .chain(['launch', 'onboard', 'account'], 'end')
  .fan('account', ['assistant', 'buyer'], gy(262))
  .down('buyer', 'login')
  .fan('login', ['home', 'order', 'wallet', 'profile'], gy(437))
  .chain(['home', 'location', 'notif', 'search', 'cats', 'reorder', 'all'], 'end')
  .across('cats', 'details')
  .down('details', 'cart')
  .across('reorder', 'cart')
  .across('all', 'fav')
  .down('fav', 'cart', { fs: 't', ts: 'b', via: [] })
  .across('cart', 'viewcart')
  .across('viewcart', 'qty')
  .chain(['shopper', 'options', 'qty', 'delete', 'total'])
  .e({ from: 'shopper', to: 'confirm', fs: 'r', ts: 't', via: [[gx(1007), gy(781)]] })
  .e({ from: 'options', to: 'confirm', fs: 'r', ts: 't', via: [[gx(1007), gy(881)]], arrow: 'none' })
  .across('qty', 'confirm')
  .e({ from: 'delete', to: 'confirm', fs: 'r', ts: 'l', via: [[gx(909), gy(1083)], [gx(909), gy(982)]], arrow: 'none' })
  .e({ from: 'total', to: 'confirm', fs: 'r', ts: 'l', via: [[gx(909), gy(1184)], [gx(909), gy(982)]], arrow: 'none' })
  .across('confirm', 'send', { label: 'Yes', labelAt: [(gx(1007) + 85 + gx(1170) - 85) / 2, gy(982) - 18] })
  .down('confirm', 'continue', { label: 'No', labelAt: [gx(1007) + 24, (gy(982) + 55 + gy(1133) - 32) / 2] })
  .done()

/* Homiez — the user flow. */
const hx = (x: number) => x - 90
const hy = (y: number) => Math.round((y - 60) * 1.05)
const hm = build('homiez-flow', 1640, 1230, [136, 60], { min: 1000, font: 15 })
  .n('launch', 'App launch', hx(853), hy(105), 'start')
  .n('onboard', 'Onboarding', hx(853), hy(203))
  .n('post', 'Create a\npost?', hx(853), hy(305), 'decision', 150, 100)
  .n('create', 'Create post', hx(1060), hy(305))
  .n('dash', 'Dashboard', hx(853), hy(420), 'key')
  .n('home', 'Home', hx(485), hy(552), 'section')
  .n('saved', 'Saved', hx(744), hy(552), 'section')
  .n('messages', 'Messages', hx(1003), hy(552), 'section')
  .n('profile', 'Profile', hx(1262), hy(552), 'section')
  .n('send', 'Send messages\nor call', hx(1003), hy(655), 'node', 150, 64)
  .n('loc', 'Select location', hx(192), hy(924))
  .n('search', 'Search', hx(340), hy(924))
  .n('notif', 'Notification', hx(488), hy(924))
  .n('mate', 'Find roommate', hx(638), hy(924))
  .n('room', 'Find a room', hx(786), hy(924))
  .n('mpost', 'Manage post', hx(958), hy(924))
  .n('rate', 'Rate your\nexperience', hx(1120), hy(924))
  .n('edit', 'Edit profile', hx(1281), hy(924))
  .n('habit', 'Edit habit', hx(1443), hy(924))
  .n('mpost2', 'Manage post', hx(1605), hy(924))
  .n('filter', 'Filter', hx(340), hy(1057))
  .n('viewp', 'View profile', hx(638), hy(1057), 'key')
  .n('msg', 'Message', hx(567), hy(1190))
  .n('read', 'Mark as read', hx(709), hy(1190))
  .chain(['launch', 'onboard', 'post'], 'end')
  .across('post', 'create', { label: 'Yes', labelAt: [(hx(853) + 75 + hx(1060) - 68) / 2, hy(305) - 16] })
  .down('post', 'dash', { label: 'No', labelAt: [hx(853) + 22, (hy(305) + 50 + hy(420) - 30) / 2] })
  .e({ from: 'create', to: 'dash', fs: 'b', ts: 'r', via: [[hx(1060), hy(420)]] })
  .fan('dash', ['home', 'saved', 'messages', 'profile'], hy(486))
  .down('messages', 'send')
  .fan('home', ['loc', 'search', 'notif', 'mate', 'room'], hy(800))
  .fan('profile', ['mpost', 'rate', 'edit', 'habit', 'mpost2'], hy(800))
  .down('search', 'filter')
  .across('filter', 'viewp')
  .down('mate', 'viewp')
  .fan('viewp', ['msg', 'read'], hy(1124))
  .done()

/** Diagrams by `<slug>/<image name>`: drawn in place of that image. */
export const DIAGRAMS: Record<string, DiagramSpec> = {
  'passpadi/ia': passpadi,
  'suresay/ia': suresayIa,
  'suresay/flowchart': suresayFlow,
  'grouby/flow': g,
  'homiez/flow': hm,
}
