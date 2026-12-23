import type { IconName } from '../components/Icon';

export const BLOG_CATEGORIES = ['Materials', 'Design & Ideas', 'Process', 'Guides'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

/**
 * One piece of an article body. Text may use **bold** and *italic*.
 * Built for skimming: short paragraphs, plus pieces that break up the text.
 * - takeaways: the "In short" box at the top of a post
 * - statement: a short line set large, with an optional lead-in above it
 * - stats: big figures with a label under each (note = small print below)
 * - cards: small icon cards, two to a row
 * - list: bullets, or numbered steps when ordered is true
 * - gallery: photos side by side at one height (w/h is the photo's shape)
 */
export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'takeaways'; title?: string; items: string[] }
  | { type: 'statement'; lead?: string; text: string }
  | { type: 'stats'; items: { value: string; label: string }[]; note?: string }
  | { type: 'cards'; items: { icon: IconName; title: string; text: string }[] }
  | { type: 'list'; intro?: string; items: string[]; ordered?: boolean }
  | { type: 'gallery'; images: { src: string; alt: string; w: number; h: number }[]; caption?: string }
  | { type: 'divider' };

export interface Blog {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: {
    /** Plain-text opening, used where the full body isn't shown. */
    intro: string;
    /** Older format. Posts with a body leave this empty. */
    sections: {
      heading: string;
      paragraphs: string[];
    }[];
    /** Heading of the closing box. Defaults to "Conclusion". */
    conclusionTitle?: string;
    /** Paragraphs are separated by a blank line. */
    conclusion: string;
    /** The article itself. When set it is used in place of intro and sections. */
    body?: BlogBlock[];
  };
  coverImage: string;
  /** Shown on the blog page and used by its filter pills. */
  category: BlogCategory;
  tags: string[];
  date: string;
  readTime: string;
  author: string;
  /** References for the facts in the post, listed under the article. */
  sources?: { title: string; publisher: string; url: string }[];
  /** Waiting for review: shown on localhost only, never on the live site. */
  draft?: boolean;
}

const AUTHOR = 'Hulma Cebu Design Team';
const photo = (name: string, alt: string, w = 800, h = 645) => ({ src: `/images/site/${name}.webp`, alt, w, h });

