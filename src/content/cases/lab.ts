/**
 * How each case appears in the Case Study Lab spiral: its snapshot card and the
 * themed panel that wipes in beside it. Colours and display faces are taken from
 * each case's own skin (src/components/cases/skins), so the panel matches the case.
 */
export type LabFont = "site" | "zara" | "sapphire" | "reliance" | "asian" | "dmart" | "indigo" | "maruti" | "swiggy" | "titan";

export interface LabLook {
  /** Snapshot of the case's cover stage (public/), 1024 x 576. */
  image: string;
  bg: string;
  ink: string;
  soft: string;
  accent: string;
  /** Text on an accent-filled button. */
  onAccent: string;
  line: string;
  font: LabFont;
  weight: number;
  upper?: boolean;
  tracking?: string;
}

const look = (slug: string, l: Omit<LabLook, "image">): LabLook => ({ image: `/cases/${slug}/snapshot.jpg`, ...l });

export const labLooks: Record<string, LabLook> = {
  "01-zomato": look("01-zomato", { bg: "#fbf5f3", ink: "#2e1a1e", soft: "#6b4b50", accent: "#a3182f", onAccent: "#fffdfb", line: "#ecd9d6", font: "site", weight: 700, tracking: "-0.035em" }),
  "02-zara": look("02-zara", { bg: "#f4efe7", ink: "#231e1c", soft: "#5f5650", accent: "#6f1a2a", onAccent: "#fbf8f3", line: "#ddd3c5", font: "zara", weight: 400, tracking: "-0.01em" }),
  "03-sapphire-foods": look("03-sapphire-foods", { bg: "#f6f1e7", ink: "#2a2420", soft: "#5e544b", accent: "#a3262b", onAccent: "#fdfaf3", line: "#e3d9c8", font: "sapphire", weight: 600, upper: true, tracking: "0" }),
  "04-reliance-retail": look("04-reliance-retail", { bg: "#f3f2ec", ink: "#1b2433", soft: "#4f596a", accent: "#1d3c6e", onAccent: "#fbfaf6", line: "#dcdcd2", font: "reliance", weight: 800, tracking: "-0.03em" }),
  "05-asian-paints": look("05-asian-paints", { bg: "#f7f2ee", ink: "#2b2230", soft: "#5f5563", accent: "#a8322b", onAccent: "#fdfaf7", line: "#e6dcd6", font: "asian", weight: 600, tracking: "-0.02em" }),
  "06-dmart": look("06-dmart", { bg: "#f3f5ee", ink: "#1e2a1f", soft: "#4f5d50", accent: "#1f6b37", onAccent: "#fbfcf7", line: "#d9dfd0", font: "dmart", weight: 800, tracking: "-0.04em" }),
  "07-indigo": look("07-indigo", { bg: "#f2f3f8", ink: "#12163a", soft: "#4a4f6e", accent: "#1b2a8c", onAccent: "#fbfbfe", line: "#d9dbe8", font: "indigo", weight: 700, tracking: "0" }),
  "08-maruti-suzuki": look("08-maruti-suzuki", { bg: "#f1f3f6", ink: "#161b33", soft: "#4b5168", accent: "#23358f", onAccent: "#fafbfd", line: "#d8dce6", font: "maruti", weight: 700, tracking: "0" }),
  "09-swiggy": look("09-swiggy", { bg: "#15110e", ink: "#f6ede3", soft: "#cdbcaa", accent: "#ff8a3d", onAccent: "#15110e", line: "#3a2f27", font: "swiggy", weight: 600, tracking: "-0.01em" }),
  "10-titan": look("10-titan", { bg: "#f7f2ea", ink: "#2b1f1a", soft: "#5f5047", accent: "#7a2e3a", onAccent: "#fdfaf4", line: "#e6dccd", font: "titan", weight: 500, upper: true, tracking: "0.06em" }),
};

/** The card at the very top of the spiral, in the site's own palette. */
export const moreLook: LabLook = {
  image: "/cases/lab/more-to-come.jpg",
  bg: "#faf8f3",
  ink: "#29332e",
  soft: "#52615a",
  accent: "#4f7061",
  onAccent: "#faf8f3",
  line: "#d0d8d4",
  font: "site",
  weight: 600,
  tracking: "-0.035em",
};
