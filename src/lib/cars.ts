import { local, tall, wide, type Photo } from "./photo";

export type Body = "Coupe" | "Convertible" | "SUV";
export type Car = {
  slug: string; make: string; model: string; year: number; body: Body; price: number; miles: number; colour: string; hex: string;
  engine: string; power: number; sprint: number; gearbox: string; drive: "Rear" | "All"; seats: number; short: string; story: string; extras: string[]; photos: Photo[]; arrived: number;
};

/** The starting stock. Prices, mileage and status can be changed later in /admin. */
export const CARS: Car[] = [
  {
    slug: "corvette-stingray-2017", make: "Chevrolet", model: "Corvette Stingray", year: 2017, body: "Coupe", price: 46900, miles: 21400, colour: "Torch red", hex: "#c4001d", engine: "6.2 litre V8", power: 455, sprint: 3.8, gearbox: "8-speed automatic", drive: "Rear", seats: 2, arrived: 10,
    short: "The one under the cover.", story: "One owner, garaged, and driven mostly on Sundays. The last Corvette with the engine in front, and the sound that goes with it.",
    extras: ["Removable roof panel", "Heated and cooled seats", "Head-up display", "Bose sound system", "Two keys, full service book"],
    photos: [local("/frames/corvette.webp", "Red Corvette Stingray in a red studio", 1.152, 0.55, 0.46, 1.05), local("/frames/corvette-side.webp", "Red Corvette Stingray from the side with its reflection", 1.152, 0.55, 0.45, 1.05), local("/frames/corvette-front.webp", "Front of the red Corvette Stingray", 1.152, 0.4, 0.45, 1.3)],
  },
  {
    slug: "huracan-2018", make: "Lamborghini", model: "Huracán", year: 2018, body: "Coupe", price: 214000, miles: 9800, colour: "Dark grey", hex: "#4a4d52", engine: "5.2 litre V10", power: 573, sprint: 3.2, gearbox: "7-speed dual clutch", drive: "Rear", seats: 2, arrived: 9,
    short: "Rear-wheel drive, no turbo, no apologies.", story: "The V10 is the point. It pulls all the way to the top and there is nothing between you and the noise. Fresh tyres and a full check before it arrived here.",
    extras: ["Front axle lift", "Red leather cabin", "Carbon ceramic brakes", "Rear camera", "New tyres"],
    photos: [tall(15063615, "Dark grey Lamborghini Huracán on a road at sunset", 0.52, 0.53, 1.25), tall(15063615, "Headlights of the Huracán", 0.38, 0.53, 2.2)],
  },
  {
    slug: "amg-g63-2021", make: "Mercedes-AMG", model: "G 63", year: 2021, body: "SUV", price: 158000, miles: 18600, colour: "Matte black", hex: "#1d1d1f", engine: "4.0 litre twin-turbo V8", power: 577, sprint: 4.5, gearbox: "9-speed automatic", drive: "All", seats: 5, arrived: 8,
    short: "A brick that does 60 in four and a half.", story: "Three locking differentials, side pipes and a door that shuts like a safe. Matte paint is protected with film, so it washes like any other car.",
    extras: ["Paint protection film", "Night package", "Burmester sound", "Massage seats", "Heated steering wheel"],
    photos: [tall(14445435, "Matte black Mercedes-AMG G 63 under strip lights", 0.45, 0.5, 1, 0.8), tall(14445435, "Round headlight and grille of the G 63", 0.4, 0.5, 1.9, 0.8)],
  },
  {
    slug: "corvette-c8-2022", make: "Chevrolet", model: "Corvette C8", year: 2022, body: "Convertible", price: 74500, miles: 7200, colour: "Dark red", hex: "#8e1a14", engine: "6.2 litre V8", power: 490, sprint: 3, gearbox: "8-speed dual clutch", drive: "Rear", seats: 2, arrived: 7,
    short: "Engine in the middle, roof in the boot.", story: "The hard roof folds away in 16 seconds. Two boots, one front and one back, so a weekend for two actually fits.",
    extras: ["Red leather cabin", "Front axle lift", "Performance exhaust", "Apple CarPlay", "Heated seats"],
    photos: [wide(24589327, "Dark red Corvette C8 on a wet city street at night", 0.5, 0.64, 1.9), wide(36033765, "Red leather cabin of a Corvette", 0.5, 0.5), wide(24589327, "Corvette C8 on a wet street, wide view", 0.5, 0.6, 1.15)],
  },
  {
    slug: "porsche-911-2018", make: "Porsche", model: "911 Carrera", year: 2018, body: "Coupe", price: 92800, miles: 26300, colour: "Miami blue", hex: "#1595a3", engine: "3.0 litre twin-turbo flat six", power: 370, sprint: 4.2, gearbox: "7-speed dual clutch", drive: "Rear", seats: 4, arrived: 6,
    short: "The colour you notice, the car you keep.", story: "A 911 you can take to work. Bronze wheels were fitted by the last owner and the original set comes with the car.",
    extras: ["Bronze wheels plus original set", "Sport exhaust", "Sport chrono package", "Rear camera", "Four seats, two of them honest"],
    photos: [tall(28467918, "Blue Porsche 911 in a dark garage, rear light on", 0.5, 0.5, 1.05), tall(28467918, "Bronze wheel and tail light of the Porsche 911", 0.45, 0.56, 1.9)],
  },
  {
    slug: "ferrari-roma-2021", make: "Ferrari", model: "Roma", year: 2021, body: "Coupe", price: 219500, miles: 6100, colour: "Deep blue", hex: "#2b4a78", engine: "3.9 litre twin-turbo V8", power: 611, sprint: 3.3, gearbox: "8-speed dual clutch", drive: "Rear", seats: 4, arrived: 5,
    short: "The quiet one. Until you press it.", story: "Long bonnet, small cabin and no wings anywhere. It is the Ferrari people ask about at petrol stations because they can't place it.",
    extras: ["Yellow brake calipers", "Shields on the front wings", "Passenger display", "Front axle lift", "Factory warranty until 2027"],
    photos: [tall(10017335, "Blue Ferrari Roma from the side at dusk", 0.5, 0.62, 1.05), tall(10017335, "Front wheel and yellow brake of the Ferrari Roma", 0.18, 0.64, 2.2)],
  },
  {
    slug: "audi-r8-2020", make: "Audi", model: "R8 V10", year: 2020, body: "Coupe", price: 148900, miles: 14900, colour: "Silver", hex: "#c9ccd0", engine: "5.2 litre V10", power: 562, sprint: 3.4, gearbox: "7-speed dual clutch", drive: "All", seats: 2, arrived: 4,
    short: "A V10 with all-weather manners.", story: "Shares its engine with something louder from Italy, then adds four-wheel drive and a cabin that works. Red seats, no marks.",
    extras: ["Red leather seats", "Virtual cockpit", "Magnetic ride", "Bang & Olufsen sound", "Laser headlights"],
    photos: [wide(16158834, "Silver Audi R8 from the front in a showroom", 0.48, 0.55, 1.05), wide(16158834, "Headlight and grille of the Audi R8", 0.2, 0.68, 2.2)],
  },
  {
    slug: "bmw-m4-competition-2022", make: "BMW", model: "M4 Competition", year: 2022, body: "Coupe", price: 71900, miles: 15800, colour: "Satin black", hex: "#16161a", engine: "3.0 litre twin-turbo six", power: 503, sprint: 3.8, gearbox: "8-speed automatic", drive: "Rear", seats: 4, arrived: 3,
    short: "Yellow eyes, bad intentions.", story: "Carbon splitter, vented bonnet and the running lights changed to motorsport yellow. Every change is on paper and can be reversed.",
    extras: ["Yellow running lights", "Carbon front splitter", "Carbon bucket seats", "Drift analyser", "Harman Kardon sound"],
    photos: [tall(40426752, "Satin black BMW M4 with yellow running lights at night", 0.5, 0.45, 1.3), tall(40426752, "Yellow running light of the BMW M4", 0.28, 0.5, 2.6)],
  },
  {
    slug: "bmw-m4-2018", make: "BMW", model: "M4 Coupe", year: 2018, body: "Coupe", price: 48700, miles: 38200, colour: "Mineral grey", hex: "#4d5057", engine: "3.0 litre twin-turbo six", power: 425, sprint: 3.9, gearbox: "7-speed dual clutch", drive: "Rear", seats: 4, arrived: 2,
    short: "The last one with the small grille.", story: "Serviced on time every time, and it shows. Pulls hard from low down and still folds its rear seats for a trip to the tip.",
    extras: ["Adaptive M suspension", "Carbon roof", "Head-up display", "Heated seats", "Full service record"],
    photos: [tall(26936254, "Grey BMW M4 from behind in an underground garage", 0.48, 0.5, 1.2), tall(26936248, "Grey BMW M4 from the front with its lights on", 0.42, 0.56, 1.3)],
  },
  {
    slug: "ford-mustang-2021", make: "Ford", model: "Mustang Fastback", year: 2021, body: "Coupe", price: 29400, miles: 24700, colour: "Shadow black", hex: "#121214", engine: "2.3 litre turbo four", power: 310, sprint: 5.1, gearbox: "10-speed automatic", drive: "Rear", seats: 4, arrived: 1,
    short: "The most car for the least money here.", story: "All of the shape, half of the fuel bill. A clean, unmodified Mustang that starts, stops and turns heads on a normal budget.",
    extras: ["Black wheels", "Apple CarPlay", "Lane keeping", "Rear camera", "Remote start"],
    photos: [wide(8012516, "Black Ford Mustang with rain drops in a car park", 0.5, 0.56, 1.1), wide(8012515, "Black Ford Mustang with its headlight on", 0.5, 0.6, 1.05), wide(8012515, "Headlight of the black Ford Mustang", 0.42, 0.62, 2.3)],
  },
];
export const carBySlug = new Map(CARS.map((c) => [c.slug, c]));
export const getCar = (slug: string) => carBySlug.get(slug);
export const nameOf = (c: Pick<Car, "make" | "model">) => `${c.make} ${c.model}`;
export const MAKES = [...new Set(CARS.map((c) => c.make))].sort();
export const BODIES: Body[] = ["Coupe", "Convertible", "SUV"];
export type LiveCar = { slug: string; price: number; miles: number; status: "available" | "held" | "sold" };