const allBlogs: Blog[] = [
  {
    id: 6,
    title: "How to Care for Fiberglass in the Philippine Climate",
    slug: "fiberglass-care-maintenance-philippines",
    excerpt: "How to clean and protect fiberglass in strong sun, salt air, heavy rain and typhoon season. A simple routine for planters, panels and furniture.",
    content: {
      intro: "Fiberglass doesn't ask for much, but our climate asks a lot of every material. Here's a simple routine that keeps fiberglass planters, panels and furniture looking good through sun, salt air and typhoon season.",
      sections: [],
      body: [
        {
          type: 'takeaways',
          items: [
            "**Clean with mild soap and water** and a soft cloth or sponge. That covers most of it.",
            "**Skip harsh cleaners.** No scouring powder, solvents, ammonia or chlorine bleach.",
            "**Rinse more often near the sea**, and check pieces after a storm.",
            "**Small cracks are worth a look**, since some stay in the surface and some go deeper.",
          ],
        },
        { type: 'p', text: "One of the reasons people choose fiberglass is that it doesn't need much looking after. It won't rust, rot or need sealing every year." },
        { type: 'p', text: "Still, *low maintenance* isn't *no maintenance*. And the Philippines is a tough place for any finish." },
        { type: 'p', text: "A lot of what we know about fiberglass outdoors comes from boats, which sit in sun and salt water all year. Their care advice is useful on land too, so we've borrowed from it here." },

        { type: 'h2', text: "Why Our Climate Is Hard on Finishes" },
        { type: 'p', text: "Outdoor pieces here deal with four things at once: **strong sun, heavy rain, humid air and, near the coast, salt.**" },
        { type: 'p', text: "UV is strongest near the equator, where the sun is most directly overhead, and the US Environmental Protection Agency notes that the ozone layer is naturally thinner over the tropics. Clouds cut UV down, but not completely, so a grey day still counts." },
        { type: 'p', text: "Then there are the storms. PAGASA, our national weather agency, says more tropical cyclones enter the Philippine Area of Responsibility than anywhere else in the world." },
        {
          type: 'stats',
          items: [
            { value: "20", label: "tropical cyclones a year in the region, on average" },
            { value: "8 or 9", label: "of them cross the Philippines" },
          ],
          note: "Source: PAGASA",
        },
        { type: 'p', text: "None of this means fiberglass can't handle it. It just means a little regular care goes a long way." },

        { type: 'h2', text: "Everyday Cleaning" },
        { type: 'p', text: "For most pieces, this is all you need:" },
        {
          type: 'list',
          ordered: true,
          items: [
            "**Rinse** off loose dust and leaves with plain water.",
            "**Wash** with a soft cloth or sponge and mild soap in water.",
            "**Rinse again** so no soap is left behind.",
            "**Dry** with a soft towel, or let it air-dry in the shade.",
          ],
        },
        { type: 'p', text: "Indoor pieces only need a wipe now and then. Outdoor pieces do better with a wash every few weeks, more often in dusty spots or near the sea." },
        {
          type: 'list',
          intro: "What to leave out of the bucket:",
          items: [
            "Scouring powder and other abrasive cleaners",
            "Scrubbing pads and stiff wire brushes",
            "Solvents like thinner or acetone",
            "Ammonia and chlorine bleach",
          ],
        },
        { type: 'p', text: "Boat maker MasterCraft puts it plainly: abrasive cleaners, solvents, ammonia and chlorine **will damage the gelcoat**, the smooth outer layer on many fiberglass pieces." },

        { type: 'h2', text: "Sun and Fading" },
        { type: 'p', text: "Every outdoor finish changes in the sun over time. The care guide from TAP Plastics, a US plastics and fiberglass supplier, notes that **darker colors fade faster** because they absorb more UV and hold more heat, while whites and off-whites can turn slightly yellow." },
        { type: 'p', text: "On smooth gelcoat finishes, wax helps. TAP recommends waxing every three months where pieces are used all year, which is the case for almost everything outdoors here. Wax in the shade, not in direct sun." },
        { type: 'p', text: "If a glossy surface has gone dull or chalky, a fiberglass polishing compound can bring it back. Start with the gentlest product and work up only if you need to." },
        { type: 'statement', lead: "One important exception:", text: "Textured, painted and stone-look finishes don't need wax or polish." },
        { type: 'p', text: "Polishing can wear down a texture or leave shiny patches on a matte surface. For these finishes, soap and water is enough. If you're not sure which finish you have, ask us before trying anything stronger." },

        { type: 'h2', text: "Salt Air and Coastal Spots" },
        { type: 'p', text: "Pieces at a beach resort or a seaside home pick up a fine layer of salt over time. It dulls the surface and holds on to moisture." },
        { type: 'p', text: "The fix is simple: **rinse with fresh water more often.** Boat owners do this after every trip, using a little mild soap after time in salt water. A rinse every week or two is a good habit for pieces close to the shore." },

        { type: 'h2', text: "Rainy Season and Typhoons" },
        { type: 'p', text: "Rain itself isn't the problem. Things left sitting on a surface are. TAP warns that cushions, mats and towels can trap water and cause **mildew and discoloration** underneath." },
        { type: 'p', text: "The same goes for covers. If you cover a piece, use something breathable like canvas. Plastic sheeting traps moisture against the surface." },
        {
          type: 'list',
          intro: "Before a typhoon:",
          items: [
            "Bring smaller and lighter pieces indoors, or tie them down",
            "Move empty planters, which are light enough to tip in strong wind",
            "Clear planter drain holes so water can get out",
          ],
        },
        { type: 'p', text: "After the storm, rinse off mud and debris and take a quick look for chips or cracks." },

        { type: 'h2', text: "Small Cracks and Chips" },
        { type: 'p', text: "Fine lines on the surface, sometimes called **spider cracks**, are often only cosmetic. Power & Motoryacht explains that some stay within the gelcoat, while others go deeper into the layers underneath." },
        { type: 'p', text: "It's also worth asking why a crack appeared. A loose fixing, a knock or a piece flexing under weight can keep causing new ones until it's sorted out." },
        { type: 'p', text: "The good news is that **fiberglass can be repaired and refinished.** A chip or crack is rarely a reason to replace a whole piece. Send us a photo and we'll tell you what it needs." },

        { type: 'h2', text: "A Simple Care Schedule" },
        {
          type: 'cards',
          items: [
            { icon: 'droplets', title: "Every few weeks", text: "Rinse and wash outdoor pieces with mild soap and water." },
            { icon: 'waves', title: "Near the sea", text: "Add a fresh-water rinse every week or two." },
            { icon: 'sun', title: "Every three months", text: "Wax smooth gelcoat finishes. Skip this for textured ones." },
            { icon: 'weather', title: "After a storm", text: "Rinse off debris and check for chips or cracks." },
          ],
        },
      ],
      conclusionTitle: "The Bottom Line",
      conclusion: "Gentle cleaning, a little shade where you can, and a quick check after bad weather. That's most of what fiberglass needs to keep looking good here.\n\nHave a piece that needs attention, or planning one for a tough spot? Talk to us about finishes made for it."
    },
    coverImage: "/images/site/about-wwd-garden-001.webp",
    category: "Guides",
    tags: ["Fiberglass Care", "Fiberglass Maintenance Philippines", "Outdoor Fiberglass", "Gelcoat Cleaning"],
    date: "2026-12-22",
    readTime: "4 min read",
    author: AUTHOR,
    sources: [
      { title: "Tropical Cyclone Information", publisher: "PAGASA (DOST)", url: "https://www.pagasa.dost.gov.ph/climate/tropical-cyclone-information" },
      { title: "The Sun, UV, and You (EPA 430-K-06-002)", publisher: "US Environmental Protection Agency", url: "https://www.epa.gov/sites/default/files/documents/sunuvu.pdf" },
      { title: "Learn About the UV Index", publisher: "US Environmental Protection Agency", url: "https://www.epa.gov/sunsafety/learn-about-uv-index" },
      { title: "Gelcoat Surfaces: Care and Maintenance", publisher: "TAP Plastics", url: "https://www.tapplastics.com/image/pdf/Gelcoat%20Care.pdf" },
      { title: "Cleaning the Boat", publisher: "MasterCraft", url: "https://www.mastercraft.com/knowledge-center/cleaning-the-boat/" },
      { title: "How to Repair Spider Cracks in Fiberglass", publisher: "Power & Motoryacht", url: "https://powerandmotoryacht.com/maintenance/how-repair-spider-cracks-fiberglass/" },
    ],
    draft: true,
  },
  {
    id: 5,
    title: "What Is Fiberglass? A Simple Guide",
    slug: "what-is-fiberglass-a-simple-guide",
    excerpt: "A simple introduction to the material, how it's made, and why it works so well for custom design.",
    content: {
      intro: "If you've seen a sculptural planter, a curved countertop or a large installation and wondered what it was made of, there's a good chance the answer is fiberglass.",
      sections: [],
      body: [
        {
          type: 'takeaways',
          items: [
            "Fiberglass is fine glass fibers held together by resin.",
            "It's built up in layers over a mold, so it can take almost any shape.",
            "The result is light, strong, and easy to finish in many different ways.",
          ],
        },
        { type: 'p', text: "If you've come across a sculptural planter, a curved countertop or a large installation and wondered, *“What is that made of?”*, there's a good chance the answer is fiberglass." },
        { type: 'p', text: "It has been used for decades in boats, cars, buildings and industry. Today it's also finding its place in interiors, architecture, furniture and custom design." },
        { type: 'p', text: "So what exactly is it? And why do designers choose it over heavier, more traditional materials?" },

        { type: 'h2', text: "So, What Exactly Is Fiberglass?" },
        { type: 'p', text: "At its simplest, fiberglass is a **composite material made from fine glass fibers combined with resin.** Each part has a job:" },
        {
          type: 'cards',
          items: [
            { icon: 'layers', title: "The glass fibers", text: "Give the material its strength and reinforcement." },
            { icon: 'droplets', title: "The resin", text: "Holds everything together and lets it take a shape." },
          ],
        },
        { type: 'statement', lead: "Think of it as two materials working together:", text: "Glass fibers + resin = fiberglass composite" },
        { type: 'p', text: "Together they make a material that is lightweight, durable and highly moldable. The fibers can be woven into fabric, formed into mats or layered by hand, depending on what the finished piece needs." },
        {
          type: 'gallery',
          images: [
            { src: "/images/site/blog5-mat-001.webp", alt: "Resin brushed onto a sheet of fiberglass mat", w: 166, h: 126 },
            { src: "/images/site/blog5-woven-001.webp", alt: "Woven glass fiber rolled into a curved mold", w: 151, h: 126 },
            { src: "/images/site/blog5-layup-001.webp", alt: "A worker laying up a large fiberglass form", w: 170, h: 126 },
          ],
          caption: "Fiberglass mat, woven glass fiber, and resin being laid up by hand.",
        },
        { type: 'divider' },

        { type: 'h2', text: "How Is Fiberglass Made?" },
        { type: 'p', text: "This is where it gets interesting. Most materials are cut down to a shape. **Fiberglass is built up around one.**" },
        {
          type: 'list',
          ordered: true,
          intro: "For custom pieces, the process usually goes like this:",
          items: [
            "**Make the mold.** It's shaped like the finished piece.",
            "**Lay up the layers.** Fiberglass goes into the mold and is combined with resin.",
            "**Let it cure.** The resin hardens and the layers become one rigid form.",
            "**Finish it.** Sand, shape, texture, coat or paint it to get the look you want.",
          ],
        },
        { type: 'p', text: "The details change with the size, shape, use and finish of each piece. The big advantage doesn't: **the material follows the design, instead of the design following the material.**" },
        {
          type: 'gallery',
          images: [
            { src: "/images/site/blog5-mold-001.webp", alt: "A large fiberglass piece being built over a mold in the workshop", w: 260, h: 161 },
            { src: "/images/site/blog5-finish-001.webp", alt: "Fiberglass layers being rolled out by hand", w: 246, h: 161 },
          ],
          caption: "From mold, to fiberglass layering, to finishing.",
        },
      ],
      conclusion: "Fiberglass is more than just a durable material. Its flexibility, light weight and ability to take on different shapes and finishes make it a versatile choice for custom design.\n\nFrom furniture and planters to architectural details and sculptural pieces, fiberglass gives designers more room to bring ideas to life."
    },
    coverImage: "/images/site/blog5cover.webp",
    category: "Guides",
    tags: ["What Is Fiberglass", "Fiberglass Guide", "Custom Fiberglass Cebu"],
    date: "2026-02-08",
    readTime: "2 min read",
    author: AUTHOR
  },
  {
    id: 1,
    title: "Why Architects in Cebu Are Choosing Fiberglass Cladding",
    slug: "fiberglass-cladding-modern-architecture",
    excerpt: "Any shape, a fraction of the weight of stone, and made for our climate. Here's why fiberglass cladding is showing up on more facades across Cebu.",
    content: {
      intro: "More architects in Cebu are specifying fiberglass cladding for a simple reason: it lets them build what they draw, without fighting the climate or the budget.",
      sections: [],
      body: [
        {
          type: 'takeaways',
          items: [
            "Molds into almost any shape, texture or finish, from terracotta to limestone.",
            "Weighs a fraction of stone, so it needs less structure and installs faster.",
            "Stands up to sun, rain, humidity and salt air without rotting or rusting.",
            "Low upkeep and local production keep long-term costs down.",
          ],
        },
        { type: 'p', text: "Cebu's skyline is changing, and so are the materials behind it." },
        { type: 'p', text: "More architects are specifying fiberglass cladding for a simple reason: **it lets them build what they draw**, without fighting the climate or the budget." },

        { type: 'h2', text: "Design Without the Usual Limits" },
        { type: 'p', text: "Fiberglass panels can be molded into almost any shape, texture or finish. Terracotta, limestone, sandstone, or something entirely your own." },
        { type: 'p', text: "The material adapts to the idea, not the other way around. That works as well for an office building in IT Park as it does for a resort on Mactan." },
        {
          type: 'gallery',
          images: [
            photo('about-wwd-facade-001', "Smooth terracotta-colored fiberglass facade panels"),
            photo('about-wwd-interior-001', "A long interior wall clad in sculpted fiberglass panels"),
          ],
          caption: "One material, two very different looks: a clean facade and a sculpted feature wall.",
        },

        { type: 'h2', text: "Light Enough to Change the Structure" },
        { type: 'p', text: "Fiberglass can look as solid as stone at a fraction of the weight. That has a ripple effect:" },
        {
          type: 'list',
          items: [
            "Dramatic facades without heavy reinforcement",
            "Smaller foundation costs",
            "Faster, simpler installation",
          ],
        },
        { type: 'p', text: "In the Philippines, where moving heavy material adds real cost, that difference shows up in the budget." },

        { type: 'h2', text: "Made for Cebu's Weather" },
        { type: 'p', text: "Our climate is hard on buildings. Fiberglass is built for it." },
        {
          type: 'cards',
          items: [
            { icon: 'sun', title: "Strong sun", text: "Handles intense UV without breaking down." },
            { icon: 'droplets', title: "Rain and humidity", text: "Won't rot the way wood does in tropical moisture." },
            { icon: 'waves', title: "Salt air", text: "Won't corrode the way metal does near the coast." },
            { icon: 'shield-check', title: "Decades of wear", text: "Keeps its strength and looks with minimal care." },
          ],
        },

        { type: 'h2', text: "Lower Costs, Not Just Today" },
        { type: 'p', text: "The savings go beyond the price per panel:" },
        {
          type: 'list',
          items: [
            "Less structure needed behind the facade",
            "Faster installs and shorter timelines",
            "Very little maintenance over the years",
            "Made locally, so no long import delays or heavy shipping costs",
          ],
        },
        { type: 'p', text: "Because it lasts, it gets replaced less often. Because it's light, it takes less fuel to move across the islands. Both are good for the budget and for the environment." },

        { type: 'h2', text: "Where It Works" },
        {
          type: 'cards',
          items: [
            { icon: 'store', title: "Commercial", text: "Custom forms and finishes that give a brand a face people remember." },
            { icon: 'hotel', title: "Hospitality", text: "Memorable guest spaces for resorts across Mactan and Bohol." },
            { icon: 'house', title: "Residential", text: "Durable, low-upkeep homes built for the tropics." },
            { icon: 'landmark', title: "Renovation", text: "Light enough to update an old facade without major structural work." },
          ],
        },
      ],
      conclusionTitle: "The Bottom Line",
      conclusion: "Fiberglass cladding gives architects the freedom to design boldly, and the confidence that the result will hold up in our climate for decades.\n\nPlanning a facade or a feature wall? We'd love to see what you're working on."
    },
    coverImage: "/images/site/blog1cover.webp",
    category: "Design & Ideas",
    tags: ["Fiberglass Cladding Cebu", "Modern Architecture Philippines", "Building Materials Cebu"],
    date: "2026-03-10",
    readTime: "2 min read",
    author: AUTHOR
  },
  {
    id: 2,
    title: "Fiberglass vs Stone, Wood and Metal: How They Compare",
    slug: "fiberglass-panels-vs-traditional-materials",
    excerpt: "Weight, installation, upkeep, design and cost. A side-by-side look at fiberglass panels and traditional cladding for projects in the Philippines.",
    content: {
      intro: "Stone, wood and metal have clad buildings in Cebu for generations. Here's how fiberglass panels compare, point by point.",
      sections: [],
      body: [
        {
          type: 'takeaways',
          items: [
            "Fiberglass panels typically weigh 2 to 4 lb per sq ft. Stone cladding weighs 15 to 25.",
            "Panels go up faster, with standard crews and less heavy equipment.",
            "No rot, rust or repointing, so maintenance stays low.",
            "Custom molds make shapes and textures that traditional materials can't easily match.",
          ],
        },
        { type: 'p', text: "Stone, wood and metal have clad buildings in Cebu for generations. They're familiar, and they work." },
        { type: 'p', text: "But in our climate, and at today's costs, each comes with trade-offs. Here's how fiberglass panels compare, point by point." },

        { type: 'h2', text: "1. Weight" },
        {
          type: 'stats',
          items: [
            { value: "2 to 4", label: "lb per sq ft, typical fiberglass panel" },
            { value: "15 to 25", label: "lb per sq ft, natural stone cladding" },
            { value: "80 to 90%", label: "lighter than stone" },
          ],
        },
        { type: 'p', text: "Less weight means lighter foundations, simpler installs and more freedom for upper floors and cantilevers." },
        { type: 'p', text: "That matters in Cebu, where seismic design and soil conditions already call for careful engineering." },

        { type: 'h2', text: "2. Installation" },
        { type: 'p', text: "Stone needs specialist masons and can take weeks or months on a large facade. **Fiberglass panels can often be installed by standard crews** with basic training." },
        { type: 'p', text: "They're light enough to handle by hand or with simple lifting gear, so there's less scaffolding and heavy equipment on site. That can cut labor costs by 30 to 50% compared with traditional materials." },

        { type: 'h2', text: "3. Maintenance" },
        { type: 'p', text: "In a humid, coastal climate, every material needs something. Here's what each one asks of you:" },
        {
          type: 'cards',
          items: [
            { icon: 'trees', title: "Wood", text: "Regular sealing and painting, plus a constant fight with rot and termites." },
            { icon: 'magnet', title: "Metal", text: "Corrosion protection and refinishing, especially near the sea." },
            { icon: 'mountain', title: "Stone", text: "Repointing and cleaning to keep it looking right." },
            { icon: 'sparkles', title: "Fiberglass", text: "An occasional clean. It won't rot, rust or break down in the sun." },
          ],
        },
        { type: 'p', text: "Over a 30-year lifecycle, maintenance for fiberglass panels can cost **60 to 70% less** than for traditional materials." },

        { type: 'h2', text: "4. Design Freedom" },
        { type: 'p', text: "Every traditional material has limits. Stone comes in set sizes. Wood grain can't be controlled. Metal can only be formed so far." },
        { type: 'p', text: "Fiberglass starts with a custom mold, so **shape, texture, color and finish are up to you.** Complex curves and fine details that would cost a fortune in stone become practical." },

        { type: 'h2', text: "5. Cost" },
        {
          type: 'stats',
          items: [
            { value: "20 to 40%", label: "lower installed cost than comparable traditional options" },
            { value: "40 to 60%", label: "lower total cost of ownership over 30 years" },
          ],
          note: "Typical ranges. Actual savings depend on the project.",
        },
        { type: 'p', text: "Material prices are competitive with mid-range traditional options, and well below premium stone or specialty metals." },
        { type: 'p', text: "The bigger savings come later: less maintenance, fewer replacements and less structure to pay for." },
      ],
      conclusionTitle: "So, Which Should You Choose?",
      conclusion: "Traditional materials still have their place. But for most modern projects in the Philippines, fiberglass panels come out ahead on weight, cost, upkeep and design freedom.\n\nWeighing up options for a project? Send us your plans and we'll help you compare."
    },
    coverImage: "/images/site/blog2cover.webp",
    category: "Materials",
    tags: ["Fiberglass Panels Philippines", "Material Comparison Cebu", "Construction Materials"],
    date: "2026-02-24",
    readTime: "2 min read",
    author: AUTHOR
  },
  {
    id: 3,
    title: "Architectural Fiberglass: What You Can Build With It",
    slug: "architectural-fiberglass-design-possibilities",
    excerpt: "Storefronts, resorts, homes and heritage restorations. A look at what architectural fiberglass makes possible across Cebu.",
    content: {
      intro: "Fiberglass started as an industrial material. Today it's one of the most flexible tools an architect has.",
      sections: [],
      body: [
        {
          type: 'takeaways',
          items: [
            "Shops and offices use it to build a facade people recognize.",
            "Resorts get the look of stone and wood without the weight or upkeep.",
            "Homes and developments get an upscale finish at a moderate cost.",
            "Its light weight makes it ideal for renovations and heritage details.",
          ],
        },
        { type: 'p', text: "Fiberglass started as an industrial material. Today it's one of the most flexible tools an architect has." },
        { type: 'p', text: "Because it's molded rather than cut, it can take on shapes, textures and details that would be impractical in anything else. Here's how that plays out, project by project." },

        { type: 'h2', text: "Commercial: A Facade That Says Who You Are" },
        { type: 'p', text: "In Cebu City, IT Park and Cebu Business Park, a building's face is part of its brand." },
        { type: 'p', text: "Fiberglass gives storefronts and offices **distinctive forms and finishes** that still stand up to the tropical climate. Each project gets its own character, without giving up performance." },

        { type: 'h2', text: "Hospitality: Spaces Guests Remember" },
        { type: 'p', text: "Hotels and resorts across Mactan, Bohol and the Visayas use fiberglass for textured feature walls, lobby details and facades inspired by local architecture." },
        { type: 'p', text: "It can take on the look of stone or wood **without the weight, cost or upkeep.** By the sea, that makes a big difference." },
        {
          type: 'gallery',
          images: [
            photo('about-wwd-furniture-001', "Resort poolside furniture in fiberglass"),
            photo('about-wwd-garden-001', "Faceted fiberglass planters in a garden"),
            photo('about-wwd-domes-001', "A lit geodesic dome at dusk"),
          ],
          caption: "Poolside furniture, garden planters and a dome. Same material, very different jobs.",
        },

        { type: 'h2', text: "Residential: Custom Homes, Sensible Budgets" },
        { type: 'p', text: "Custom homes use fiberglass to give a facade personality while still fitting the neighborhood." },
        { type: 'p', text: "For multi-family developments, it delivers an upscale look that commands better prices without stretching the construction budget. And low upkeep in our climate is something every homeowners association appreciates." },

        { type: 'h2', text: "Renovation and Restoration" },
        {
          type: 'cards',
          items: [
            { icon: 'layers', title: "New face, same walls", text: "Light enough to install over existing walls, often without extra reinforcement." },
            { icon: 'landmark', title: "Heritage details", text: "Damaged or missing ornaments can be molded and reproduced for far less than traditional restoration." },
          ],
        },

        { type: 'h2', text: "Beyond Cladding" },
        {
          type: 'list',
          intro: "Fiberglass also makes the unusual practical:",
          items: ["Curved facades", "Complex geometric patterns", "Integrated lighting", "Sculptural forms"],
        },
        { type: 'p', text: "Architects work directly with our fabricators to develop a solution for each project. **It's a collaboration, not an order form.**" },
        {
          type: 'gallery',
          images: [
            photo('about-wwd-sculpture-001', "A flowing white fiberglass sculpture"),
            photo('about-wwd-safari-001', "Life-size fiberglass elephant and giraffe figures"),
          ],
          caption: "Sculptural and large-scale custom pieces.",
        },
      ],
      conclusionTitle: "The Takeaway",
      conclusion: "Fiberglass removes the usual limits of weight, cost and fabrication. That leaves more room for the idea itself.\n\nGot a design that would be hard to build in anything else? That's exactly the kind of project we like."
    },
    coverImage: "/images/site/blog3cover.webp",
    category: "Design & Ideas",
    tags: ["Architectural Fiberglass Cebu", "Design Innovation Philippines", "Project Applications"],
    date: "2026-02-07",
    readTime: "2 min read",
    author: AUTHOR
  },
  {
    id: 4,
    title: "Is Fiberglass Sustainable? A Guide for Philippine Builders",
    slug: "sustainable-building-fiberglass-environmental-benefits",
    excerpt: "Lighter shipping, a long service life and support for LEED and BERDE. How fiberglass fits into greener construction in the Philippines.",
    content: {
      intro: "Every building material leaves a footprint. Here's how fiberglass measures up, from the factory to the end of a building's life.",
      sections: [],
      body: [
        {
          type: 'takeaways',
          items: [
            "Takes less energy to make than steel or aluminum, and is light to ship.",
            "Lasts 30 to 50 years or more, so it's replaced less often.",
            "Lighter facades mean less concrete and steel in the frame.",
            "Can count toward LEED and BERDE green building certification.",
          ],
        },
        { type: 'p', text: "Every building material leaves a footprint. The real question is how big, and over how long." },
        { type: 'p', text: "Here's how fiberglass measures up across its whole life, from the factory to the end of a building's life." },

        { type: 'h2', text: "From Factory to Facade" },
        {
          type: 'cards',
          items: [
            { icon: 'zap', title: "Making it", text: "Takes less energy than steel or aluminum, with fewer emissions than cement." },
            { icon: 'truck', title: "Moving it", text: "Light weight means less fuel, which adds up when shipping across the islands." },
            { icon: 'shield-check', title: "Using it", text: "Durable and low-maintenance, so fewer repairs and replacements." },
            { icon: 'recycle', title: "End of life", text: "Newer recycling processes can reclaim it for new products." },
          ],
        },

        { type: 'h2', text: "A Lighter Building Uses Less" },
        { type: 'p', text: "Light cladding needs less structure behind it. That means **less concrete and steel in the frame**, and less embodied energy in the whole building." },
        { type: 'p', text: "Some panel designs can also include insulation layers, which helps cut cooling loads in our hot climate." },

        { type: 'h2', text: "Built to Last" },
        {
          type: 'stats',
          items: [
            { value: "30 to 50+", label: "years of service, even in tropical conditions" },
            { value: "10 to 15", label: "years before some materials need replacing here" },
          ],
        },
        { type: 'p', text: "Intense UV, high humidity and heavy rain wear most materials down. Fiberglass keeps its performance and looks for decades." },
        { type: 'p', text: "Every replacement you avoid is material that doesn't need to be made, shipped and installed again." },
        {
          type: 'gallery',
          images: [
            photo('cat-hybrid-lifestyle-001', "A modern home with dark cladding, timber details and a lit garden", 1400, 600),
          ],
          caption: "Finishes that hold up to sun, rain and humidity for decades.",
        },

        { type: 'h2', text: "What Happens at the End" },
        { type: 'p', text: "Recycling fiberglass used to be hard. Newer processes can now reclaim it and turn it into new products or other uses, and recycling options in the Philippines keep growing." },
        { type: 'p', text: "We use recycled content in many of our products, which reduces the need for new raw material." },

        { type: 'h2', text: "Help With Green Certification" },
        {
          type: 'list',
          intro: "Fiberglass can contribute to LEED, BERDE (from the Philippine Green Building Council) and other rating systems through credits like:",
          items: [
            "Recycled content",
            "Regional materials, made locally in Cebu",
            "Construction waste management",
            "Innovation in design",
          ],
        },
        { type: 'p', text: "We can provide sustainability documentation, including Environmental Product Declarations (EPDs) and Health Product Declarations (HPDs), to support your project's submission." },
      ],
      conclusionTitle: "The Bottom Line",
      conclusion: "Light weight, a long life and improving recyclability make fiberglass a responsible choice for greener projects in the Philippines.\n\nWorking toward a green building certification? Ask us for the documents your team needs."
    },
    coverImage: "/images/site/blog4cover.webp",
    category: "Materials",
    tags: ["Sustainable Building Cebu", "Green Construction Philippines", "Environmental Benefits"],
    date: "2026-01-19",
    readTime: "2 min read",
    author: AUTHOR
  }
];

/** Drafts show up while running locally so they can be reviewed, and stay off the live site. */
export const blogs: Blog[] = allBlogs.filter((b) => !b.draft || import.meta.env.DEV);
