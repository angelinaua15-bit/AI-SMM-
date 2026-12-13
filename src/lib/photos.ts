/**
 * Free stock photos from Unsplash (Unsplash License — free for commercial use, hotlinking allowed).
 * https://unsplash.com/license
 */
const u = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const PHOTOS = {
  coffeePour: u("1507915135761-41a0a222c709"),
  baristaShop: u("1718791985055-e1b06ef5961d"),
  cafeDesk: u("1527512666523-bb0e4389d842"),
  coffeeMachines: u("1469631423273-6995642a6a40"),

  creatorTripod: u("1759393852314-59dc00faeed3"),
  phoneLaptop: u("1726066012749-f81bf4422d4e"),
  phonePhoto: u("1708384761254-32964bd16c49"),

  fashionSilhouette: u("1603189343302-e603f7add05a"),
  fashionMono: u("1574015974293-817f0ebebb74"),
  fashionYellow: u("1562151270-c7d22ceb586a"),
  fashionRedBlazer: u("1580478491436-fd6a937acc9e"),

  serumDropper: u("1608571423902-eed4a5ad8108"),
  blackBottle: u("1620916297397-a4a5402a3c6c"),
  pinkCosmetics: u("1583209814683-c023dd293cc6"),
  creamTexture: u("1585945037805-5fd82c2e60b1"),

  chefSauce: u("1663530761401-15eefb544889"),
  platedMeat: u("1568376794508-ae52c6ab3929"),
  saucePour: u("1676471932681-45fa972d848a"),

  gymWoman: u("1534438327276-14e5300c3a48"),
  barbell: u("1517836357463-d25dfeac3438"),
  workoutMono: u("1526506118085-60ce8714f8c5"),

  flowersTable: u("1630638915293-4cb45bb06c8a"),
  bouquetShelf: u("1615488913817-095134dfeb54"),
  flowersRack: u("1580654842888-515ad3bf3579"),

  laptopStudy: u("1499914485622-a88fac536970"),
  laptopUse: u("1515378791036-0648a3ef77b2"),
  typing: u("1516387938699-a93567ec168e"),

  cityNightWalk: u("1647014475010-77094d39fadd"),
  cityNightHigh: u("1637979909686-9ea3cc338062"),
} as const;

export type PhotoKey = keyof typeof PHOTOS;
export const photo = (key: PhotoKey, width?: number) =>
  width ? PHOTOS[key].replace(/w=\d+/, `w=${width}`) : PHOTOS[key];
