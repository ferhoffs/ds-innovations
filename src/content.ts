/**
 * All site copy and business data lives here.
 *
 * Confirmed: the business name, the street address, the tagline and the
 * Facebook page. Still placeholder, with nothing on the site saying so: phone,
 * hours, reviews and the brand list. Replace them before going live.
 */
export const site = {
  name: "Dark Side Innovations",
  url: "https://www.darksideinnovationstx.com",
  tagline: "The place for high end audio, custom interiors, custom wheels and more.",
  city: "Dallas, TX",
  zip: "75226",
  facebook: "https://www.facebook.com/p/Dark-Side-Innovations-61597607093017/",
  /** Full profile address. While empty, the footer icon has no link. */
  instagram: "",
  directions: "https://www.google.com/maps/search/?api=1&query=4418+E+Side+Ave%2C+Dallas%2C+TX+75226",
  contact: {
    phone: "(214) 555-0100",
    phoneHref: "tel:+12145550100",
    email: "service@darksideinnovationstx.com",
    street: "4418 E Side Ave",
  },
};

/** 24h, America/Chicago. Index 0 is Sunday. null means closed. */
export const hours: { day: string; open: number | null; close: number | null }[] = [
  { day: "Sunday", open: null, close: null },
  { day: "Monday", open: 9, close: 18 },
  { day: "Tuesday", open: 9, close: 18 },
  { day: "Wednesday", open: 9, close: 18 },
  { day: "Thursday", open: 9, close: 18 },
  { day: "Friday", open: 9, close: 18 },
  { day: "Saturday", open: 10, close: 16 },
];

