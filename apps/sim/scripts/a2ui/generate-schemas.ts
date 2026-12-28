/**
 * Generates the A2UI atom catalog for arena-v3 from the a2ui catalog repo (MIT, github.com/a2uicatalog/a2ui).
 *
 * Reads, from A2UI_SOURCE (default /Users/mayur.c/a2ui):
 *   public/catalogue/a2ui-atoms-v1.json   field schemas, required fields, aliases
 *   public/spec.json                      compact descriptions, routing text, intent phrases
 *   public/atoms/<atom>.md                one example payload per atom
 *
 * Writes, under components/a2ui/:
 *   schemas.generated.ts    Zod props and prompt descriptions, spread into the app-builder catalog
 *   examples.generated.json one example payload per atom, for tests and the gallery
 *   index.generated.json    the selection index read by lib/app-builder/select-atoms.ts
 *   registry.generated.ts   lazy component map; atoms without a component file map to MissingAtom
 *
 * Usage: bun scripts/a2ui/generate-schemas.ts [--check]
 * --check regenerates in memory and exits 1 when a committed file differs.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE = process.env.A2UI_SOURCE ?? '/Users/mayur.c/a2ui'
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../components/a2ui')
const CHECK = process.argv.includes('--check')

/** Atoms that render json-render children via a helper or indexed slot rather than literal `{children}`. */
const PAYLOAD_CONTAINER_ATOMS = new Set([
  'motion_group',
  'tab_group',
  'columns',
  'bento_grid',
  'modal',
])

/** An atom is a container when its component renders json-render children. */
function isContainerAtom(name: string): boolean {
  if (PAYLOAD_CONTAINER_ATOMS.has(name)) return true
  const file = join(OUT_DIR, letterOf(name), `${name}.tsx`)
  return existsSync(file) && readFileSync(file, 'utf8').includes('{children}')
}

/**
 * The json-render events an atom emits: every string literal inside an `emit(...)` call, plus the entries of a
 * `const <NAME>_EVENTS = [...]` list for atoms that emit from a fixed set chosen at runtime. The catalog prompt
 * lists them as `[events: ...]`, and spec-check rejects an `on` key the atom never emits.
 */
