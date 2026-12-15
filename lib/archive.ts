/**
 * /archive data: poster and graphic design work, plus films.
 * Images are the small WebP copies made by scripts/optimize-images.mjs
 * (480 px for the home rail, 800 px for the grid, 1400 px for the lightbox).
 * Originals stay in public/.
 */

export interface ArchivePoster {
  slug: string;
  title: string;
  /** Describes what is in the image, for screen readers */
  alt: string;
  width: number;
  height: number;
}

export const posterSrc = (slug: string, size: 480 | 800 | 1400) => `/optimized/archive/${slug}-${size}.webp`;

export const ARCHIVE_POSTERS: ArchivePoster[] = [
  {
    slug: "out-of-sync",
    title: "Out of Sync",
    alt: "Out of Sync poster: a figure split at the waist on a mint background, with the title repeated in outlined type. 1st place of 44,000 in the Adobe ACA US National Championship.",
    width: 700,
    height: 1024,
  },
  {
    slug: "dark-side",
    title: "The Dark Side of the Moon",
    alt: "The Dark Side of the Moon 50th anniversary poster: the title stacked in large serif type over rainbow waves, with the prism icon.",
    width: 800,
    height: 1067,
  },
  {
    slug: "bionic-kid",
    title: "Bionic Kid",
    alt: "Bionic Kid comic-style poster for Limbitless Solutions: a cartoon kid in a superhero suit splashing through water.",
    width: 800,
    height: 1018,
  },
  {
    slug: "lando-norris",
    title: "Lando Norris",
    alt: "Lando Norris F1 poster: the driver in helmet and McLaren race suit above his car, in front of an orange circle with his signature.",
    width: 800,
    height: 1200,
  },
  {
    slug: "crystal-strawberry",
    title: "Crystal Strawberry",
    alt: "Crystal Strawberry poster: close-up strawberries with an icy, glowing treatment and a script title.",
    width: 800,
    height: 1067,
  },
  {
    slug: "senior-exhibition",
    title: "…is THIS it? 2024 Senior Exhibition",
    alt: "Poster for “…is THIS it?”, the 2024 Senior Exhibition at the Roger Glass Center for the Arts, Nov. 14 to Dec. 8, over hand-drawn figures in red, blue and yellow.",
    width: 800,
    height: 914,
  },
  {
    slug: "korean-bbq",
    title: "Decibel Korean Fried Chicken",
    alt: "Decibel Korean Fried Chicken poster: glazed wings on an orange background with a hand-drawn chicken mascot and its Over-the-Rhine and Walnut Hills locations.",
    width: 800,
    height: 1067,
  },
  {
    slug: "social-hour",
    title: "Social Hour, Vol. 1",
    alt: "Social Hour Vol. 1 cover: three friends posed in a white room beside old televisions, under a large outlined title.",
    width: 800,
    height: 1200,
  },
  {
    slug: "playboi-carti",
    title: "Playboi Carti",
    alt: "Red-toned music poster: a jagged blackletter logo over a hooded figure, with film stills and “2024” along the bottom.",
    width: 800,
    height: 1067,
  },
  {
    slug: "design-process",
    title: "Creative process, visualized",
    alt: "Design-process poster styled as a retro computer screen: pop-up windows list six steps, from Feel and Gather to Deliver.",
    width: 800,
    height: 518,
  },
  {
    slug: "ssl-cards",
    title: "Southern Sealing Solutions cards",
    alt: "Business cards for Southern Sealing Solutions, shown as stacks of blue and white cards.",
    width: 800,
    height: 600,
  },
  {
    slug: "beats-studio-buds",
    title: "Beats Studio Buds",
    alt: "Beats Studio Buds banner: red earbuds bursting out of splashing water behind the word STUDIO.",
    width: 800,
    height: 383,
  },
  {
    slug: "whm-dayton",
    title: "Women's History Month 2024",
    alt: "Women's History Month 2024 poster for the University of Dayton Women's Center: “Commitment to the whole person” in mixed serif and script type.",
    width: 800,
    height: 800,
  },
  {
    slug: "women-lead",
    title: "Women Lead. Certification",
    alt: "Women Lead. Certification 2024 poster for the University of Dayton Center for Leadership: two women in blazers on a pink and orange gradient.",
    width: 800,
    height: 1035,
  },
  {
    slug: "professional-development",
    title: "Professional Development 2023–2024",
    alt: "Professional Development 2023–2024 poster for the University of Dayton Center for Leadership: a padlock icon on blue diagonal stripes.",
    width: 800,
    height: 1035,
  },
  {
    slug: "velocity",
    title: "Velocity",
    alt: "Velocity wordmark in white on blue, with an arrow rising out of the y.",
    width: 800,
    height: 400,
  },
];

export interface ArchiveVideo {
  id: string;
  title: string;
  /** Production notes, as they appeared on the old home page */
  notes: string;
  stack: string;
}

export const ARCHIVE_VIDEOS: ArchiveVideo[] = [
  {
    id: "Ag7EAF_djj4",
    title: "Wingman: commercial",
    notes: "AI life coach · iOS app",
    stack: "SwiftUI, OpenRouter, iOS development",
  },
  {
    id: "oGaejTwxYNc",
    title: "Biro Sales Inc.: admin dashboard walkthrough",
    notes: "Full-stack · Supabase · Stripe · QuickBooks",
    stack: "Next.js, Supabase, Stripe, QuickBooks, HubSpot",
  },
  {
    id: "3Uy1mO11f7s",
    title: "Worldwide Technologies commercial",
    notes: "48 hours · Google Vertex AI · CapCut · ElevenLabs · ChatGPT",
    stack: "Google Vertex AI, CapCut, ElevenLabs, ChatGPT",
  },
  {
    id: "OZf9mW6tnT8",
    title: "STARGIRL",
    notes: "7-day production · Runway · After Effects · Photoshop",
    stack: "Runway, After Effects, Photoshop, Canon XF400, DJI Osmo",
  },
  {
    id: "iZUIeVODCgs",
    title: "Midwest",
    notes: "6-month production · Premiere Pro · Photoshop",
    stack: "Premiere Pro, Photoshop, Canon XF400, Canon 5D Mark",
  },
  {
    id: "xSFlMa3p748",
    title: "Magical Meals",
    notes: "2-month production · team of 8 · After Effects · Illustrator",
    stack: "After Effects, Illustrator, brand kit, Canon XF400",
  },
  {
    id: "mvUyHR0VAas",
    title: "Welcome to the Nati",
    notes: "24 hours · After Effects · Canon 5D Mark · GoPro Hero 6",
    stack: "After Effects, Canon 5D Mark, GoPro Hero 6",
  },
  {
    id: "3ZP0ILPIlHM",
    title: "Summer in Colorado",
    notes: "48 hours · Premiere Pro · Canon 5D Mark · GoPro Hero 6",
    stack: "Premiere Pro, Canon 5D Mark, GoPro Hero 6",
  },
];
