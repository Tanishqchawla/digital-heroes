import { Award, Bike, CircleDot, Flag, Layers3, Stamp } from "lucide-react";

export const divisions = [
  { slug: "labels-stickers", name: "Labels & Stickers", description: "Custom shapes, finishes and runs for brands that stand out.", icon: Layers3 },
  { slug: "race-event-numbers", name: "Race & Event Numbers", description: "Clear, durable race numbers made for event day.", icon: Flag },
  { slug: "mtb-boards", name: "MTB Boards", description: "Ride-ready number boards and custom bike graphics.", icon: Bike },
  { slug: "stamps", name: "Stamps", description: "Reliable custom stamps for everyday business use.", icon: Stamp },
  { slug: "trophies", name: "Trophies", description: "Personalised awards for moments worth celebrating.", icon: Award },
  { slug: "laser-cut-work", name: "Laser-cut Work", description: "Precision-cut pieces, signage and custom details.", icon: CircleDot }
];

export const featuredProducts = [
  { id: "p-001", name: "Custom vinyl stickers", division: "Labels & Stickers", startingPrice: 299, unit: "per set" },
  { id: "p-002", name: "Race number kit", division: "Race & Event Numbers", startingPrice: 499, unit: "per kit" },
  { id: "p-003", name: "Custom MTB board", division: "MTB Boards", startingPrice: 349, unit: "per board" }
];