function eventsOf(name: string): string[] {
  const file = join(OUT_DIR, letterOf(name), `${name}.tsx`)
  if (!existsSync(file)) return []
  const source = readFileSync(file, 'utf8')
  const events = new Set<string>()
  for (const call of source.matchAll(/\bemit\(([^()]*)\)/g)) {
    for (const literal of (call[1] ?? '').matchAll(/["']([a-zA-Z][a-zA-Z0-9_]*)["']/g))
      events.add(literal[1] ?? '')
  }
  for (const list of source.matchAll(/const [A-Z_]*EVENTS\s*=\s*\[([^\]]*)\]/g)) {
    for (const literal of (list[1] ?? '').matchAll(/["']([a-zA-Z][a-zA-Z0-9_]*)["']/g))
      events.add(literal[1] ?? '')
  }
  events.delete('')
  return [...events].sort()
}

/** The props an atom two-way binds: every `bindings?.<prop>` it reads. */
function bindablePropsOf(name: string): string[] {
  const file = join(OUT_DIR, letterOf(name), `${name}.tsx`)
  if (!existsSync(file)) return []
  const props = new Set<string>()
  for (const match of readFileSync(file, 'utf8').matchAll(/\bbindings\?\.([a-z_]+)/g))
    props.add(match[1] ?? '')
  props.delete('')
  return [...props].sort()
}

/** Appended to a description, inside the length cap, so the prompt names every prop a spec should bind. */
function bindingNote(name: string, description: string): string {
  const missing = bindablePropsOf(name).filter(
    (prop) =>
      !description.includes(`${prop}: {"$bindState"`) &&
      !description.includes(`${prop}: {$bindState`)
  )
  return missing.length
    ? ` Bind ${missing.map((prop) => `${prop}: {"$bindState": "/…"}`).join(', ')}.`
    : ''
}

/** Cuts on a code-point boundary so a clipped emoji is not left as a lone surrogate. */
function clipText(value: string, max: number): string {
  if (value.length <= max) return value
  let end = Math.max(0, max - 1)
  if (end > 0) {
    const last = value.charCodeAt(end - 1)
    if (last >= 0xd800 && last <= 0xdbff) end -= 1
  }
  return `${value.slice(0, end)}…`
}

/** Caps a description at MAX_DESCRIPTION while keeping the whole note at its end. */
function clipWithNote(description: string, note: string): string {
  const room = MAX_DESCRIPTION - note.length
  const base = description.length > room ? clipText(description, room) : description
  return `${base}${note}`
}

const MAX_FIELD_NOTE = 80
const MAX_SUMMARY = 200
const MAX_DESCRIPTION = 420

type JsonSchemaProperty = { $ref?: string; type?: string | string[]; description?: string }
type CatalogComponent = {
  description?: string
  properties?: Record<string, JsonSchemaProperty>
  required?: string[]
  'x-aliases'?: string[]
  'x-routing-text'?: string
  'x-intent-phrases'?: string[]
}
type SpecAtom = {
  type: string
  description?: string
  compact_description?: string
  routing_text?: string
  intent_phrases?: string[]
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(SOURCE, path), 'utf8')) as T
}

/**
 * The Zod helper for one field. A typed field whose example value has another type is widened to what the
 * example uses (a number in a string field becomes string | number), since models write the same.
 */
function zodFor(property: JsonSchemaProperty, required: boolean, exampleValue: unknown): string {
  const ref = property.$ref?.split('/').pop()
  let base: string
  if (ref === 'DynamicString' || property.type === 'string') base = 'str'
  else if (ref === 'DynamicNumber') base = 'num'
  else if (ref === 'DynamicBoolean') base = 'bool'
  else base = 'any'
  if (exampleValue !== undefined && exampleValue !== null) {
    const actual = typeof exampleValue
    if (base === 'str' && actual !== 'string') base = actual === 'number' ? 'strNum' : 'any'
    else if (base === 'num' && actual !== 'number') base = actual === 'string' ? 'strNum' : 'any'
    else if (base === 'bool' && actual !== 'boolean') base = 'any'
  }
  return required ? `${base}Req` : base
}

function fieldNote(name: string, property: JsonSchemaProperty, required: boolean): string {
  const raw = (property.description ?? '').replace(/\s+/g, ' ').trim()
  const note = raw.length > MAX_FIELD_NOTE ? clipText(raw, MAX_FIELD_NOTE) : raw
  return `${name}${required ? ' (required)' : ''}${note ? `: ${note}` : ''}`
}

/** Keeps whole sentences up to the cap so the field notes after the summary still fit the description. */
function clipSummary(summary: string): string {
  if (summary.length <= MAX_SUMMARY) return summary
  const head = clipText(summary, MAX_SUMMARY + 1).replace(/…$/, '')
  const end = head.lastIndexOf('. ')
  return end > MAX_SUMMARY / 2 ? head.slice(0, end + 1) : clipText(summary, MAX_SUMMARY)
}

function exampleOf(atom: string): Record<string, unknown> {
  const page = readFileSync(join(SOURCE, 'public/atoms', `${atom}.md`), 'utf8')
  const match = page.match(/## Example payload\s+```json\n([\s\S]*?)\n```/)
  if (!match) throw new Error(`No example payload for ${atom}`)
  const payload = JSON.parse(match[1]) as Record<string, unknown>
  const { type: _type, component: _component, ...props } = payload
  return props
}

function letterOf(atom: string): string {
  return atom[0] ?? '_'
}

type LocalField = { zod: 'str' | 'num' | 'bool' | 'any' | 'strNum'; required?: boolean }
type LocalAtom = {
  description: string
  fields: Record<string, LocalField>
  example: Record<string, unknown>
  compact: string
  routing: string
  intents: string[]
  aliases: string[]
}

/**
 * Arena-only atoms. The upstream catalog is the source of truth for everything else; these are merged
 * in after it so a regenerate keeps the storefront components.
 */
const LOCAL_ATOMS: Record<string, LocalAtom> = {
  store_header: {
    description:
      'Storefront header row: brand, search, nav links, account, and cart count, vertically centered. Bind value to {$bindState: "/ui/page"} so each link writes its value and switches the page. Bind query for search. links: [{label, value, icon}]. cart_page and account_page are the page values for those icons.',
    compact: 'Shop header with search, nav links, account, and cart count.',
    routing: 'Use for an ecommerce storefront header. Not a dropdown navigation menu.',
    intents: ['ecommerce header', 'shop header with search and cart', 'storefront navigation'],
    aliases: ['shop_header', 'store_nav', 'cart_header'],
    fields: {
      brand: { zod: 'str' },
      value: { zod: 'str' },
      query: { zod: 'str' },
      links: { zod: 'any' },
      cart_count: { zod: 'num' },
      cart_page: { zod: 'str' },
      account_page: { zod: 'str' },
      home_page: { zod: 'str' },
    },
    example: {
      brand: 'ShopSphere',
      value: 'home',
      links: [
        { label: 'Home', value: 'home', icon: 'house' },
        { label: 'Products', value: 'products', icon: 'layout-grid' },
      ],
      cart_count: 2,
      cart_page: 'cart',
      account_page: 'account',
    },
  },
  store_hero: {
    description:
      'Aligned storefront hero on one surface. Left column is badge, title, body, and two CTAs; right column is a 2x2 stat grid stretched to the same height. Never nest this inside glass_card or place metric_row beside it. on.press is the primary CTA and on.select is the secondary. stats: [{value, label}].',
    compact: 'Split hero with promo copy and a stretched stat grid.',
    routing: 'Use for an ecommerce home hero. Do not compose it from nested cards.',
    intents: ['ecommerce hero banner', 'promotional hero with stats', 'storefront banner'],
    aliases: ['shop_hero', 'promo_hero', 'hero_banner'],
    fields: {
      badge: { zod: 'str' },
      title: { zod: 'str' },
      body: { zod: 'str' },
      primary_label: { zod: 'str' },
      primary_icon: { zod: 'str' },
      secondary_label: { zod: 'str' },
      secondary_icon: { zod: 'str' },
      stats: { zod: 'any' },
    },
    example: {
      badge: 'Sale up to 50% off',
      title: 'Discover amazing products',
      body: 'Free shipping on orders above ₹999.',
      primary_label: 'Shop Now',
      primary_icon: 'arrow-right',
      secondary_label: 'View Deals',
      secondary_icon: 'tag',
      stats: [
        { value: '500+', label: 'Products' },
        { value: '100+', label: 'Brands' },
      ],
    },
  },
  category_tile: {
    description:
      'Equal-height category tile: Lucide icon, label, and count. Wire on.press to setState /ui/category to this tile\'s category (and /ui/page to the products page). Set current: {$state: "/ui/category"} to highlight the chosen tile.',
    compact: 'Clickable category tile with icon, label, and count.',
    routing: 'Use for ecommerce category grids. One tile per category.',
    intents: ['product category card', 'shop by category'],
    aliases: ['category_card', 'category_link'],
    fields: {
      icon: { zod: 'str' },
      label: { zod: 'str' },
      count: { zod: 'strNum' },
      category: { zod: 'str' },
      current: { zod: 'str' },
    },
    example: {
      icon: 'headphones',
      label: 'Electronics',
      count: '120',
      category: 'electronics',
      current: 'electronics',
    },
  },
  product_card: {
    description:
      'Equal-height storefront product card: https image, brand, name, stars, strikethrough price, sale price, discount pill, wishlist, and Add to Cart. on.select opens the product. on.press adds to cart. The heart emits wish. Place inside columns with cols 3 or 4 so a row shares one baseline.',
    compact: 'Product card with price, rating, wishlist, and add to cart.',
    routing: 'Use for ecommerce product grids and wishlists. Not the admin product thumbnail.',
    intents: ['product card', 'add to cart', 'wishlist product'],
    aliases: ['shop_product_card', 'listing_card'],
    fields: {
      image_url: { zod: 'str' },
      brand: { zod: 'str' },
      title: { zod: 'str' },
      rating: { zod: 'num' },
      review_count: { zod: 'num' },
      price: { zod: 'strNum' },
      compare_at_price: { zod: 'strNum' },
      discount: { zod: 'str' },
      in_stock: { zod: 'bool' },
      stock: { zod: 'num' },
      wished: { zod: 'bool' },
    },
    example: {
      title: 'Wireless Headphones',
      brand: 'SoundMax',
      price: '₹3,499',
      compare_at_price: '₹4,999',
      discount: '30% off',
      rating: 4.5,
      review_count: 128,
      image_url: 'https://picsum.photos/id/160/800/600',
    },
  },
  quantity_stepper: {
    description:
      'Minus, value, and plus quantity control. Bind value with {$bindState}. min defaults to 1 and max is stock. Emits change. The value cannot go below min or above max.',
    compact: 'Quantity stepper bounded by stock.',
    routing: 'Use for product quantity. Not the checkout stepper.',
    intents: ['quantity selector', 'increase decrease quantity'],
    aliases: ['qty_stepper', 'quantity_input'],
    fields: {
      label: { zod: 'str' },
      value: { zod: 'num' },
      min: { zod: 'num' },
      max: { zod: 'num' },
    },
    example: { label: 'Quantity', value: 1, min: 1, max: 20 },
  },
  cart_line: {
    description:
      'One cart row: image, name, variant, unit price, quantity, line total, and remove. Bind quantity with {$bindState}. Remove emits press. The row stays one line on desktop and wraps on a phone.',
    compact: 'Cart line with quantity and remove.',
    routing: 'Use for shopping cart items. One element per line.',
    intents: ['shopping cart item', 'cart line'],
    aliases: ['cart_item', 'basket_line'],
    fields: {
      image_url: { zod: 'str' },
      title: { zod: 'str' },
      variant: { zod: 'str' },
      unit_price: { zod: 'strNum' },
      quantity: { zod: 'num' },
      line_total: { zod: 'strNum' },
      min: { zod: 'num' },
      max: { zod: 'num' },
    },
    example: {
      title: 'Wireless Headphones',
      variant: 'Black',
      unit_price: '₹3,499',
      quantity: 1,
      line_total: '₹3,499',
      image_url: 'https://picsum.photos/id/160/200/200',
    },
  },
  price_summary: {
    description:
      'Cart totals stretched beside the cart lines. rows: [{label, value}] for item count, subtotal, product discount, coupon, shipping, and tax. total_label and total are the payable amount.',
    compact: 'Order total breakdown with a payable line.',
    routing: 'Use for cart and checkout totals. Not an evidence receipt.',
    intents: ['cart summary', 'order total', 'checkout totals'],
    aliases: ['cart_summary', 'order_summary'],
    fields: {
      title: { zod: 'str' },
      rows: { zod: 'any' },
      total_label: { zod: 'str' },
      total: { zod: 'strNum' },
    },
    example: {
      title: 'Order summary',
      rows: [
        { label: 'Subtotal', value: '₹3,499' },
        { label: 'Shipping', value: '₹49' },
      ],
      total_label: 'Payable',
      total: '₹3,548',
    },
  },
  coupon_card: {
    description:
      'Coupon tile using the Aurora accent only: code, discount, minimum order, and maximum discount. Apply emits press. Do not pass custom colors.',
    compact: 'Coupon code tile with an apply action.',
    routing: 'Use for promotional coupon grids.',
    intents: ['discount coupon', 'promo code card'],
    aliases: ['promo_code', 'offer_card'],
    fields: {
      code: { zod: 'str' },
      discount: { zod: 'str' },
      minimum: { zod: 'str' },
      maximum: { zod: 'str' },
      action_label: { zod: 'str' },
    },
    example: {
      code: 'WELCOME10',
      discount: '10% off',
      minimum: 'Min ₹500',
      maximum: 'Max ₹500',
      action_label: 'Apply',
    },
  },
  site_footer: {
    description:
      'Aligned footer with a brand line and up to four link columns. columns: [{title, links: [{label, page}]}]. A link with page writes the bound value (/ui/page) when that prop is bound.',
    compact: 'Store footer with link columns.',
    routing: 'Use for the ecommerce footer: About, Contact, FAQ, Policies.',
    intents: ['site footer', 'shop footer links'],
    aliases: ['shop_footer', 'footer_bar'],
    fields: {
      brand: { zod: 'str' },
      note: { zod: 'str' },
      value: { zod: 'str' },
      columns: { zod: 'any' },
    },
    example: {
      brand: 'ShopSphere',
      note: 'Everyday prices, delivered.',
      columns: [{ title: 'Help', links: [{ label: 'FAQ', page: 'home' }] }],
    },
  },
  story_tray: {
    description:
      'Horizontal row of story rings with avatar and label. Set is_own on the first item for your own story (shows a plus). seen greys the ring. stories: [{label, image_url, seen, is_own}]. Each ring emits select.',
    compact: 'Horizontal story rings with seen and unseen states.',
    routing: 'Use for stories or status rows at the top of a social feed.',
    intents: ['story tray', 'stories row', 'status rings'],
    aliases: ['stories', 'story_row', 'status_tray'],
    fields: { title: { zod: 'str' }, stories: { zod: 'any' } },
    example: {
      title: 'Stories',
      stories: [
        { label: 'Your story', image_url: 'https://picsum.photos/id/64/200/200', is_own: true },
        { label: 'maya.codes', image_url: 'https://picsum.photos/id/65/200/200', seen: false },
        { label: 'trail.daily', image_url: 'https://picsum.photos/id/66/200/200', seen: true },
      ],
    },
  },
  feed_post: {
    description:
      'Social feed post: author row with avatar, location and time, media image, action bar (like, comment, share, save), like count, caption, and comment count. Like and save toggle locally and emit like or save. Emits comment and share.',
    compact: 'Social post with media, actions, caption, and counts.',
    routing: 'Use for a photo post in a social feed. Not a product listing.',
    intents: ['social post', 'feed post', 'photo post with likes'],
    aliases: ['instagram_post', 'social_post', 'photo_post'],
    fields: {
      author: { zod: 'str' },
      avatar_url: { zod: 'str' },
      location: { zod: 'str' },
      time: { zod: 'str' },
      image_url: { zod: 'str' },
      caption: { zod: 'str' },
      likes: { zod: 'num' },
      comments: { zod: 'num' },
      liked: { zod: 'bool' },
      saved: { zod: 'bool' },
    },
    example: {
      author: 'maya.codes',
      location: 'Lisbon',
      time: '2h',
      image_url: 'https://picsum.photos/id/1015/800/800',
      caption: 'Golden hour on the river.',
      likes: 1284,
      comments: 42,
      liked: false,
      saved: false,
    },
  },
  reel_card: {
    description:
      'Vertical short-video card (9:16) with a poster, a centered play control, side actions (like, comment, share), and author, caption, and sound line. Play emits play; the side actions emit like, comment, and share.',
    compact: 'Vertical short-video card with side actions.',
    routing: 'Use for short vertical video feeds, not long-form video. Use youtube for embeds.',
    intents: ['short video', 'reel card', 'vertical video feed'],
    aliases: ['reels_card', 'short_video', 'tiktok_card'],
    fields: {
      poster_url: { zod: 'str' },
      author: { zod: 'str' },
      caption: { zod: 'str' },
      sound: { zod: 'str' },
      likes: { zod: 'num' },
      comments: { zod: 'num' },
      shares: { zod: 'num' },
    },
    example: {
      poster_url: 'https://picsum.photos/id/237/450/800',
      author: '@trailrunner',
      caption: 'Sunrise run above the clouds',
      sound: 'Original audio · trailrunner',
      likes: 24500,
      comments: 318,
      shares: 1200,
    },
  },
  message_bubble: {
    description:
      'One chat message bubble. direction is in or out; out bubbles use the Aurora accent and align right. Shows sender for group chats, text, time, and delivery status: sent, delivered, or read. Not a thread: use chat_sequence for scripted conversations.',
    compact: 'Chat message bubble with time and delivery status.',
    routing: 'Use for a single message in a chat thread.',
    intents: ['chat message', 'message bubble', 'whatsapp message'],
    aliases: ['chat_bubble', 'message'],
    fields: {
      text: { zod: 'str' },
      sender: { zod: 'str' },
      direction: { zod: 'str' },
      time: { zod: 'str' },
      status: { zod: 'str' },
    },
    example: { text: 'Are we still on for 7?', direction: 'in', sender: 'Ana', time: '18:42' },
  },
  mini_player: {
    description:
      'Compact now-playing bar for pinning above a tab bar: artwork, title, artist, a progress line, and a play or pause button. Play toggles locally and emits toggle; tapping the title area emits expand to open the full player. progress is 0 to 100.',
    compact: 'Pinned now-playing bar with play, pause, and progress.',
    routing: 'Use for a persistent music or podcast player. Not a full player screen.',
    intents: ['mini player', 'now playing bar', 'music player bar'],
    aliases: ['now_playing_bar', 'player_bar'],
    fields: {
      title: { zod: 'str' },
      artist: { zod: 'str' },
      image_url: { zod: 'str' },
      playing: { zod: 'bool' },
      progress: { zod: 'num' },
    },
    example: {
      title: 'Midnight City',
      artist: 'M83',
      image_url: 'https://picsum.photos/id/1027/200/200',
      playing: true,
      progress: 42,
    },
  },
  media_rail: {
    description:
      'Horizontal row of titled poster tiles for a catalog shelf, such as Because you watched or Continue watching. items: [{title, subtitle, image_url, progress}] where progress is 0 to 100 and draws a bar. Each tile emits select.',
    compact: 'Horizontal shelf of poster tiles with progress.',
    routing: 'Use for a content shelf on a streaming or media home screen.',
    intents: ['content shelf', 'because you watched', 'media rail'],
    aliases: ['poster_rail', 'shelf', 'carousel_rail'],
    fields: { title: { zod: 'str' }, items: { zod: 'any' } },
    example: {
      title: 'Because you watched',
      items: [
        {
          title: 'Neon Harbor',
          subtitle: 'Thriller · 2024',
          image_url: 'https://picsum.photos/id/237/400/600',
          progress: 60,
        },
        {
          title: 'Quiet Hours',
          subtitle: 'Drama · 2023',
          image_url: 'https://picsum.photos/id/238/400/600',
        },
      ],
    },
  },
  stay_card: {
    description:
      'Listing card for a short-term stay: photo, badge, place, location, rating and review count, dates, and nightly price. The heart toggles locally and emits wish. The card emits select to open the listing.',
    compact: 'Stay listing card with photo, rating, and nightly price.',
    routing: 'Use for accommodation search results. Not a shopping product.',
    intents: ['stay listing', 'hotel card', 'vacation rental card'],
    aliases: ['listing_card', 'accommodation_card', 'stay'],
    fields: {
      image_url: { zod: 'str' },
      title: { zod: 'str' },
      location: { zod: 'str' },
      rating: { zod: 'num' },
      review_count: { zod: 'num' },
      dates: { zod: 'str' },
      price: { zod: 'strNum' },
      price_unit: { zod: 'str' },
      badge: { zod: 'str' },
      wished: { zod: 'bool' },
    },
    example: {
      image_url: 'https://picsum.photos/id/1040/800/600',
      title: 'Seaside loft with balcony',
      location: 'Goa, India',
      rating: 4.9,
      review_count: 212,
      dates: '12–16 Jan',
      price: '₹6,400',
      price_unit: 'night',
      badge: 'Superhost',
      wished: false,
    },
  },
  ride_option: {
    description:
      'One ride tier in a ride picker: vehicle icon (Lucide name), tier name, seat capacity, pickup ETA, total fare, and an optional note. Selection highlights the row and emits select. Put several in a bottom_sheet.',
    compact: 'Ride tier row with ETA, capacity, and fare.',
    routing: 'Use for choosing a ride type. Not a product or shipping option.',
    intents: ['ride option', 'ride type picker', 'ride tier'],
    aliases: ['ride_tier', 'vehicle_option'],
    fields: {
      name: { zod: 'str' },
      icon: { zod: 'str' },
      capacity: { zod: 'num' },
      eta: { zod: 'str' },
      price: { zod: 'strNum' },
      note: { zod: 'str' },
      selected: { zod: 'bool' },
    },
    example: {
      name: 'Go',
      icon: 'car',
      capacity: 4,
      eta: '3 min',
      price: '₹212',
      note: 'Affordable rides',
      selected: true,
    },
  },
  restaurant_card: {
    description:
      'Restaurant tile for a delivery list: photo, promo line, name, cuisine, rating, delivery time, and delivery fee. Equal height in a columns grid. The whole card emits select to open the menu. A closed restaurant is dimmed and disabled.',
    compact: 'Delivery restaurant tile with rating, time, and fee.',
    routing: 'Use for food or grocery delivery listings.',
    intents: ['restaurant card', 'food delivery listing', 'delivery restaurant'],
    aliases: ['food_card', 'vendor_card'],
    fields: {
      image_url: { zod: 'str' },
      name: { zod: 'str' },
      cuisine: { zod: 'str' },
      rating: { zod: 'num' },
      review_count: { zod: 'num' },
      delivery_time: { zod: 'str' },
      delivery_fee: { zod: 'strNum' },
      promo: { zod: 'str' },
      closed: { zod: 'bool' },
    },
    example: {
      image_url: 'https://picsum.photos/id/292/800/500',
      name: 'Spice Route',
      cuisine: 'Indian · Biryani',
      rating: 4.6,
      review_count: 1200,
      delivery_time: '25–30 min',
      delivery_fee: '₹29',
      promo: 'Free delivery over ₹300',
      closed: false,
    },
  },
  buy_box: {
    description:
      'Purchase panel for one product: price with compare-at price, delivery promise, stock line, a bounded quantity stepper, a primary buy button, and an optional secondary wishlist button. Bind quantity with {$bindState}. Primary emits press, secondary emits wish, and stepper changes emit change.',
    compact: 'Purchase panel with price, delivery, quantity, and buy.',
    routing: 'Use for the buy controls on a product detail page. Not a cart line.',
    intents: ['buy box', 'add to cart panel', 'product purchase panel'],
    aliases: ['purchase_panel', 'buy_panel'],
    fields: {
      title: { zod: 'str' },
      price: { zod: 'strNum' },
      compare_at_price: { zod: 'strNum' },
      delivery: { zod: 'str' },
      stock_label: { zod: 'str' },
      quantity: { zod: 'num' },
      max: { zod: 'num' },
      primary_label: { zod: 'str' },
      secondary_label: { zod: 'str' },
    },
    example: {
      title: 'Wireless Headphones',
      price: '₹3,499',
      compare_at_price: '₹4,999',
      delivery: 'Free delivery by Thu, 6 Dec',
      stock_label: 'In stock',
      quantity: 1,
      max: 10,
      primary_label: 'Buy now',
      secondary_label: 'Save for later',
    },
  },
  balance_header: {
    description:
      'Account balance header: label, large amount with a hide toggle, currency, and a change line. change_tone sets the change color (success, error, warning, or neutral). The hide toggle masks the amount locally and emits toggle_hidden.',
    compact: 'Account balance with hide toggle and change line.',
    routing: 'Use at the top of a wallet, bank, or account screen.',
    intents: ['balance header', 'account balance', 'wallet balance'],
    aliases: ['wallet_balance', 'account_balance'],
    fields: {
      label: { zod: 'str' },
      amount: { zod: 'strNum' },
      currency: { zod: 'str' },
      change: { zod: 'str' },
      change_tone: { zod: 'str' },
      hidden: { zod: 'bool' },
    },
    example: {
      label: 'Total balance',
      amount: '1,24,380.50',
      currency: 'INR',
      change: '+₹2,140 this month',
      change_tone: 'success',
      hidden: false,
    },
  },
  transaction_row: {
    description:
      'One transaction row: merchant icon (Lucide name), merchant, category and date, and a signed amount. Amounts starting with + show in the success color. Status shows under the amount when set, such as pending. The row emits select to open details.',
    compact: 'Transaction row with merchant, date, and signed amount.',
    routing: 'Use for a transaction list in banking, wallet, or expense screens.',
    intents: ['transaction row', 'payment history item', 'bank transaction'],
    aliases: ['transaction_item', 'payment_row'],
    fields: {
      merchant: { zod: 'str' },
      category: { zod: 'str' },
      date: { zod: 'str' },
      amount: { zod: 'strNum' },
      icon: { zod: 'str' },
      status: { zod: 'str' },
    },
    example: {
      merchant: 'Blue Bottle Coffee',
      category: 'Food & drink',
      date: 'Today, 09:12',
      amount: '-₹320',
      icon: 'coffee',
    },
  },
  streak_pill: {
    description:
      'Compact streak counter: a flame, the day count, and a label. active shows the streak is alive today; inactive greys it out. Display only.',
    compact: 'Flame streak counter with day count.',
    routing: 'Use for a learning or habit streak counter. Not a rating or score.',
    intents: ['streak counter', 'day streak', 'habit streak'],
    aliases: ['streak_badge', 'streak'],
    fields: { days: { zod: 'num' }, label: { zod: 'str' }, active: { zod: 'bool' } },
    example: { days: 12, label: 'day streak', active: true },
  },
  bottom_tab_bar: {
    description:
      'Mobile bottom tab bar with 3 to 5 icon-and-label destinations. The active tab uses the accent color and items can show a badge. items: [{label, icon (Lucide name), value, badge}]. Bind value with {$bindState}; each tap emits change.',
    compact: 'Mobile bottom navigation with icons, labels, and badges.',
    routing:
      'Use for app-level mobile navigation at the bottom of the screen. Not an in-page tab strip.',
    intents: ['bottom navigation', 'bottom tab bar', 'mobile tab bar'],
    aliases: ['bottom_nav', 'tab_bar_mobile', 'mobile_nav'],
    fields: { items: { zod: 'any' }, value: { zod: 'str' }, label: { zod: 'str' } },
    example: {
      items: [
        { label: 'Home', icon: 'house', value: 'home' },
        { label: 'Search', icon: 'search', value: 'search' },
        { label: 'Reels', icon: 'film', value: 'reels' },
        { label: 'Profile', icon: 'user', value: 'profile', badge: '2' },
      ],
      value: 'home',
    },
  },
  bottom_sheet: {
    description:
      'Mobile bottom sheet: a drag handle, a title and subtitle, and a peek height that expands to 85% of the viewport on tap. Put content in children. expanded binds the open state with {$bindState}. Tapping the handle emits change. Not a desktop side panel.',
    compact: 'Mobile bottom sheet that peeks and expands.',
    routing:
      'Use for mobile ride options, place details, or quick actions. Not a dialog on desktop.',
    intents: ['bottom sheet', 'mobile sheet', 'peek drawer'],
    aliases: ['sheet_mobile', 'drawer_bottom'],
    fields: {
      title: { zod: 'str' },
      subtitle: { zod: 'str' },
      expanded: { zod: 'bool' },
      peek: { zod: 'num' },
    },
    example: { title: 'Choose a ride', subtitle: '3 options nearby', expanded: false, peek: 180 },
  },
  chat_composer: {
    description:
      'Chat message box: a growing text field, attachment chips, an optional model label, and a send button that becomes Stop while status is streaming. Enter sends; Shift+Enter adds a line. Bind value with {$bindState} to keep the draft in state. Emits send, stop, and attach; the attach button shows only when on.attach is handled or attach: true. The send action should clear the bound draft.',
    compact: 'Chat message box with attachments, a model label, and send or stop.',
    routing:
      'Use for a chat input that sends a message to an assistant. Not a form field: use form_textarea for a plain form.',
    intents: ['chat input', 'message composer', 'prompt box', 'send message box'],
    aliases: ['prompt_input', 'message_input', 'chat_box'],
    fields: {
      placeholder: { zod: 'str' },
      value: { zod: 'str' },
      model: { zod: 'str' },
      attach: { zod: 'bool' },
      attachments: { zod: 'any' },
      status: { zod: 'str' },
      disabled: { zod: 'bool' },
    },
    example: {
      placeholder: 'Message the assistant',
      model: 'Claude Sonnet 5.5',
      attachments: [{ name: 'brief.pdf' }],
      status: 'idle',
    },
  },
  reasoning_block: {
    description:
      'Collapsible model reasoning. While status is running it shows the title with a spinner; when done it shows Thought for N seconds from seconds. body is Markdown shown when expanded. open starts it expanded.',
    compact: 'Collapsible thinking block: live while running, then how long it took.',
    routing:
      'Use above an assistant reply that shows its reasoning. Not a generic disclosure: use collapsible_panel for FAQs.',
    intents: ['model thinking', 'reasoning trace', 'thought for seconds', 'chain of thought'],
    aliases: ['thinking_block', 'reasoning_panel'],
    fields: {
      title: { zod: 'str' },
      body: { zod: 'str' },
      status: { zod: 'str' },
      seconds: { zod: 'num' },
      open: { zod: 'bool' },
    },
    example: {
      status: 'done',
      seconds: 4,
      body: 'The user wants the Q3 revenue summary, so I should check the table first and then compare it with the target.',
    },
  },
  message_actions: {
    description:
      'Icon buttons under one message: copy, retry, edit, good, and bad. actions picks which appear (default all five). Copy writes text to the clipboard. Each button emits its name. good and bad show as pressed after a click. Use selected to pre-press one.',
    compact: 'Copy, retry, edit, and thumbs buttons for one message.',
    routing: 'Use under an assistant or user message. Not a page toolbar or a set of choices.',
    intents: ['message actions', 'copy retry feedback buttons', 'reply toolbar', 'thumbs up down'],
    aliases: ['message_toolbar', 'reply_actions'],
    fields: {
      actions: { zod: 'any' },
      text: { zod: 'str' },
      selected: { zod: 'str' },
    },
    example: {
      text: 'Revenue grew 12% quarter over quarter.',
      actions: ['copy', 'retry', 'good', 'bad'],
      selected: 'good',
    },
  },
  reply_quote: {
    description:
      'Quoted message preview: a thin accent rule, the author, and up to two lines of the quoted text. Use above the composer to show what a reply answers, or inside a bubble. dismissable adds an X that emits dismiss.',
    compact: 'Quoted message preview for a reply.',
    routing:
      'Use to quote the message being replied to. Not a blockquote: use blockquote for article quotes.',
    intents: ['reply preview', 'quoted message', 'replying to'],
    aliases: ['quote_preview', 'replying_to'],
    fields: {
      author: { zod: 'str' },
      text: { zod: 'str' },
      dismissable: { zod: 'bool' },
    },
    example: {
      author: 'Ana',
      text: 'Can you check the Q3 numbers before we send this?',
      dismissable: true,
    },
  },
  message_status: {
    description:
      'Delivery line under an outgoing message. state is sending, sent, delivered, read, or failed. time shows after it. read_by shows Read by N in groups. failed shows error and a Retry button that emits retry.',
    compact: 'Sending, sent, delivered, read, or failed state with retry.',
    routing: 'Use under the latest outgoing message. Not an edit marker: use edited_marker.',
    intents: ['message delivery status', 'read receipt', 'failed message retry', 'seen by'],
    aliases: ['delivery_status', 'read_receipt'],
    fields: {
      state: { zod: 'str' },
      time: { zod: 'str' },
      error: { zod: 'str' },
      read_by: { zod: 'num' },
    },
    example: { state: 'read', time: '14:32', read_by: 4 },
  },
  edited_marker: {
    description:
      'Small Edited label under a message that changed. With versions of 2 or more it becomes a button labelled with the version count that emits history, so the reader can open earlier versions. label changes the wording.',
    compact: 'Edited label with an optional version history link.',
    routing: 'Use under a message that was edited. Not a delivery status: use message_status.',
    intents: ['edited message', 'message edit history', 'previous versions'],
    aliases: ['edited_label', 'edit_history'],
    fields: {
      label: { zod: 'str' },
      versions: { zod: 'num' },
    },
    example: { versions: 3 },
  },
  branch_picker: {
    description:
      'Previous and next controls for alternative replies, showing position such as 2 of 3. index is 1-based and bindable with {$bindState}; the arrows change it and emit change. Use after a regenerated answer.',
    compact: 'Previous and next version picker for regenerated replies.',
    routing: 'Use to switch between regenerated answers. Not result pagination: use pagination.',
    intents: ['regenerated answer versions', 'switch response branch', 'alternate reply'],
    aliases: ['version_picker', 'branch_switcher'],
    fields: {
      index: { zod: 'num' },
      count: { zod: 'num' },
      label: { zod: 'str' },
    },
    example: { index: 2, count: 3 },
  },
  date_divider: {
    description:
      'Centered date label between messages on different days, such as Today or Yesterday, with a hairline on each side. label is the text.',
    compact: 'Centered day label between chat messages.',
    routing: 'Use between messages on different days. Not a section heading.',
    intents: ['chat date separator', 'day divider', 'today yesterday label'],
    aliases: ['day_separator', 'date_separator'],
    fields: { label: { zod: 'str' } },
    example: { label: 'Today' },
  },
  unread_divider: {
    description:
      'Line that marks where unread messages start, labelled New messages with an optional count. Place it once, above the first unread message.',
    compact: 'New messages line above the first unread message.',
    routing:
      'Use once per thread, above the first unread message. Not a date separator: use date_divider.',
    intents: ['new messages divider', 'unread marker'],
    aliases: ['new_messages', 'unread_line'],
    fields: {
      label: { zod: 'str' },
      count: { zod: 'num' },
    },
    example: { count: 3 },
  },
  scroll_to_latest: {
    description:
      'Jump to latest button for a thread the reader scrolled away from. count shows messages that arrived meanwhile. visible false hides it. Emits press so the page can scroll the thread to the bottom.',
    compact: 'Jump to latest button with an unread count.',
    routing:
      'Use over a thread scrolled away from its newest message. Not a back-to-top button: use scroll_to_top.',
    intents: ['jump to latest', 'scroll to bottom chat', 'new messages below'],
    aliases: ['jump_to_latest', 'scroll_bottom'],
    fields: {
      label: { zod: 'str' },
      count: { zod: 'num' },
      visible: { zod: 'bool' },
    },
    example: { count: 2 },
  },
  tool_approval: {
    description:
      'Approval card for a tool call the agent wants to run. Shows the tool name, a summary of what it will do, and the input as JSON. While state is waiting it shows Allow and Deny, which emit approve and deny. state can also be running, done, denied, or failed; error shows a failure message.',
    compact: 'Allow or Deny card for a tool call that needs approval.',
    routing: 'Use before a risky tool call runs. Not a finished tool result: use tool_call_card.',
    intents: ['tool approval', 'allow tool call', 'approve action', 'permission prompt'],
    aliases: ['approval_card', 'permission_prompt'],
    fields: {
      tool: { zod: 'str' },
      summary: { zod: 'str' },
      input: { zod: 'any' },
      state: { zod: 'str' },
      error: { zod: 'str' },
    },
    example: {
      tool: 'send_email',
      summary: 'Send the Q3 summary to ana@example.com',
      input: { to: 'ana@example.com', subject: 'Q3 summary' },
      state: 'waiting',
    },
  },
  agent_question: {
    description:
      'A question the agent asks before it can continue, with choice buttons. options are strings or {label, value} objects. Choosing one sets selected (bindable with {$bindState}) and emits select. allow_other adds a text field for a free answer.',
    compact: 'Question from the agent with choice buttons and an optional free answer.',
    routing:
      'Use when the agent needs a decision before it can continue. Not a poll or quiz: use poll_block or quiz_question.',
    intents: [
      'agent asks question',
      'clarifying question',
      'choose an option for assistant',
      'ask the user',
    ],
    aliases: ['clarifying_question', 'ask_user'],
    fields: {
      question: { zod: 'str' },
      options: { zod: 'any' },
      selected: { zod: 'str' },
      allow_other: { zod: 'bool' },
      placeholder: { zod: 'str' },
    },
    example: {
      question: 'Which quarter should I compare against?',
      options: ['Q2 2026', 'Q3 2025', { label: 'Last 12 months', value: 'ttm' }],
      allow_other: true,
    },
  },
  handoff_status: {
    description:
      'Banner for a support chat that moves between the AI and a person. state is ai (the assistant is answering), waiting (connecting to a teammate, with an optional eta), connected (agent names the teammate), or closed. While waiting, a Cancel button emits cancel.',
    compact: 'Banner for AI answering, waiting for a teammate, connected, or closed.',
    routing:
      'Use in a support chat when the conversation moves between the AI and a person. Not a service status page: use status_pill.',
    intents: [
      'handoff to human agent',
      'connecting to teammate',
      'support handover',
      'escalated to agent',
    ],
    aliases: ['handover_status', 'agent_handoff'],
    fields: {
      state: { zod: 'str' },
      agent: { zod: 'str' },
      eta: { zod: 'str' },
      detail: { zod: 'str' },
    },
    example: {
      state: 'waiting',
      eta: 'about 2 minutes',
      detail: 'I could not find that in our help articles.',
    },
  },
  conversation_list: {
    description:
      "Selectable conversation list for the Chats tab. items: [{id, name, last_message, time, group, unread, status (online|away|busy|offline), kind (direct|group|channel), avatar, pinned, muted}]. Bind value with {$bindState: '/ui/activeConversation'}. Set compact: true or hide_avatar: true for AI chat history. The open thread stacks under this list. Emits select and delete.",
    compact: 'Selectable conversation list for the Chats tab.',
    routing:
      'Use on the Chats tab for chat history, DMs, groups, and channels. Never use entity_list for conversations, and do not put this list in a sidebar.',
    intents: [
      'conversation list',
      'chat history',
      'inbox threads',
      'direct messages list',
      'channels list',
    ],
    aliases: ['thread_list', 'dm_list', 'chat_list', 'inbox_list', 'history_list'],
    fields: {
      title: { zod: 'str' },
      items: { zod: 'any' },
      value: { zod: 'str' },
      empty_text: { zod: 'str' },
      framed: { zod: 'bool' },
      compact: { zod: 'bool' },
      hide_avatar: { zod: 'bool' },
    },
    example: {
      title: 'Conversations',
      value: 'conv-1',
      items: [
        {
          id: 'conv-1',
          name: 'Sarah Wilson',
          last_message: 'Hey! Are you free for a quick call?',
          time: '2m',
          unread: 3,
          status: 'online',
          kind: 'direct',
        },
        {
          id: 'conv-2',
          name: 'Product Team',
          last_message: 'Roadmap finalized for Q3',
          time: '15m',
          unread: 1,
          status: 'online',
          kind: 'group',
        },
      ],
    },
  },
  form_file: {
    description:
      'File upload. Bind value: {"$bindState": "/form/<key>"}. The chosen file is stored as a data URL. Files larger than 10 MB are rejected. Fields: label: string (optional); name: string (optional); placeholder: string (optional); hint: string (optional); error: string (optional); rules: array of strings (optional); value: string (optional); required: boolean (optional).',
    compact: 'File upload field that stores the chosen file as a data URL.',
    routing: 'Use for a document or image the user uploads. Not a URL field.',
    intents: ['upload a file', 'choose a document', 'attach an image'],
    aliases: ['file_input', 'file_upload'],
    fields: {
      label: { zod: 'str' },
      name: { zod: 'str' },
      placeholder: { zod: 'str' },
      hint: { zod: 'str' },
      error: { zod: 'str' },
      rules: { zod: 'any' },
      value: { zod: 'str' },
      required: { zod: 'bool' },
    },
    example: {
      label: 'Document',
      placeholder: 'Choose a file',
    },
  },
  chat_header: {
    description:
      "Header bar above a thread or detail pane: optional avatar with presence dot, title (name), status or model subtitle, and right-side icon buttons (actions: subset of search, call, video, info, more; with no actions, only the ones its on handles show). Set hide_avatar: true or kind: 'assistant' for AI threads. Clicking an action emits its name.",
    compact: 'Thread header with optional avatar, presence, subtitle, and icon actions.',
    routing:
      'Use at the top of a thread pane above chat_sequence. Bind name/subtitle/status with $computed findRow on /ui/activeConversation.',
    intents: ['chat header', 'conversation header', 'thread header', 'active chat bar'],
    aliases: ['thread_header', 'conversation_header'],
    fields: {
      name: { zod: 'str' },
      subtitle: { zod: 'str' },
      avatar: { zod: 'str' },
      status: { zod: 'str' },
      kind: { zod: 'str' },
      hide_avatar: { zod: 'bool' },
      actions: { zod: 'any' },
    },
    example: {
      name: 'Sarah Wilson',
      subtitle: 'Online · Active now',
      status: 'online',
      kind: 'direct',
      actions: ['search', 'call', 'info'],
    },
  },
}

const catalog = readJson<{ components: Record<string, CatalogComponent> }>(
  'public/catalogue/a2ui-atoms-v1.json'
)
const spec = readJson<{ atoms: SpecAtom[] }>('public/spec.json')
const specByName = new Map(spec.atoms.map((atom) => [atom.type, atom]))
const names = [...new Set([...Object.keys(catalog.components), ...Object.keys(LOCAL_ATOMS)])].sort()

const catalogLines: string[] = []
const examples: Record<string, Record<string, unknown>> = {}
const index: Array<Record<string, unknown>> = []

/** Overrides for atoms whose Python A2UI descriptions contradict json-render tree/slot semantics. */
const DESCRIPTION_OVERRIDES: Record<string, string> = {
  tab_group:
    'The page switcher. Pass options: [{value, label, icon}] and value: {$bindState: "/ui/page"}. Put one child element per option, in the same order, and list only the tab_group under the page header. It shows the active child.',
  columns:
    'Layout container. items: [] stacks children down the page. layout "row" is a toolbar (justify start|center|end|between). cols 2–4 is a card grid inside a tab. Do not use a sidebar, master-detail, split, or panel layout, and do not set a fixed height.',
  chat_sequence:
    'Scrollable message stream for messaging threads, AI assistants, or comment logs. Pass messages: [{id, role ("user"|"assistant"|"other"|"system"), kind ("text"|"tool_call"), sender, text, time, day, status, reactions, reply_to, tool, meta}]. Set style: "document" for full-width markdown AI answers (user right-aligned, assistant unboxed full-width prose + collapsible tool calls) or style: "bubbles" (default) for messaging.',
  chip_group:
    'Horizontal row of filter or choice chips. Pass chips: [{value, label, color, active}]. Bind value: {$bindState: "/filters/<key>"} for single-select filter pills that drive filterRows; emits change and press.',
  page_header:
    'App title, used once. The default is the bordered card for the app name. variant "pane" is a one-line label for the current item inside a tab, with no icon and no card. A section title is a heading, not another page_header.',
  modal:
    'Overlay (dialog, drawer, or popover) with interactive children. presentation "modal"|"drawer"|"popover"; trigger_label, trigger_icon, trigger_variant "primary"|"secondary"|"icon"; title; opening emits open, confirm_label emits press, dismissing emits close. Bind open: {$bindState: "/ui/<name>"}. For a modal opened by a row action, set trigger: false (no stray button) and open it with setState from the action.',
  data_table_sortable:
    'Sortable table for CRUD lists. columns: [{key, label, type}] (or headers matched to row keys ignoring case and spaces, "Due Date" → dueDate). row_actions: [{id, label, icon, tone}] with id edit|delete|view|open|duplicate|archive renders a button per row that writes the row to selection and emits its id (any other id emits action and writes it to action). Bind selection: {$bindState: "/selection/<name>"} and handle on.edit (e.g. open an edit drawer). selectable adds checkboxes bound by selected.',
  glass_card:
    'Titled frosted-glass section card matching the Aurora theme. Put child elements in children, or short plain Markdown in content (NEVER raw HTML tags, NEVER custom bg/border colors).',
}

/** Arena props added to upstream atoms, mostly bindable choices so a spec can read what the user picked. */
const EXTRA_FIELDS: Record<string, Record<string, LocalField['zod']>> = {
  tab_group: { value: 'str' },
  chip_group: { value: 'str' },
  chat_sequence: { style: 'str' },
  data_table_sortable: {
    columns: 'any',
    selection: 'any',
    selected: 'any',
    sort: 'any',
    row_actions: 'any',
    action: 'str',
    selectable: 'bool',
    empty_text: 'str',
    title: 'str',
  },
  modal: {
    open: 'bool',
    trigger: 'bool',
    presentation: 'str',
    confirm_label: 'str',
    close_label: 'str',
  },
  action_items: { filter: 'str' },
  agenda_block: { filter: 'str' },
  inventory_table: { filter: 'str' },
  playbook: { active: 'num' },
  form: { value: 'any', description: 'str' },
  command_palette: { value: 'str' },
  feedback_prompt: { comment: 'str' },
  newsletter_cta: { value: 'str' },
}

function pushLocalAtom(name: string, local: LocalAtom) {
  examples[name] = local.example
  const shape = Object.entries(local.fields).map(([field, spec]) => {
    const helper = spec.required ? `${spec.zod}Req` : spec.zod
    return `${JSON.stringify(field)}: ${helper}()`
  })
  const description = clipWithNote(local.description, bindingNote(name, local.description))
  catalogLines.push(
    `  ${name}: {`,
    `    props: z.object({ ${shape.join(', ')} }).passthrough(),`,
    ...(isContainerAtom(name) ? [`    slots: ["default"],`] : []),
    ...(eventsOf(name).length ? [`    events: ${JSON.stringify(eventsOf(name))},`] : []),
    `    description: ${JSON.stringify(description)},`,
    `  },`
  )
  index.push({
    name,
    compact: local.compact,
    routing: local.routing,
    intents: local.intents,
    aliases: local.aliases,
    fields: Object.keys(local.fields),
  })
}

for (const name of names) {
  const local = LOCAL_ATOMS[name]
  const component = catalog.components[name]
  if (!component) {
    if (local) pushLocalAtom(name, local)
    continue
  }
  const specAtom = specByName.get(name)
  const required = new Set((component.required ?? []).filter((field) => field !== 'component'))
  const fields = Object.entries(component.properties ?? {}).filter(
    ([field]) => field !== 'component'
  )

  examples[name] = exampleOf(name)
  const shape = fields.map(
    ([field, property]) =>
      `${JSON.stringify(field)}: ${zodFor(property, required.has(field), examples[name][field])}()`
  )
  if (name === 'tab_group') {
    const panelsIdx = shape.findIndex((s) => s.startsWith('"panels":'))
    if (panelsIdx >= 0) shape[panelsIdx] = '"panels": any()'
  }
  const extraFields = Object.entries(EXTRA_FIELDS[name] ?? {}).filter(
    ([field]) => !shape.some((s) => s.startsWith(`${JSON.stringify(field)}:`))
  )
  for (const [field, helper] of extraFields) shape.push(`${JSON.stringify(field)}: ${helper}()`)
  const bindableFields = bindablePropsOf(name).filter(
    (field) => !shape.some((s) => s.startsWith(`${JSON.stringify(field)}:`))
  )
  for (const field of bindableFields) shape.push(`${JSON.stringify(field)}: any()`)
  const notes = fields.map(([field, property]) => fieldNote(field, property, required.has(field)))
  const summary = clipSummary(
    (component.description ?? specAtom?.description ?? name).replace(/\s+/g, ' ').trim()
  )
  let description =
    DESCRIPTION_OVERRIDES[name] ??
    (notes.length ? `${summary} Fields: ${notes.join('; ')}.` : summary)
  description = description
    .replace(/\b(raw|inner)\s+HTML(\s+string|\s+content)?\b/gi, 'plain Markdown')
    .replace(/\bHTML\s+content\b/gi, 'plain Markdown')
    .replace(/\bsimple\s+HTML\b/gi, 'plain Markdown')
  description = clipWithNote(description, bindingNote(name, description))

  catalogLines.push(
    `  ${name}: {`,
    `    props: z.object({ ${shape.join(', ')} }).passthrough(),`,
    ...(isContainerAtom(name) ? [`    slots: ["default"],`] : []),
    ...(eventsOf(name).length ? [`    events: ${JSON.stringify(eventsOf(name))},`] : []),
    `    description: ${JSON.stringify(description)},`,
    `  },`
  )

  index.push({
    name,
    compact: specAtom?.compact_description ?? summary,
    routing: (component['x-routing-text'] ?? specAtom?.routing_text ?? '')
      .replace(/\s+/g, ' ')
      .trim(),
    intents: component['x-intent-phrases'] ?? specAtom?.intent_phrases ?? [],
    aliases: component['x-aliases'] ?? [],
    fields: [
      ...fields.map(([field]) => field),
      ...extraFields.map(([field]) => field),
      ...bindableFields,
    ],
  })
}

const catalogFile = [
  '// Generated by scripts/a2ui/generate-schemas.ts from the a2ui catalog (MIT). Do not edit by hand.',
  'import { z } from "zod";',
  '',
  'const str = () => z.string().nullable().optional();',
  'const strReq = () => z.string();',
  'const num = () => z.number().nullable().optional();',
  'const numReq = () => z.number();',
  'const bool = () => z.boolean().nullable().optional();',
  'const strNum = () => z.union([z.string(), z.number()]).nullable().optional();',
  'const strNumReq = () => z.union([z.string(), z.number()]);',
  'const any = () => z.unknown();',
  'const anyReq = () => z.unknown().refine((value) => value !== undefined && value !== null, "Required");',
  '',
  `/** The ${names.length} A2UI atoms as json-render component definitions, keyed by their snake_case type. */`,
  'export const A2UI_CATALOG = {',
  ...catalogLines,
  '};',
  '',
  'export type A2uiAtomName = keyof typeof A2UI_CATALOG;',
  '',
  'export const A2UI_ATOM_NAMES = Object.keys(A2UI_CATALOG) as A2uiAtomName[];',
  '',
].join('\n')

const present = names.filter((name) => existsSync(join(OUT_DIR, letterOf(name), `${name}.tsx`)))
const registryFile = [
  '// Generated by scripts/a2ui/generate-schemas.ts. Do not edit by hand.',
  'import type { A2uiAtomName } from "./schemas.generated";',
  'import { lazyAtom, MissingAtom, type AtomComponent } from "./shared/lazy";',
  '',
  `/** ${present.length} of ${names.length} atoms have a component. The rest render MissingAtom. */`,
  'export const A2UI_COMPONENTS: Record<A2uiAtomName, AtomComponent> = {',
  ...names.map((name) =>
    present.includes(name)
      ? `  ${name}: lazyAtom(() => import("./${letterOf(name)}/${name}")),`
      : `  ${name}: MissingAtom,`
  ),
  '};',
  '',
  `export const A2UI_PORTED_ATOMS: readonly A2uiAtomName[] = ${JSON.stringify(present)};`,
  '',
].join('\n')

const demoModules = [...new Set(names.map(letterOf))].flatMap((letter) =>
  existsSync(join(OUT_DIR, letter))
    ? readdirSync(join(OUT_DIR, letter))
        .filter((file) => /^demos(-[a-z0-9]+)?\.ts$/.test(file))
        .sort()
        .map((file) => ({
          path: `./${letter}/${file.replace(/\.ts$/, '')}`,
          id: `${letter}_${file.replace(/\.ts$/, '').replace(/-/g, '_')}`,
        }))
    : []
)
const demosFile = [
  '// Generated by scripts/a2ui/generate-schemas.ts. Do not edit by hand.',
  'import examples from "./examples.generated.json";',
  'import type { A2uiAtomName } from "./schemas.generated";',
  ...demoModules.map(({ path, id }) => `import { DEMOS as ${id} } from "${path}";`),
  '',
  "/** Hand-written demo payloads from each letter folder's demos*.ts, for atoms whose catalog example is thin or invalid. */",
  `export const A2UI_DEMOS: Partial<Record<A2uiAtomName, Record<string, unknown>>> = { ${demoModules.map(({ id }) => `...${id}`).join(', ')} };`,
  '',
  '/** The payload the gallery, the tests and the prompt show for an atom: its demo, else the catalog example. */',
  'export function atomPayload(name: A2uiAtomName): Record<string, unknown> {',
  '  return A2UI_DEMOS[name] ?? (examples as Record<string, Record<string, unknown>>)[name] ?? {};',
  '}',
  '',
].join('\n')

const outputs: Record<string, string> = {
  'demos.generated.ts': demosFile,
  'schemas.generated.ts': catalogFile,
  'examples.generated.json': `${JSON.stringify(examples, null, 1)}\n`,
  'index.generated.json': `${JSON.stringify(index)}\n`,
  'registry.generated.ts': registryFile,
}

let stale = false
for (const [file, contents] of Object.entries(outputs)) {
  const path = join(OUT_DIR, file)
  if (CHECK) {
    const current = existsSync(path) ? readFileSync(path, 'utf8') : ''
    if (current !== contents) {
      console.error(`${file} is stale. Run: bun scripts/a2ui/generate-schemas.ts`)
      stale = true
    }
  } else {
    writeFileSync(path, contents)
  }
}
if (CHECK && stale) process.exit(1)
console.log(
  `${CHECK ? 'Checked' : 'Wrote'} ${names.length} atoms (${present.length} with components).`
)
