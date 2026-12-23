import type { IconName } from '../components/Icon';

/** One "Material Highlights" item on a project page. */
export interface ProjectHighlight {
  icon: string;
  title: string;
  text: string;
}

/** Icons the team can pick from in the admin, with a plain label for each. */
export const HIGHLIGHT_ICONS: { icon: IconName; label: string }[] = [
  { icon: 'feather', label: 'Lightweight' },
  { icon: 'mountain', label: 'Stone / rock look' },
  { icon: 'layers', label: 'Texture' },
  { icon: 'shapes', label: 'Custom shape' },
  { icon: 'spline', label: 'Curves' },
  { icon: 'ruler', label: 'Made to fit' },
  { icon: 'palette', label: 'Colour / design' },
  { icon: 'lightbulb', label: 'Lighting' },
  { icon: 'sparkles', label: 'Glow / shine' },
  { icon: 'spray-can', label: 'Easy to clean' },
  { icon: 'brick-wall', label: 'Masonry / tile look' },
  { icon: 'paint-bucket', label: 'Colour finish' },
  { icon: 'droplets', label: 'Water' },
  { icon: 'droplet', label: 'Spills' },
  { icon: 'waves', label: 'Pool / sea' },
  { icon: 'sun', label: 'Sun' },
  { icon: 'weather', label: 'Weather' },
  { icon: 'shield-check', label: 'Durable / safe' },
  { icon: 'users', label: 'Busy spaces' },
  { icon: 'hammer', label: 'Installation' },
  { icon: 'landmark', label: 'Classic detail' },
  { icon: 'building', label: 'Building / facade' },
  { icon: 'store', label: 'Display' },
];


/**
 * What the fiberglass does in each project, keyed by the project's web address.
 * Only qualities of the material itself (weight, texture, shape, finish, how it
 * handles water, sun and use), not the items that were made.
 * Used until the team edits a project's highlights in the admin.
 */
