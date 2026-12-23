# Hulma Cebu Blog: Content Calendar

One new fiberglass article every two weeks. Read this file and the published posts before starting a new article, so topics don't repeat.

Posts live in `src/mocks/blogs.ts`.

## How each article gets made

1. **Pick the next topic** in the calendar below. Check that it doesn't overlap any published post, and set its status to *Researching*.
2. **Research it** from credible sources: government agencies, standards bodies, manufacturers' technical sheets, universities and trade publications. Other companies' blogs are for ideas only. Never copy their wording.
3. **Write it in Hulma's voice.** Follow these rules:
   - Use plain language, short paragraphs and clear headings.
   - Explain technical terms the first time they appear.
   - Use no em dashes and no filler phrases.
   - Every factual claim must trace back to a source in the list.
   - Link back to Hulma gently, usually in the closing box. Never write a sales pitch.
4. **Add it to `blogs.ts` with `draft: true`.** Drafts show on localhost only, so the post can be reviewed in place. Set the status to *Ready for review*.
5. **Publish once approved:**
   - Remove `draft: true` and set `date` to the publish date.
   - Add the post's URL to `public/sitemap.xml`.
   - Set the status to *Published* and fill in the link.

Status values: Planned · Researching · Drafting · Ready for review · Published

## Calendar

| # | Proposed date | Title / topic | Category | Main keyword | Related keywords | Status | Link |
|---|---|---|---|---|---|---|---|
| 1 | 2026-01-19 | Sustainable Building with Fiberglass | Materials | sustainable building materials Philippines | green construction, recycled content, BERDE | Published | /blog/sustainable-building-fiberglass-environmental-benefits |
| 2 | 2026-02-07 | Architectural Fiberglass: Design Possibilities | Design & Ideas | architectural fiberglass | custom facades, curved forms | Published | /blog/architectural-fiberglass-design-possibilities |
| 3 | 2026-02-08 | What Is Fiberglass? A Simple Guide | Guides | what is fiberglass | glass fiber, resin, composite | Published | /blog/what-is-fiberglass-a-simple-guide |
| 4 | 2026-02-24 | Fiberglass Panels vs Stone, Wood and Metal | Materials | fiberglass vs traditional materials | cladding comparison, weight, cost | Published | /blog/fiberglass-panels-vs-traditional-materials |
| 5 | 2026-03-10 | Fiberglass Cladding in Modern Architecture | Design & Ideas | fiberglass cladding Cebu | facade panels, building design | Published | /blog/fiberglass-cladding-modern-architecture |
| 6 | 2026-12-22 | How to Care for Fiberglass in the Philippine Climate | Guides | fiberglass care | fiberglass maintenance Philippines, gelcoat cleaning, outdoor fiberglass | **Ready for review** | /blog/fiberglass-care-maintenance-philippines (localhost only) |
| 7 | 2027-01-05 | Gelcoat Explained: The Finish on Your Fiberglass | Materials | what is gelcoat | gelcoat vs paint, fiberglass finishes, colour matching | Planned | |
| 8 | 2027-01-19 | Hand Lay-Up, Spray-Up and Molding: How Fiberglass Pieces Are Made | Process | fiberglass manufacturing process | hand lay-up, spray-up, resin transfer molding, mold making | Planned | |
| 9 | 2027-02-02 | Fiberglass for Hotels and Resorts | Design & Ideas | fiberglass for resorts Philippines | hospitality design, planters, poolside features | Planned | |
| 10 | 2027-02-16 | Fiberglass vs Concrete Planters | Materials | fiberglass vs concrete planters | lightweight planters, outdoor planters Philippines | Planned | |
| 11 | 2027-03-02 | What to Check Before You Buy a Fiberglass Piece | Guides | fiberglass quality | laminate thickness, finish defects, warranty questions | Planned | |
| 12 | 2027-03-16 | Fiberglass and Fire Safety: What Designers Should Know | Materials | fire retardant fiberglass | FRP fire rating, Fire Code of the Philippines | Planned | |
| 13 | 2027-03-30 | FRP Beyond Design: Rebar, Tanks and Gratings | Materials | FRP uses in construction | GFRP rebar, fiberglass reinforced plastic, corrosion | Planned | |
| 14 | 2027-04-13 | From Sketch to Install: How a Custom Fiberglass Project Works | Process | custom fiberglass fabrication | project timeline, prototypes, molds | Planned | |

