import type { Pic, StudioCase } from './types'

/*
  Urban Threads — an e-commerce website for a Gen Z streetwear brand.
  Source: the Urban Threads Behance presentation (the cover, home page, a product listing page and a screen render).
  The post has no written story, so this is a website case study that describes what the pages show.

  Flags (see the batch report): the home page features an "Urban Threads × Ayra Starr" collaboration with a real
  artist; that section is left out. Prices mix "#" and "₦", and "Available" is misspelt "Availble" on the product cards.
  Colours are sampled from the designs.
*/

const pic = (name: string, h: number, alt: string): Pic => ({ name, w: 1600, h, widths: [900, 1600], alt })

const hero = pic('hero', 1268, 'The Urban Threads home page hero: two models in red and orange streetwear against a red and ochre wall, “Buy one, Get one free. Code: Swagwi”, with Shop now and Learn more, above This Week’s Drop.')

export const urbanThreads: StudioCase = {
  slug: 'urban-threads',
  name: 'Urban Threads',
  meta: {
    title: 'Urban Threads — Aurel Studio case study',
    description: 'Urban Threads: an e-commerce website for a Gen Z streetwear brand, bold, minimal and built around drops, trends and self-expression. A website design case study by Aurel Studio.',
  },
  theme: { ink: '#1A1A1A', accent: '#E44E3C', onAccent: '#FFFFFF', deep: '#1A1A1A', soft: '#EFEFEF', tint: '#FBE4E0' , display: { family: 'Archivo Black', weight: 400, tracking: '-0.03em' }},
  category: 'Website design',
  card: hero,
  attribution: 'Designed by Pelumi Kehinde · Aurel Studio',
  hero: {
    number: 'Case study — Urban Threads',
    title: 'Designed *for Gen Z.*',
    lead: 'An online store for Urban Threads, a Gen Z streetwear brand.',
    intro: 'Urban Threads is a Gen Z fashion brand creating bold, minimal streetwear inspired by culture, trends and self-expression.',
    facts: [
      ['Discipline', 'Website design, e-commerce'],
      ['Platform', 'Web'],
      ['Audience', 'Gen Z'],
    ],
    main: hero,
  },
  sections: [
    {
      kind: 'overview',
      label: 'Overview',
      title: 'Drops, trends *and self-expression.*',
      body: [
        'The home page opens on full-bleed photography with a promo code, then moves through This Week’s Drop, shop-by-mood categories under Hot With Gen Z, and Fits Going Viral Right Now, with looks tagged as trending on TikTok and Instagram.',
        'A second page leads with an editorial banner, “Fashion is reflection”, and a Top Picks For You grid of products with prices, colour options and a wishlist heart, then a newsletter sign-up and the footer.',
      ],
      facts: [
        ['Project', 'Urban Threads website'],
        ['Studio', 'Aurel Studio'],
        ['Designer', 'Pelumi Kehinde'],
        ['Navigation', 'Men, Women, Kids, Beauty'],
      ],
    },
    // A photographed moment: the real screen in a real scene (Pexels photo, Pexels licence; screen mapped in).
    {
      kind: 'showcase',
      layout: 'bleed',
      caption: 'The home page hero, on a laptop.',
      shots: [{ name: 'photo-laptop', w: 2000, h: 1125, widths: [900, 1600, 2000], alt: 'The Urban Threads home page on a laptop in a bright, white room.' }],
    },
    {
      kind: 'gallery',
      label: 'The home page',
      title: 'Built *around the drop.*',
      body: 'Product rows, mood categories and street-style looks, each with its own heading in the brand’s heavy display type.',
      images: [
        pic('drop', 1119, 'This Week’s Drop: a row of product cards (an oversized tee, monochrome kicks, baggy cargo pants) with prices, colour options and wishlist hearts.'),
        pic('genz', 1063, 'Hot With Gen Z: four photo tiles for Streetwear, Summer Vibes, Accessories and Minimal Mood.'),
        pic('viral', 1315, 'Fits Going Viral Right Now: street-style photos tagged Trending on TikTok and Trending on Instagram, with carousel arrows.'),
        pic('screen', 1031, 'The Urban Threads hero on a widescreen display.'),
      ],
      caption: 'This Week’s Drop, Hot With Gen Z, Fits Going Viral, and the hero on a large screen.',
      layout: 'editorial',
      tone: 'soft',
    },
    {
      kind: 'process',
      label: 'Shopping',
      title: 'Fashion is *reflection.*',
      body: 'The product page leads with an editorial banner, then a four-column grid where every card carries the name, price, available colours and a wishlist heart.',
      figures: [
        { image: pic('reflection', 1259, 'An editorial banner: a model in an orange dress reflected in a round mirror, “Fashion is reflection. Join the movement, wear the vibe, and make it your own.”, with Shop now.'), caption: 'The editorial banner.', span: 'half' },
        { image: pic('picks', 2379, 'Top Picks For You: a grid of twelve products, from a graphic hoodie and cargo pants to a layered necklace, each with price and colour options.'), caption: 'Top Picks For You.', span: 'half' },
      ],
    },
    {
      kind: 'system',
      label: 'Visual language',
      title: 'Bold *and minimal.*',
      body: 'A warm red-orange for the brand’s tape and accents, near-black for type and the heavy display headings, and a light grey page behind the photography.',
      colours: [
        { name: 'Urban red', hex: '#E44E3C', role: 'Brand tape and accents' },
        { name: 'Near-black', hex: '#1A1A1A', role: 'Type and headings' },
        { name: 'Light grey', hex: '#EFEFEF', role: 'Page background' },
      ],
    },
    {
      kind: 'video',
      label: 'The store in motion',
      title: 'Browse *the store.*',
      body: 'A scroll-through of the Urban Threads store, from the drop to the product grid.',
      asset: 'URBAN_THREADS_WEBSITE_VIDEO',
      still: pic('cover', 1219, 'A model in a cream puffer jacket and sunglasses, crossed by bands of Urban Threads tape, with a product card for the puffer jacket.'),
    },
  ],
  closing: {
    title: 'Wear the vibe. *Make it your own.*',
    body: 'An online store for Urban Threads, built around the clothes, the drops and the people wearing them.',
  },
}
