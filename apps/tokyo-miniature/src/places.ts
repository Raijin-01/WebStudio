export const places = [
  {
    name: "Suzume Kissaten",
    jp: "喫茶すずめ",
    kind: "Coffee house",
    year: "Shōwa-era timber",
    at: [-8.65, 2.3, 5.04],
    note: "A rust-colored awning shades the latticed windows of this small coffee house. Upstairs, a narrow balcony looks out over the bicycle lane.",
  },
  {
    name: "Midori Mart",
    jp: "みどりマート",
    kind: "Convenience store",
    year: "Neighborhood retail",
    at: [-0.65, 1.6, 4.9],
    note: "Green and persimmon stripes run beneath the shop fascia. Two drink machines share the side passage, close enough to reach after the shutters come down.",
  },
  {
    name: "Hana Florist",
    jp: "花の店",
    kind: "Flower shop",
    year: "Timber shopfront",
    at: [9.6, 1.6, 4.94],
    note: "The flower shop spills out onto the pavement. Small terracotta pots sit below a striped canvas awning and a folded green metal roof.",
  },
  {
    name: "Aoki Residence",
    jp: "青木邸",
    kind: "Private home",
    year: "Traditional timber",
    at: [-8.75, 2.6, -5.63],
    note: "Rows of blue-grey roof tiles meet at a raised ridge. Timber posts divide the plaster façade, with sliding lattice windows above a low garden wall.",
  },
  {
    name: "Akane House",
    jp: "茜の家",
    kind: "Private home",
    year: "Contemporary infill",
    at: [-0.89, 2.7, -5.68],
    note: "A standing-seam roof in burnt red distinguishes this compact home. A rooftop aerial and exposed air-conditioning pipes trace the quieter side elevation.",
  },
  {
    name: "Asahi Apartments",
    jp: "朝日荘",
    kind: "Walk-up apartments",
    year: "Three-storey concrete",
    at: [9.01, 3.8, -5.72],
    note: "The tallest building on the block is a three-storey walk-up. A family provisions counter occupies the ground floor. An external steel stair links the upper landings.",
  },
] as const;
export type Mode = "Day" | "Sunset" | "Night";
export type View = {
  type: "overview" | "building" | "street";
  index: number;
  revision: number;
};
export type Command = {
  type:
    | "zoomIn"
    | "zoomOut"
    | "left"
    | "right"
    | "up"
    | "down"
    | "panLeft"
    | "panRight"
    | "panUp"
    | "panDown";
  revision: number;
};