### Notes on planned topics

- **#8 Manufacturing:** "What Is Fiberglass?" already explains the basics in one section. Go deeper on the methods and when each one is used, and don't repeat the intro.
- **#10 Planters:** keep this to planters only. Cladding comparisons are already covered in #4.
- **#12 Fire safety:** cite the Fire Code of the Philippines (RA 9514) and manufacturers' resin data sheets directly, and don't give compliance advice. Have Hulma check any claims about its own products.
- **#14 Custom projects:** describe Hulma's real process. Check the steps with the team before writing.
- **Backlog ideas** (check for overlap first): fiberglass furniture for outdoor spaces; signage and wayfinding; fiberglass in film and event sets; newer resins and recycling, which partly overlaps #1.

## Article briefs

### #6 How to Care for Fiberglass in the Philippine Climate

- **Status:** Ready for review (added as `draft: true`)
- **Meta description:** How to clean and protect fiberglass in strong sun, salt air, heavy rain and typhoon season. A simple routine for planters, panels and furniture.
- **URL slug:** `fiberglass-care-maintenance-philippines`
- **Main keyword:** fiberglass care
- **Secondary keywords:** fiberglass maintenance Philippines, how to clean fiberglass, gelcoat cleaning, outdoor fiberglass, fiberglass planter care
- **Suggested images:**
  - Cover: the About page garden planter photo is used for now. A real Hulma planter or panel outdoors would be better.
  - Someone wiping a Hulma piece with a soft cloth and a bucket of soapy water.
  - Smooth gelcoat and textured stone-look finishes side by side, to show the "don't wax textured finishes" point.
  - A Hulma piece in a coastal or resort setting.
- **Sources** (each one checked against the claim it supports):
  - PAGASA, Tropical Cyclone Information: an average of 20 cyclones a year in the region, about 8 or 9 crossing the Philippines, and more entering PAR than anywhere else. https://www.pagasa.dost.gov.ph/climate/tropical-cyclone-information
  - US EPA, *The Sun, UV, and You* (EPA 430-K-06-002): UV is strongest at the equator, ozone is naturally thinner in the tropics, and clouds reduce UV but not completely. https://www.epa.gov/sites/default/files/documents/sunuvu.pdf
  - US EPA, Learn About the UV Index: how much UV gets through different kinds of cloud cover. https://www.epa.gov/sunsafety/learn-about-uv-index
  - TAP Plastics, Gelcoat Surfaces: Care and Maintenance. It covers rinsing with fresh water (with mild soap after salt water), breathable covers rather than plastic sheet, and mildew under cushions or towels. It also recommends waxing every three months for year-round use and not waxing in direct sun, notes that darker colours fade faster and whites can yellow, says compound removes chalking, and advises starting with the least abrasive option. https://www.tapplastics.com/image/pdf/Gelcoat%20Care.pdf
  - MasterCraft, Cleaning the Boat: no abrasive cleaners, solvents, ammonia or chlorine on gelcoat. https://www.mastercraft.com/knowledge-center/cleaning-the-boat/
  - Power & Motoryacht, How to Repair Spider Cracks: some cracks are cosmetic and stay in the gelcoat, some go deeper, and the first step is finding the cause. https://powerandmotoryacht.com/maintenance/how-repair-spider-cracks-fiberglass/
- **Hulma-side claims to confirm:**
  - Hulma's FAQ says to clean with "mild soap and water" and that "repairs and refinishing are possible". The article follows that.
  - The article tells readers not to wax or polish textured, painted or stone-look finishes. Please confirm this matches how Hulma finishes its pieces.