export const nav = [
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export type Service = {
  id: "audio" | "interiors" | "wheels";
  name: string;
  line: string;
  body: string;
  items: string[];
  image: { src: string; alt: string };
};

export const services: Service[] = [
  {
    id: "audio",
    name: "Audio",
    line: "Bass you feel in the seat, vocals that sit on the dash.",
    body: "We plan the whole signal path before a single panel comes off: source, processing, amplification, speakers and the enclosure that holds it together. Then we tune it from the driver's seat.",
    items: ["Subwoofers and custom enclosures", "Amplifiers and signal processing", "Component speakers and door builds", "Head units and factory integration", "Sound deadening", "System tuning"],
    image: { src: "/images/sub-macro.webp", alt: "Carbon cone subwoofer with a molten orange light ring" },
  },
  {
    id: "interiors",
    name: "Interiors",
    line: "Leather, stitching and light, fitted to the way you drive.",
    body: "Pick the hide, the thread and the trim. We wrap the surfaces you touch every day and light the ones you only notice at night.",
    items: ["Leather and suede upholstery", "Steering wheels and shifters", "Headliners and door panels", "Ambient lighting", "Carbon and painted trim", "Custom consoles"],
    image: { src: "/images/steering-macro.webp", alt: "Leather steering wheel with orange contrast stitching" },
  },
  {
    id: "wheels",
    name: "Wheels",
    line: "The right width, offset and finish. No rubbing, no guessing.",
    body: "Wheels change a car more than anything else you can bolt to it. We measure first, mock up the fitment and finish them in a color you will not see at the next light.",
    items: ["Forged and cast wheels", "Fitment and offset planning", "Tires, mounting and balancing", "Custom finishes", "Caliper color", "Lowering and leveling"],
    image: { src: "/images/wheel-blade.webp", alt: "Close view of a dark bladed wheel over a red brake caliper" },
  },
];

/** `pos` is the horizontal focal point, for when the frame is narrower than the photo */
type Pic = { src: string; alt: string; pos?: string };

/** The rest of the list. Shown as cards on the services page, in the menu and in the quote form. */
export const moreServices: { id: string; name: string; line: string; image: Pic }[] = [
  { id: "video", name: "Video & Display", line: "Screens for the dash, the headrests and the back row.", image: { src: "/photos/services/video.webp", alt: "Dark cabin with a screen behind each front seat", pos: "100%" } },
  { id: "dash-camera", name: "Dash Camera", line: "Front and rear recording, wired in and out of sight.", image: { src: "/photos/services/dashcam.webp", alt: "Dash camera mounted below the rear-view mirror", pos: "88%" } },
  { id: "carplay", name: "Apple CarPlay & Android Auto", line: "Your maps, calls and music on the screen in the dash.", image: { src: "/photos/services/carplay.webp", alt: "Dash screen showing Apple CarPlay apps", pos: "60%" } },
  { id: "security", name: "Security & Remote Start", line: "Lock it, watch it and start it from where you are.", image: { src: "/photos/services/security.webp", alt: "Engine start button glowing red in the dark", pos: "50%" } },
  { id: "off-road", name: "Off-Road, Marine & Motorcycle", line: "Sound and light built for mud, salt and wind.", image: { src: "/photos/services/offroad.webp", alt: "Black off-road truck with LED headlights in an autumn forest", pos: "50%" } },
  { id: "led-lighting", name: "LED Lighting", line: "Headlights, underglow and accents in the color you pick.", image: { src: "/photos/services/led.webp", alt: "LED headlight lit on a bronze car against black", pos: "26%" } },
  { id: "window-tint", name: "Window Tint", line: "Less heat and glare, in the shade you choose.", image: { src: "/photos/services/tint.webp", alt: "Tinted side window reflecting the evening sky", pos: "40%" } },
  { id: "wrap", name: "Vinyl Wrap & PPF", line: "A new color, or a clear film that protects the one you have.", image: { src: "/photos/services/wrap.webp", alt: "Gloved hand peeling blue film over a car panel", pos: "40%" } },
  { id: "fleet", name: "Commercial & Fleet Services", line: "One van or the whole yard, fitted out the same way.", image: { src: "/photos/services/fleet.webp", alt: "Three white work trucks parked in a row", pos: "50%" } },
  { id: "interlock", name: "Ignition Interlock Devices", line: "Installed discreetly and explained step by step.", image: { src: "/photos/services/interlock.webp", alt: "Engine start button on a dark center console", pos: "46%" } },
];

/** The three main services get a longer name and a photo in the menu */
const menuExtras: Record<Service["id"], { name: string; image: Pic }> = {
  audio: { name: "Car Audio", image: { src: "/photos/speaker-row.webp", alt: "Row of speakers under red and blue light" } },
  interiors: { name: "Custom Interiors", image: { src: "/photos/seat-tan.webp", alt: "Tan leather seat in low light" } },
  wheels: { name: "Custom Wheels", image: { src: "/photos/wheel-red-caliper.webp", alt: "Black wheel over a red brake caliper" } },
};

/** Every service, in menu order. */
export const allServices = [
  ...services.map((s) => ({ id: s.id as string, line: s.line, ...menuExtras[s.id] })),
  ...moreServices,
];

export const process = [
  { title: "Talk", text: "Tell us about the car, how you use it and what you want to hear, touch or see." },
  { title: "Plan", text: "We inspect the vehicle and write up parts, labor and timing before you commit." },
  { title: "Build", text: "Panels off, wiring in, surfaces wrapped. You get photos while the car is with us." },
  { title: "Tune", text: "We set it up with you in the driver's seat and hand it back clean." },
];

/** Put logo files (SVG, or PNG with a transparent background) in public/brands and add e.g. logo: "/brands/focal.svg", ratio: 4.2 (width / height). */
export type Brand = { name: string; logo?: string; ratio?: number };
export const brands: { group: string; items: Brand[] }[] = [
  { group: "Audio", items: [{ name: "Focal" }, { name: "JL Audio" }, { name: "Rockford Fosgate", logo: "/brands/rockford-fosgate.webp", ratio: 6.35 }, { name: "Alpine", logo: "/brands/alpine.webp", ratio: 8.08 }, { name: "Audison", logo: "/brands/audison.svg", ratio: 4.55 }, { name: "Kicker", logo: "/brands/kicker.webp", ratio: 3.86 }] },
  { group: "Interiors", items: [{ name: "Katzkin", logo: "/brands/katzkin.webp", ratio: 3.35 }, { name: "Alcantara", logo: "/brands/alcantara.svg", ratio: 7.54 }, { name: "Dynamat", logo: "/brands/dynamat.svg", ratio: 3.4 }, { name: "Sparco", logo: "/brands/sparco.svg", ratio: 3.08 }, { name: "Momo", logo: "/brands/momo.svg", ratio: 3.48 }, { name: "Recaro", logo: "/brands/recaro.svg", ratio: 4.55 }] },
  { group: "Wheels", items: [{ name: "Vossen" }, { name: "Forgiato" }, { name: "Rotiform", logo: "/brands/rotiform.svg", ratio: 3.28 }, { name: "Fuel Off-Road", logo: "/brands/fuel.webp", ratio: 5.87 }, { name: "HRE", logo: "/brands/hre.webp", ratio: 1 }, { name: "BBS", logo: "/brands/bbs.svg", ratio: 2.56 }] },
];

/** Silent video beside the reviews. Swap these files for the final clip. */
export const reviewClip = { src: "/video/console.mp4", poster: "/video/console.webp", label: "Slow view of a dark car console with amber lights and dark leather" };

export const reviews: { quote: string; name: string; car: string }[] = [
  { quote: "I heard things in songs I have played for fifteen years. I sat in the driveway for an hour.", name: "Customer name", car: "Full audio system" },
  { quote: "The stitching looks like it came from the factory, if the factory had better taste.", name: "Customer name", car: "Custom interior" },
  { quote: "They mocked up three offsets before I bought anything. The truck sits exactly right.", name: "Customer name", car: "Wheels and tires" },
  { quote: "Two twelves in the back and nothing rattles. Not one panel.", name: "Customer name", car: "Subwoofer build" },
  { quote: "I asked for ambient light that did not look like a nightclub. They got it on the first try.", name: "Customer name", car: "Ambient lighting" },
  { quote: "Bronze was their idea. Now strangers ask me about it at every gas station.", name: "Customer name", car: "Custom finish" },
];

export type Shot = { id: string; src: string; w: number; h: number; title: string; cat: Service["id"] };
export const gallery: Shot[] = [
  { id: "speaker-row", src: "/photos/speaker-row.webp", w: 1024, h: 1024, title: "Speakers under red light", cat: "audio" },
  { id: "console-carbon", src: "/photos/console-carbon.webp", w: 1193, h: 1793, title: "Carbon console, orange leather", cat: "interiors" },
  { id: "wheel-red-caliper", src: "/photos/wheel-red-caliper.webp", w: 736, h: 981, title: "Gloss black over a red caliper", cat: "wheels" },
  { id: "trunk-subs", src: "/photos/trunk-subs.webp", w: 736, h: 1104, title: "Twin subwoofers", cat: "audio" },
  { id: "seat-tan", src: "/photos/seat-tan.webp", w: 720, h: 900, title: "Tan leather, heavy stitching", cat: "interiors" },
  { id: "wheel-diamond-cut", src: "/photos/wheel-diamond-cut.webp", w: 1192, h: 2000, title: "Diamond-cut spokes", cat: "wheels" },
  { id: "dash-carbon", src: "/photos/dash-carbon.webp", w: 736, h: 1103, title: "Carbon dash, orange trim", cat: "interiors" },
  { id: "interior-cream", src: "/photos/interior-cream.webp", w: 736, h: 1104, title: "Cream leather cabin", cat: "interiors" },
];
