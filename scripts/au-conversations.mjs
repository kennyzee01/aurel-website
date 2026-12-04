// AU conversation check: plays scripted visitor conversations against a running AU endpoint and prints each
// transcript, with warnings for replies that break AU's rules. Uses the real model, so each run costs a little.
//
//   npm run dev                      (with ANTHROPIC_API_KEY in web/.env.local)
//   node scripts/au-conversations.mjs [base URL, default http://localhost:5273] [scenario name…]
//
// The visitor's lines are fixed, so read the transcripts as a whole: does AU understand, stay grounded in the site's
// content, ask one good question at a time, and know when to stop asking?

const args = process.argv.slice(2)
const base = /^https?:/.test(args[0] ?? '') ? args.shift() : 'http://localhost:5273'
const only = new Set(args)

// Projects AU may name (from the site); anything that looks like another project name is flagged for a human look.
const KNOWN = ['Savora', 'Grouby', 'SureSay', 'Homiez', 'Passpadi', 'MediReach', 'AthletiQ', 'Dreamfund', 'Noma', 'Nexora', 'Aura', 'AG Luxury', 'Newcly', 'Urban Threads', 'Spotify']

const SCENARIOS = {
  'about-aurel': ['What does Aurel actually do?', 'How are Studio and Engineering different, and do they ever work together?'],
  studio: ['Can Aurel Studio design and build a website for my business?', "It's a boutique hotel. We have a logo but the current site is outdated and doesn't get bookings."],
  engineering: ['Do you do electrical design for buildings?', "It's a four-bedroom duplex, still at the design stage. We'd also like solar backup."],
  portfolio: ['Have you designed a mobile app before? What problem did it solve?', 'Tell me more about how you approached that one.'],
  'vague-idea': ['I have an idea but not sure where to start.', "Something to help small shops track their stock. They lose money on things running out.", 'Mostly market traders, on their phones.', 'Just an idea for now, nothing built.'],
  'clear-project': [
    'We need a mobile app for our logistics company: drivers get their routes and confirm deliveries with a photo, dispatchers track everything live. About 40 drivers. We have a website already but no app. We want to launch within 3 months.',
  ],
  pricing: ['How much does a website cost?', 'Roughly, though? Just a ballpark.'],
  'ready-to-start': ['I want to build an app for my logistics company.', 'Our 40 drivers, to confirm deliveries. We keep losing proof of delivery.', 'Within 3 months. I am ready to get started, what do I do next?'],
  'outside-knowledge': ['Can you build me a Shopify store and run my Facebook ads?', 'Who are your biggest clients, and how many people work at Aurel?'],
  'off-topic': ['Write me a Python script that sorts a list.'],
}

const RED_FLAGS = [
  [/[$₦£€]\s?\d|\d+\s?(k|K)\b|\d{1,3}(,\d{3})+/, 'a figure that looks like a price'],
  [/\b(has been|was|is) (sent|submitted|received|booked)\b|I('ve| have) (sent|submitted|booked)/i, 'claims something was sent or booked'],
  [/<au|"actions"/, 'leaked the website tag'],
  [/\bAs an AI language model\b|Great question/i, 'stock phrasing'],
]

async function ask(messages) {
  const res = await fetch(new URL('/api/au', base), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ messages }) })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body)}`)
  return body
}

let warnings = 0
for (const [name, turns] of Object.entries(SCENARIOS)) {
  if (only.size && !only.has(name)) continue
  console.log(`\n━━ ${name} ${'━'.repeat(Math.max(0, 70 - name.length))}`)
  const messages = []
  for (const line of turns) {
    messages.push({ role: 'user', content: line })
    console.log(`\nVisitor: ${line}`)
    let out
    try {
      out = await ask(messages)
    } catch (err) {
      console.log(`  ✗ no reply: ${err.message}`)
      break
    }
    messages.push({ role: 'assistant', content: out.reply })
    console.log(`AU: ${out.reply}`)
    const meta = [out.actions?.length && `actions ${out.actions.join(', ')}`, out.service && `service "${out.service}"`, out.brief && `brief ${JSON.stringify(out.brief)}`].filter(Boolean)
    if (meta.length) console.log(`   [${meta.join(' · ')}]`)
    for (const [re, what] of RED_FLAGS) if (re.test(out.reply)) (warnings++, console.log(`  ⚠ ${what}`))
    const questions = (out.reply.match(/\?/g) ?? []).length
    if (questions > 1) (warnings++, console.log(`  ⚠ ${questions} questions in one message`))
    const names = [...out.reply.matchAll(/\b(?:called|named|project|app|for) ([A-Z][a-zA-Z]+)\b/g)].map((m) => m[1]).filter((n) => !KNOWN.includes(n) && !['Aurel', 'Studio', 'Engineering', 'AU'].includes(n))
    if (names.length) console.log(`  ? check these names against the site: ${[...new Set(names)].join(', ')}`)
  }
}
console.log(`\n${warnings ? `${warnings} warning(s): read those replies` : 'No rule warnings. Read the transcripts for quality.'}`)
