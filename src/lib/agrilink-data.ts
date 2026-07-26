export type Role = "farmer" | "operator" | "transporter";

export type JobKind = "machine" | "transport";

export type JobStatus =
  | "requested"
  | "accepted"
  | "en_route"
  | "in_progress"
  | "completed"
  | "cancelled";

export const STATUS_FLOW: JobStatus[] = [
  "requested",
  "accepted",
  "en_route",
  "in_progress",
  "completed",
];

export const STATUS_LABEL: Record<JobStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  en_route: "En route",
  in_progress: "Job in progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export type Provider = {
  id: string;
  name: string;
  kind: JobKind;
  /** tractor / harvester / pickup / lorry ... */
  equipment: string;
  services: string[];
  /** KES per acre (machine) or per km (transport) */
  rate: number;
  rateUnit: "acre" | "km";
  /** capacity in tonnes, transport only */
  capacity?: number;
  distanceKm: number;
  etaMin: number;
  rating: number;
  jobsDone: number;
  verified: boolean;
  /** position on the stylised map, 0-100 */
  x: number;
  y: number;
};

export const PROVIDERS: Provider[] = [
  {
    id: "op-1",
    name: "Kamau Njoroge",
    kind: "machine",
    equipment: "Massey Ferguson 375 tractor",
    services: ["Ploughing", "Harrowing", "Planting"],
    rate: 3200,
    rateUnit: "acre",
    distanceKm: 3.4,
    etaMin: 25,
    rating: 4.8,
    jobsDone: 214,
    verified: true,
    x: 34,
    y: 38,
  },
  {
    id: "op-2",
    name: "Wanjiku Farm Machinery",
    kind: "machine",
    equipment: "John Deere 5310 + disc plough",
    services: ["Ploughing", "Harrowing", "Spraying"],
    rate: 3850,
    rateUnit: "acre",
    distanceKm: 6.1,
    etaMin: 40,
    rating: 4.6,
    jobsDone: 132,
    verified: true,
    x: 68,
    y: 27,
  },
  {
    id: "op-3",
    name: "Otieno Combine Services",
    kind: "machine",
    equipment: "Combine harvester",
    services: ["Harvesting", "Threshing"],
    rate: 5200,
    rateUnit: "acre",
    distanceKm: 9.7,
    etaMin: 55,
    rating: 4.4,
    jobsDone: 76,
    verified: false,
    x: 24,
    y: 72,
  },
  {
    id: "tr-1",
    name: "Mutiso Haulage",
    kind: "transport",
    equipment: "Isuzu NQR lorry",
    services: ["Bulk grain", "Sacks", "Crates"],
    rate: 95,
    rateUnit: "km",
    capacity: 5,
    distanceKm: 4.8,
    etaMin: 30,
    rating: 4.7,
    jobsDone: 189,
    verified: true,
    x: 58,
    y: 62,
  },
  {
    id: "tr-2",
    name: "Achieng Fresh Movers",
    kind: "transport",
    equipment: "Refrigerated pickup",
    services: ["Tomatoes", "Leafy greens", "Fragile produce"],
    rate: 130,
    rateUnit: "km",
    capacity: 1.5,
    distanceKm: 2.2,
    etaMin: 18,
    rating: 4.9,
    jobsDone: 301,
    verified: true,
    x: 46,
    y: 20,
  },
  {
    id: "tr-3",
    name: "Kiptoo Transport Sacco",
    kind: "transport",
    equipment: "Canter 3.5t",
    services: ["Maize", "Potatoes", "Sacks"],
    rate: 78,
    rateUnit: "km",
    capacity: 3.5,
    distanceKm: 11.3,
    etaMin: 50,
    rating: 4.2,
    jobsDone: 64,
    verified: false,
    x: 80,
    y: 78,
  },
];

export const MACHINE_SERVICES = [
  "Ploughing",
  "Harrowing",
  "Planting",
  "Spraying",
  "Harvesting",
] as const;

export const MARKETS = [
  { name: "Nakuru Wholesale Market", km: 18 },
  { name: "Gikomba Aggregation Point", km: 42 },
  { name: "Kitengela Cooperative Store", km: 27 },
  { name: "Eldoret Cereals Depot", km: 63 },
];

export type MarketPrice = {
  crop: string;
  unit: string;
  marketPrice: number;
  brokerOffer: number;
  trend: number;
};

export const MARKET_PRICES: MarketPrice[] = [
  { crop: "Maize (dry)", unit: "90kg bag", marketPrice: 4200, brokerOffer: 2900, trend: 3.1 },
  { crop: "Tomatoes", unit: "64kg crate", marketPrice: 5600, brokerOffer: 3400, trend: -4.2 },
  { crop: "Irish potatoes", unit: "50kg bag", marketPrice: 3100, brokerOffer: 2250, trend: 1.4 },
  { crop: "Beans (rosecoco)", unit: "90kg bag", marketPrice: 9800, brokerOffer: 7600, trend: 2.2 },
  { crop: "Onions (bulb)", unit: "13kg net", marketPrice: 1450, brokerOffer: 980, trend: -1.1 },
  { crop: "Green grams", unit: "90kg bag", marketPrice: 11200, brokerOffer: 8600, trend: 5.4 },
];

export type Job = {
  id: string;
  kind: JobKind;
  status: JobStatus;
  createdAt: number;
  providerId: string;
  providerName: string;
  farmerName: string;
  summary: string;
  detail: string;
  price: number;
  etaMin: number;
  /** platform commission included in price */
  commission: number;
  rating?: number;
  review?: string;
  history: { status: JobStatus; at: number }[];
};

export const PLATFORM_FEE_RATE = 0.06;

export function formatKES(value: number) {
  return `KES ${Math.round(value).toLocaleString("en-KE")}`;
}

export function estimateMachinePrice(provider: Provider, acres: number) {
  return provider.rate * Math.max(acres, 0.25);
}

export function estimateTransportPrice(provider: Provider, km: number, tonnes: number) {
  const loadFactor = 1 + Math.min(tonnes / (provider.capacity ?? 3), 1) * 0.35;
  return provider.rate * km * loadFactor;
}
