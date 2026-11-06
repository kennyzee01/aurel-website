export type QuoteSource = 'technologies' | 'studio' | 'engineering' | 'about' | 'works'

export type Quote = {
  /** The text, split where it should break from `sm` up. */
  lines: string[]
  attribution: string
}

type Voice = {
  /** Attribution for lines written for the brand (not for a known author). */
  brand: string
  /** Known quotes, with their real authors. May be empty: newly written lines are never attributed to real people. */
  known: Array<{ text: string; by: string }>
  /** Standalone lines in the brand's voice. */
  own: string[]
  /** Sentence builders: each draws from its own word bank, so the combinations run into the hundreds. */
  make: Array<(pick: <T>(items: T[]) => T) => string>
}

const triple = (rows: Array<[string, string, string]>) => (pick: <T>(items: T[]) => T) => {
  const [what, notThis, butThis] = pick(rows)
  return `${what} is not ${notThis}. It is ${butThis}.`
}
const pairs = (rows: Array<[string, string]>, build: (a: string, b: string) => string) => (pick: <T>(items: T[]) => T) => {
  const [a, b] = pick(rows)
  return build(a, b)
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const article = (noun: string) => (/^[aeiou]/i.test(noun) ? 'An' : 'A')

const VOICES = {
  studio: {
    brand: 'Aurel Studio',
    known: [
      { text: 'Good design is as little design as possible.', by: 'Dieter Rams' },
      { text: 'Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.', by: 'Antoine de Saint-Exupéry' },
      { text: 'Design is not just what it looks like and feels like. Design is how it works.', by: 'Steve Jobs' },
    ],
    own: [
      'Leaving something out is a design decision, and often the hardest one.',
      'People will forgive a plain thing that works. They rarely forgive a beautiful thing that does not.',
      'Design is the quiet work of making the right thing feel like the only thing.',
      'The best compliment a design can receive is that nobody noticed it.',
      'Every extra element asks for attention. Make sure it has earned it.',
      'Good design is a conversation that ends with the person understood.',
      'Care is visible even when it is not pointed out.',
      'A calm screen is the result of a great many loud arguments.',
    ],
    make: [
      triple([
        ['Simplicity', 'the absence of detail', 'the careful choosing of which details stay'],
        ['Clarity', 'making things smaller', 'making the next step obvious'],
        ['Good design', 'decoration applied at the end', 'a decision made at the beginning'],
        ['Beauty', 'something added to a product', 'what is left when every part has earned its place'],
        ['Usability', 'a feature', 'a form of respect for the person using it'],
        ['Restraint', 'a lack of ideas', 'the discipline to keep only the best one'],
        ['Consistency', 'repeating yourself', 'giving people one less thing to learn'],
        ['Craft', 'speed with polish', 'attention that nobody asked for and everybody feels'],
        ['Minimalism', 'having less', 'having exactly enough'],
        ['Taste', 'a preference', 'a habit of noticing'],
      ]),
      pairs(
        [
          ['a design', 'someone can use it without thinking'],
          ['an interface', 'every choice can explain itself'],
          ['a brand', 'it can be recognised in the dark'],
          ['a page', 'nothing can be taken away without a loss'],
          ['an experience', 'the person using it forgets it was designed'],
          ['a layout', 'it feels obvious to someone seeing it for the first time'],
          ['an identity', 'it can say the same thing in a hundred ways'],
        ],
        (a, b) => `${cap(a)} is finished when ${b}.`,
      ),
      pairs(
        [
          ['the screen', 'the person holding it'],
          ['the page', 'the question the reader arrived with'],
          ['the logo', 'what the company is willing to stand for'],
          ['the interface', 'the moment the user is in'],
          ['the feature', 'the problem it quietly solves'],
          ['the system', 'the habits it has to fit'],
        ],
        (a, b) => `Before you design ${a}, understand ${b}.`,
      ),
      pairs(
        [
          ['layout'], ['colour'], ['space between two elements'], ['choice of typeface'], ['pause in an animation'], ['empty margin'], ['line of text'],
        ].map(([x]) => [x, ''] as [string, string]),
        (a) => `Every ${a} says something before anyone reads a word.`,
      ),
      pairs(
        [
          ['interfaces', 'feel like they were always there'],
          ['brands', 'are remembered for how they made people feel'],
          ['products', 'ask for very little and give a great deal back'],
          ['details', 'are the ones nobody has to point out'],
          ['experiences', 'never make people wonder what to do next'],
        ],
        (a, b) => `The best ${a} ${b}.`,
      ),
    ],
  },

  engineering: {
    brand: 'Aurel Engineering',
    known: [
      { text: 'Engineering is the art of directing the great sources of power in nature for the use and convenience of man.', by: 'Thomas Tredgold' },
      { text: 'Genius is one per cent inspiration, ninety-nine per cent perspiration.', by: 'Thomas Edison' },
      { text: 'An ounce of prevention is worth a pound of cure.', by: 'Benjamin Franklin' },
    ],
    own: [
      'Power is a responsibility long before it is a service.',
      'The work that matters most is the work nobody sees, behind the wall, under the floor, inside the panel.',
      'A system is only as safe as the last connection someone made carefully.',
      'Good engineering is quiet. The lights stay on and no one has to think about why.',
      'Precision is a way of caring about people you will never meet.',
      'Design for the day something fails, because that is the day the design is tested.',
      'The most reliable circuit is the one that was understood completely before it was built.',
      'Every safe building is a long list of small decisions that went the right way.',
    ],
    make: [
      triple([
        ['Reliability', 'luck', 'the sum of a thousand small decisions made correctly'],
        ['Safety', 'a checklist', 'a habit that holds when nobody is watching'],
        ['Precision', 'perfectionism', 'knowing which tolerance matters and holding it'],
        ['Redundancy', 'waste', 'the cost of never having to explain an outage'],
        ['Good engineering', 'adding more', 'removing every fault you can foresee'],
        ['Earthing', 'a detail', 'the quiet promise that a fault will go somewhere harmless'],
        ['Load calculation', 'paperwork', 'a conversation with the future about what will be asked of the system'],
        ['Documentation', 'an afterthought', "the way today's work serves whoever inherits it"],
        ['Capacity', 'a number on a drawing', 'room left for what nobody has planned yet'],
        ['Trust', 'a feeling', 'what a switch earns by working every single time'],
      ]),
      pairs(
        [
          ['circuit breaker', 'a fault will stop before it spreads'],
          ['cable', 'the current it carries will arrive intact'],
          ['connection', 'it will hold long after it is hidden behind a wall'],
          ['distribution board', 'the building has been thought about as a whole'],
          ['label', 'the next engineer will know exactly what they are touching'],
          ['earth', 'a failure will find its way somewhere safe'],
          ['transformer', 'power will arrive at the voltage it is needed'],
        ],
        (a, b) => `Every ${a} is a promise that ${b}.`,
      ),
      pairs(
        [
          ['electricity', 'it stops'],
          ['good protection', 'it is needed'],
          ['careful design', 'it is missing'],
          ['the grid', 'the lights go out'],
          ['good wiring', 'something goes wrong somewhere else'],
        ],
        (a, b) => `People only notice ${a} when ${b}.`,
      ),
      pairs(
        [
          ['the cable', 'the load it will carry in ten years'],
          ['the supply', 'how the building will actually be used'],
          ['the protection', 'what failure looks like'],
          ['the panel', 'who will open it next'],
          ['the generator', 'what cannot be allowed to go dark'],
        ],
        (a, b) => `Before you size ${a}, understand ${b}.`,
      ),
      pairs(
        [
          ['quality', 'what happens on its worst day'],
          ['safety', 'what it does when something goes wrong'],
          ['strength', 'how it behaves under load'],
          ['simplicity', 'how easily it can be understood at three in the morning'],
        ],
        (a, b) => `The ${a} of a system is measured by ${b}.`,
      ),
    ],
  },

  technologies: {
    brand: 'Aurel Technologies',
    known: [
      { text: 'The best way to predict the future is to invent it.', by: 'Alan Kay' },
      { text: 'A problem well stated is a problem half solved.', by: 'Charles Kettering' },
    ],
    own: [
      'Most problems get easier the moment they are described in one plain sentence.',
      'An idea is only the first draft of a solution.',
      'Build the smallest thing that can prove you are wrong.',
      'Thoughtful work is rarely slow. It is just rarely redone.',
      'The right question will outlast the first answer.',
      'Good systems make the next decision easier than the last one.',
      'Execution is where an idea finds out what it really is.',
      'Slow down at the start so you can move calmly at the end.',
    ],
    make: [
      triple([
        ['A good idea', 'a finished thing', 'a question worth building toward'],
        ['Problem-solving', 'speed', 'knowing which problem you are actually solving'],
        ['Execution', 'the last step', 'the idea made honest'],
        ['A system', 'a collection of parts', 'an agreement between them'],
        ['Simplicity', 'where you start', 'what you earn by understanding the problem completely'],
        ['Progress', 'a straight line', 'a series of better questions'],
        ['Planning', 'a delay', 'the cheapest place to make a mistake'],
        ['Technology', 'the answer', 'a way of carrying the answer further'],
        ['Clarity', 'a luxury', 'the first thing a project needs'],
        ['Thoughtfulness', 'slowness', 'speed that does not have to be redone'],
      ]),
      pairs(
        [
          ['anything', 'be sure the right problem is on the table'],
          ['the system', 'draw it until it makes sense to someone else'],
          ['the solution', 'describe the problem in one plain sentence'],
          ['the feature', 'ask who will notice if it is missing'],
          ['the plan', 'find out what you do not know yet'],
        ],
        (a, b) => `Before you build ${a}, ${b}.`,
      ),
      pairs(
        [
          ['Projects', 'the idea was wrong, but because the problem was never fully understood'],
          ['Systems', 'a part broke, but because nobody agreed on what the parts were for'],
          ['Plans', 'they were weak, but because they were never tested against reality'],
          ['Teams', 'they lacked talent, but because they lacked a shared picture of the goal'],
        ],
        (a, b) => `${a} rarely fail because ${b}.`,
      ),
      pairs(
        [
          ['system', 'disappears into the work it makes possible'],
          ['tool', 'feels like an extension of the person using it'],
          ['answer', 'makes the question look obvious in hindsight'],
          ['process', 'gives everyone the same picture of where they are'],
        ],
        (a, b) => `${article(a)} well-made ${a} ${b}.`,
      ),
    ],
  },
} as Record<QuoteSource, Voice>

// About: curiosity, philosophy and thoughtful decision-making. Every line is original, so all are attributed to Aurel.
VOICES.about = {
  brand: 'Aurel Technologies',
  known: [],
  own: [
    'Curiosity is where every good decision starts.',
    'The question you ask decides the answers you are able to find.',
    'Certainty arrives late. Understanding has to come first.',
    'A considered decision is one you can still explain a year later.',
    'Most shortcuts are just decisions that were never made.',
    'Thinking slowly at the start is how you move confidently at the end.',
    'The obvious answer deserves one more question.',
    'Asking why is not a delay. It is the work.',
  ],
  make: [
    triple([
      ['Curiosity', 'a distraction', 'the habit that finds the real problem'],
      ['A good question', 'a delay', 'the shortest way to the right answer'],
      ['Judgement', 'instinct', 'experience that has been honestly examined'],
      ['A decision', 'the end of thinking', 'the moment thinking becomes responsible'],
      ['Doubt', 'weakness', 'the part of thinking that keeps it honest'],
      ['Philosophy', 'a statement on a wall', 'the way choices get made when nobody is watching'],
      ['Listening', 'waiting to speak', 'collecting what the problem is trying to tell you'],
    ]),
    pairs(
      [
        ['deciding', 'ask what would have to be true for this to work'],
        ['answering', 'make sure the question is the right one'],
        ['agreeing', 'understand exactly what is being agreed'],
        ['changing course', 'understand why the first course was chosen'],
        ['simplifying', 'understand everything you are leaving out'],
      ],
      (a, b) => `Before ${a}, ${b}.`,
    ),
    pairs(
      [
        ['outcomes', 'questions'],
        ['products', 'decisions'],
        ['answers', 'curiosity'],
        ['ideas', 'attention'],
      ],
      (a, b) => `Better ${a} are built from better ${b}.`,
    ),
  ],
}

// Works: craft, execution, experimentation and learning. Original lines, attributed to Aurel.
VOICES.works = {
  brand: 'Aurel Technologies',
  known: [],
  own: [
    'The work teaches you what the idea was really about.',
    'Every finished project is a record of the questions it answered.',
    'Craft is what happens in the hours nobody will ever see.',
    'Make it, test it, learn from it, then make it better.',
    'An experiment that fails clearly is worth more than one that succeeds vaguely.',
    'Nothing is understood until it has been built at least once.',
    'The second version is where the craft begins.',
    'Show the work, and the thinking shows itself.',
  ],
  make: [
    triple([
      ['Craft', 'perfection', 'care that keeps going after it would be easy to stop'],
      ['Execution', 'the boring part', 'where an idea proves it was a good one'],
      ['An experiment', 'a gamble', 'a question asked in the most honest way possible'],
      ['A prototype', 'a draft', 'an argument you can hold in your hand'],
      ['Iteration', 'indecision', 'learning made visible'],
      ['Finishing', 'stopping', 'deciding that every remaining detail is right'],
      ['A mistake', 'a failure', 'information that arrived early'],
    ]),
    pairs(
      [
        ['a sketch', 'what you were thinking'],
        ['a prototype', 'what you got wrong'],
        ['a finished product', 'what you learned'],
        ['every iteration', 'something the last one could not'],
        ['a test', 'what the idea needs next'],
      ],
      (a, b) => `${cap(a)} shows you ${b}.`,
    ),
    pairs(
      [
        ['ideas', 'they are made'],
        ['plans', 'they meet reality'],
        ['skills', 'they are used on real problems'],
        ['designs', 'someone uses them'],
      ],
      (a, b) => `${cap(a)} only become real when ${b}.`,
    ),
  ],
}

/** Breaks a sentence into balanced lines (at most three) for the quote's line-by-line layout. */
export function balanceLines(text: string): string[] {
  const words = text.split(' ')
  const count = Math.min(3, Math.max(1, Math.ceil(text.length / 50)))
  if (count === 1) return [text]
  const target = text.length / count
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    if (line && line.length + 1 + w.length > target * 1.08 && lines.length < count - 1) {
      lines.push(line)
      line = w
    } else line = line ? `${line} ${w}` : w
  }
  if (line) lines.push(line)
  return lines
}