export const PROJECT_HIGHLIGHTS: Record<string, ProjectHighlight[]> = {
  'jpark-island-resort-waterpark-casino': [
    { icon: 'mountain', title: 'Stone Texture', text: 'Molded with a stone texture for a classic facade' },
    { icon: 'feather', title: 'Lighter Than Stone', text: 'The look of masonry without the weight on the structure' },
    { icon: 'weather', title: 'Weather Resistant', text: 'Made for an exterior entrance in sun and rain' },
    { icon: 'ruler', title: 'Molded to Fit', text: 'Columns and mouldings shaped to the entrance' },
  ],
  'wang-shan-lo-restaurant': [
    { icon: 'feather', title: 'Lightweight', text: 'Large chandeliers without heavy loads on the ceiling' },
    { icon: 'shapes', title: 'Molded to Any Shape', text: 'Formed into traditional lantern shapes' },
    { icon: 'layers', title: 'Molded Texture', text: 'Texture formed right into the wall partitions' },
    { icon: 'spray-can', title: 'Easy to Clean', text: 'Smooth surfaces that wipe down quickly' },
  ],
  'crown-regency-edge-coaster-seat': [
    { icon: 'ruler', title: 'Molded to Fit', text: "Each seat shell shaped to the ride's frame" },
    { icon: 'shield-check', title: 'Built for Daily Use', text: 'Holds up to rides every day' },
    { icon: 'weather', title: 'Weather Resistant', text: 'Made to stay outdoors in sun and rain' },
    { icon: 'paint-bucket', title: 'Color in the Finish', text: 'A bright yellow finish that stays bold' },
  ],
  'happy-play-cafe-sm-jmall': [
    { icon: 'spline', title: 'Smooth Curves', text: 'Molded curves with no sharp edges for kids' },
    { icon: 'shapes', title: 'Custom Wave Shape', text: 'Molded into a wave that winds down from the deck' },
    { icon: 'shield-check', title: 'Built Tough', text: 'Strong enough for a busy play cafe' },
    { icon: 'spray-can', title: 'Easy to Clean', text: 'A smooth surface that wipes down quickly' },
  ],
  'city-hall-of-justice': [
    { icon: 'brick-wall', title: 'Masonry Look', text: 'The look of classic carved stone' },
    { icon: 'landmark', title: 'Fine Molded Detail', text: 'Corinthian detail captured in the mold' },
    { icon: 'feather', title: 'Lighter Than Stone', text: "Less weight on the building's structure" },
    { icon: 'hammer', title: 'Easier to Install', text: 'Goes up faster than carved stone pieces' },
  ],
  'jsu-psu-mariners-court': [
    { icon: 'waves', title: 'Salt Air Resistant', text: "Won't rust or rot in the sea air by the pier" },
    { icon: 'feather', title: 'Lightweight', text: 'Large pieces light enough to mount on a wall' },
    { icon: 'shapes', title: 'Molded to Shape', text: 'Anchors and 3D letters formed in molds' },
  ],
  dosage: [
    { icon: 'mountain', title: 'Natural Rock Look', text: 'Looks and feels like natural stone' },
    { icon: 'feather', title: 'Much Lighter', text: 'Weighs far less than real rock' },
    { icon: 'ruler', title: 'Made to Fit', text: 'Shaped around the base of the kiosk counter' },
  ],
  'kenjelo-farm-recreations-resorts': [
    { icon: 'layers', title: 'Molded Texture', text: 'A woven pattern formed into the surface' },
    { icon: 'weather', title: 'Outdoor Grade', text: 'Made with outdoor-grade fiberglass for the weather' },
    { icon: 'droplets', title: 'Water Resistant', text: "Holds running water without soaking it up" },
    { icon: 'shapes', title: 'Molded to Shape', text: 'Body and base sculpted to the design' },
  ],
  'crown-regency-melvins-reef-mini-golf': [
    { icon: 'sparkles', title: 'Glow Finish', text: 'Finished to glow under black light' },
    { icon: 'shapes', title: 'Molded to Any Shape', text: 'Sea creatures and decor formed in fiberglass' },
    { icon: 'shield-check', title: 'Durable', text: 'Tough enough for players every day' },
  ],
  'solea-mactan-resort': [
    { icon: 'sun', title: 'Sun and Sea Air', text: 'Made to hold up to the sun and salty air' },
    { icon: 'droplets', title: 'Water Resistant', text: 'Made for constant contact with pool water' },
    { icon: 'paint-bucket', title: 'Color in the Finish', text: 'Bright colors that suit a resort pool' },
    { icon: 'shapes', title: 'Molded to Shape', text: 'Slide, game pieces and rocks formed in molds' },
  ],
  'jpark-island-resort-waterpark': [
    { icon: 'droplets', title: 'Water Resistant', text: 'Made for pools and running waterfalls' },
    { icon: 'mountain', title: 'Natural Rock Look', text: 'Rock formations that look like the real thing' },
    { icon: 'shapes', title: 'Molded to Any Shape', text: 'Characters, game pieces and mouldings from one material' },
    { icon: 'shield-check', title: 'Waterpark Tough', text: 'Made to stand up to water, sun and crowds' },
  ],
  'beast-crew': [
    { icon: 'brick-wall', title: 'Travertine Look', text: 'The look of travertine stone' },
    { icon: 'feather', title: 'Lightweight', text: 'Light enough to move when the layout changes' },
    { icon: 'ruler', title: 'Made to Order', text: "Sized for the store's displays" },
    { icon: 'shield-check', title: 'Sturdy Display Base', text: 'Strong enough to hold products steady' },
  ],
  'lk-bakery': [
    { icon: 'sparkles', title: 'Seamless Finish', text: 'One smooth surface with no joints' },
    { icon: 'droplet', title: 'Spill Resistant', text: "The surface doesn't soak up spills" },
    { icon: 'spray-can', title: 'Easy to Clean', text: 'Quick to wipe down in a busy bakery' },
    { icon: 'ruler', title: 'Made to Fit', text: 'Built to the size of the counter' },
  ],
  'happy-play-cafe-robinsons-galleria': [
    { icon: 'spline', title: 'Rounded Edges', text: 'Molded smooth, with no sharp corners' },
    { icon: 'shapes', title: 'Custom Spiral Shape', text: 'Molded into a tight spiral that saves floor space' },
    { icon: 'shield-check', title: 'Built Tough', text: 'Holds up to a busy mall play space' },
    { icon: 'spray-can', title: 'Easy to Clean', text: 'A smooth surface that wipes down quickly' },
  ],
  'private-residence-rock-table-stand': [
    { icon: 'mountain', title: 'Natural Rock Look', text: 'Sculpted to look like a rough natural boulder' },
    { icon: 'layers', title: 'Stone Texture', text: 'A coarse, layered surface in warm stone tones' },
    { icon: 'feather', title: 'Lighter Than Stone', text: 'Far easier to bring in and place than real rock' },
    { icon: 'ruler', title: 'Made to Fit', text: 'Sized to the table and the step it sits on' },
  ],
  'cloud-nine-creamery': [
    { icon: 'layers', title: 'Marble-Look Surface', text: 'Soft pink veining with the look of natural stone' },
    { icon: 'spline', title: 'Curved Counter', text: 'Molded to wrap around the display in one smooth curve' },
    { icon: 'spray-can', title: 'Easy to Clean', text: 'A laminated top that wipes clean after spills' },
    { icon: 'feather', title: 'Lighter Than Stone', text: 'No heavy stone slabs to bring into the mall' },
  ],
};