export const quoteKey = (lines: string[]) => lines.join(' ')

/**
 * The next quote for a section: never one already in `seen`. Mixes known quotes (with their real authors),
 * standalone lines in the brand's voice, and freshly assembled sentences, so it keeps producing new ones.
 * Everything is local; nothing is fetched.
 */
export function nextQuote(source: QuoteSource, seen: Set<string>): Quote {
  const v = VOICES[source]
  const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
  const fresh = (q: Quote) => !seen.has(quoteKey(q.lines))

  for (let attempt = 0; attempt < 60; attempt++) {
    const r = Math.random()
    let q: Quote
    if (r < 0.14 && v.known.length) {
      const k = pick(v.known)
      q = { lines: balanceLines(k.text), attribution: k.by }
    } else if (r < 0.34) {
      q = { lines: balanceLines(pick(v.own)), attribution: v.brand }
    } else {
      q = { lines: balanceLines(pick(v.make)(pick)), attribution: v.brand }
    }
    if (fresh(q)) return q
  }
  // Practically unreachable (the combinations are far larger than anyone will click through): fall back to any unseen known/own line, else restart.
  const rest = [...v.own.map((t) => ({ text: t, by: v.brand })), ...v.known.map((k) => ({ text: k.text, by: k.by }))].find((c) => !seen.has(quoteKey(balanceLines(c.text))))
  if (rest) return { lines: balanceLines(rest.text), attribution: rest.by }
  seen.clear()
  return nextQuote(source, seen)
}
