// Everything about Maple Bay that is words and numbers. Safe to edit for balancing.
const P = 72, RW = 14, BS = P - RW, COLS = 8, ROWS = 6; // block pitch, road width, block size on the plan (metres). roads.js bends the plan into curves
const bx = c => (c - 3.5) * P, bz = r => (r - 2.5) * P, roadX = i => (i - 4) * P, roadZ = j => (j - 3) * P;

// ranks: five steps, bottom to top. game: which shift you play. skill: what the boss looks for.
const KINDS = {
  bank: { icon: '🏦', theme: 'office', wage: 19, skill: 'smarts', game: 'cash', open: [8, 19], price: 52000, ranks: ['Teller', 'Loan Officer', 'Branch Manager', 'Vice President', 'Bank President'] },
  jewelry: { icon: '💎', theme: 'jewelry', wage: 18, skill: 'charm', game: 'timing', gameText: 'Cut the gem when the marker is in the green.', open: [9, 20], price: 46000, ranks: ['Sales Associate', 'Gem Cutter', 'Designer', 'Store Manager', 'Master Jeweler'] },
  cafe: { icon: '☕', theme: 'food', wage: 13, skill: 'charm', game: 'orders', goods: ['☕', '🍵', '🥐', '🍰', '🧁', '🥛', '🍪', '🥪'], open: [6, 21], price: 14000, ranks: ['Barista', 'Shift Lead', 'Head Baker', 'Café Manager', 'Café Director'] },
  burger: { icon: '🍔', theme: 'food', wage: 12, skill: 'fitness', game: 'orders', goods: ['🍔', '🍟', '🥤', '🌭', '🍦', '🥗', '🧅', '🍗'], open: [9, 23], price: 15000, ranks: ['Cashier', 'Line Cook', 'Head Cook', 'Restaurant Manager', 'Franchise Chief'] },
  pizza: { icon: '🍕', theme: 'food', wage: 13, skill: 'fitness', game: 'orders', goods: ['🍕', '🧀', '🍄', '🌶️', '🍅', '🥤', '🥖', '🫒'], open: [10, 23], price: 16000, ranks: ['Dough Tosser', 'Pizza Maker', 'Head Chef', 'Manager', 'Pizza Mogul'] },
  grocery: { icon: '🛒', theme: 'shelves', wage: 13, skill: 'fitness', game: 'orders', goods: ['🍎', '🥕', '🍞', '🧀', '🥚', '🍇', '🐟', '🥦'], open: [7, 22], price: 22000, ranks: ['Bagger', 'Stocker', 'Department Lead', 'Store Manager', 'Regional Director'] },
  clothes: { icon: '👕', theme: 'clothes', wage: 14, skill: 'charm', game: 'orders', goods: ['👕', '👖', '👗', '🧥', '🧢', '👟', '🧣', '🧦'], open: [9, 20], price: 20000, ranks: ['Stylist Trainee', 'Stylist', 'Buyer', 'Boutique Manager', 'Fashion Director'] },
  florist: { icon: '💐', theme: 'shelves', wage: 13, skill: 'charm', game: 'orders', goods: ['🌹', '🌻', '🌷', '🌼', '🪴', '🌵', '💐', '🍀'], open: [8, 19], price: 12000, ranks: ['Flower Helper', 'Arranger', 'Floral Designer', 'Shop Manager', 'Event Director'] },
  books: { icon: '📚', theme: 'shelves', wage: 13, skill: 'smarts', game: 'memory', open: [9, 20], price: 13000, ranks: ['Shelver', 'Bookseller', 'Curator', 'Shop Manager', 'Publisher'] },
  furniture: { icon: '🛋️', theme: 'furniture', wage: 15, skill: 'fitness', game: 'timing', gameText: 'Saw the plank cleanly: stop in the green.', open: [9, 20], price: 24000, ranks: ['Assembler', 'Carpenter', 'Designer', 'Showroom Manager', 'Studio Head'] },
  cars: { icon: '🚗', theme: 'office', wage: 17, skill: 'charm', game: 'timing', gameText: 'Tune the engine: stop the needle in the green.', open: [9, 20], price: 42000, ranks: ['Detailer', 'Mechanic', 'Salesperson', 'Sales Manager', 'Dealership Boss'] },
  gym: { icon: '🏋️', theme: 'gym', wage: 14, skill: 'fitness', game: 'timing', gameText: 'Time the lift: stop in the green.', open: [6, 22], price: 18000, ranks: ['Front Desk', 'Trainer', 'Head Coach', 'Gym Manager', 'Fitness Mogul'] },
  guns: { icon: '🎯', theme: 'range', wage: 17, skill: 'fitness', game: 'timing', gameText: 'Sight in the scope: stop in the green.', open: [7, 23], price: 34000, ranks: ['Target Setter', 'Range Officer', 'Gunsmith', 'Store Manager', 'Champion Owner'] },
  mechanic: { icon: '🔧', theme: 'garage', wage: 18, skill: 'smarts', game: 'timing', hands: 1, open: [6, 23], price: 36000, ranks: ['Apprentice', 'Mechanic', 'Engine Builder', 'Shop Foreman', 'Garage Owner'] },
  trump: { icon: '🏙️', theme: 'trump', wage: 24, skill: 'charm', game: 'memory', open: [7, 23], ranks: ['Bellhop', 'Concierge', 'Suite Manager', 'Sales Director', 'Tower Director'] },
  tech: { icon: '💻', theme: 'office', wage: 21, skill: 'smarts', game: 'memory', open: [8, 20], price: 60000, ranks: ['Intern', 'Developer', 'Team Lead', 'Director', 'CEO'] },
  news: { icon: '📰', theme: 'office', wage: 16, skill: 'charm', game: 'memory', open: [7, 20], price: 30000, ranks: ['Copy Clerk', 'Reporter', 'Anchor', 'Editor', 'Editor in Chief'] },
  realty: { icon: '🔑', theme: 'office', wage: 17, skill: 'charm', game: 'cash', open: [9, 19], price: 38000, ranks: ['Assistant', 'Agent', 'Senior Agent', 'Broker', 'Real Estate Tycoon'] },
  university: { icon: '🎓', theme: 'office', wage: 16, skill: 'smarts', game: 'memory', open: [7, 21], ranks: ['Lab Helper', 'Tutor', 'Lecturer', 'Professor', 'Dean'] },
  hospital: { icon: '🏥', theme: 'hospital', wage: 20, skill: 'smarts', game: 'memory', open: [0, 24], service: 'medical', ranks: ['Orderly', 'Paramedic', 'Nurse', 'Doctor', 'Chief of Medicine'] },
  police: { icon: '🚓', theme: 'office', wage: 18, skill: 'fitness', game: 'timing', gameText: 'Training range: stop in the green.', open: [0, 24], service: 'theft', ranks: ['Cadet', 'Officer', 'Detective', 'Captain', 'Police Chief'] },
  fire: { icon: '🚒', theme: 'gym', wage: 18, skill: 'fitness', game: 'timing', gameText: 'Hose drill: stop the pressure in the green.', open: [0, 24], service: 'fire', ranks: ['Recruit', 'Firefighter', 'Engineer', 'Lieutenant', 'Fire Chief'] },
  cityhall: { icon: '🏛️', theme: 'office', wage: 18, skill: 'charm', game: 'cash', open: [8, 18], ranks: ['Clerk', 'Planner', 'Council Aide', 'Council Member', 'Mayor'] }
};
const RANK_PAY = [1, 1.6, 2.5, 4, 6.5], RANK_SKILL = [0, 8, 20, 38, 60], RANK_RATING = [0, 0, 100, 220, 380];

// q: 0 NW, 1 NE (face north), 2 SW, 3 SE (face south), 'full' takes the whole block
const PLACES = [
  { id: 'hospital', name: 'Maple Bay Hospital', kind: 'hospital', b: [3, 0], q: 'full', col: '#f4f7fb', acc: '#ff5a5f' },
  { id: 'university', name: 'Maple University', kind: 'university', b: [6, 1], q: 'full', col: '#d9795a', acc: '#4b5bb5' },
  { id: 'cityhall', name: 'City Hall', kind: 'cityhall', b: [3, 2], q: 'full', col: '#f6ead2', acc: '#3e9c8f' },
  { id: 'fire', name: 'Fire Station 7', kind: 'fire', b: [0, 3], q: 'full', col: '#e5533d', acc: '#ffc94a' },
  { id: 'police', name: 'Maple Bay Police', kind: 'police', b: [7, 3], q: 'full', col: '#5b84d6', acc: '#ffffff' },
  { id: 'cars', name: 'Zoom Motors', kind: 'cars', b: [4, 4], q: 'full', col: '#f2f4fa', acc: '#ff7a2f', tag: 'Honda and Toyota' },
  { id: 'tech', name: 'Pixelworks', kind: 'tech', b: [3, 1], q: 2, col: '#58b8e8', acc: '#263a78', fl: 9 },
  { id: 'news', name: 'The Daily Maple', kind: 'news', b: [3, 1], q: 3, col: '#eddcc0', acc: '#37415f', fl: 6 },
  { id: 'cafe', name: 'Bean There Café', kind: 'cafe', b: [2, 1], q: 2, col: '#f5b66b', acc: '#7a4a32', fl: 2 },
  { id: 'books', name: 'Dog-Eared Books', kind: 'books', b: [2, 1], q: 3, col: '#7fb58a', acc: '#3c5c46', fl: 2 },
  { id: 'grocery', name: 'Fresh Basket', kind: 'grocery', b: [4, 1], q: 2, col: '#8fd06c', acc: '#2f8a4a', fl: 1 },
  { id: 'florist', name: 'Petal Pushers', kind: 'florist', b: [4, 1], q: 3, col: '#f7a8c4', acc: '#c04d84', fl: 2 },
  { id: 'clothes', name: 'Stitch & Style', kind: 'clothes', b: [1, 2], q: 2, col: '#b79be8', acc: '#6a46b8', fl: 2 },
  { id: 'furniture', name: 'Nest & Nook', kind: 'furniture', b: [1, 2], q: 3, col: '#f0c98b', acc: '#a8652c', fl: 2 },
  { id: 'gym', name: 'Flex Factory', kind: 'gym', b: [1, 2], q: 1, col: '#ff8a5c', acc: '#3b3f58', fl: 1 },
  { id: 'realty', name: 'Keystone Realty', kind: 'realty', b: [2, 2], q: 2, col: '#6fc7b9', acc: '#1f6f68', fl: 5 },
  { id: 'bank', name: 'First Maple Bank', kind: 'bank', b: [2, 2], q: 3, col: '#efe3c8', acc: '#2f7d5b', fl: 11 },
  { id: 'jewelry', name: 'Glint & Co. Jewelers', kind: 'jewelry', b: [4, 2], q: 2, col: '#f8f1ff', acc: '#7b5cd6', fl: 3 },
  { id: 'pizza', name: 'Slice of Life Pizza', kind: 'pizza', b: [3, 5], q: 2, col: '#ffcf6e', acc: '#d8432f', fl: 1 },
  { id: 'burger', name: 'Bun Voyage', kind: 'burger', b: [1, 3], q: 0, col: '#ffd24f', acc: '#d9463c', fl: 1 },
  { id: 'bank2', name: 'Harbor Credit Union', kind: 'bank', b: [4, 3], q: 0, col: '#9fc6ee', acc: '#234f8f', fl: 7 },
  { id: 'jewelry2', name: 'Pearl Bay Jewels', kind: 'jewelry', b: [4, 3], q: 1, col: '#cdeee8', acc: '#1f8f8a', fl: 3 },
  { id: 'guns', name: 'Bullseye Outfitters', kind: 'guns', b: [6, 3], q: 1, col: '#c9a27a', acc: '#a8322c', late: 1, fl: 0 },
  { id: 'garage', name: 'Wrench & Sons Garage', kind: 'mechanic', b: [6, 3], q: 0, col: '#e9edf6', acc: '#d8342b', late: 1, fl: 0 },
  // Auto Row, across the river
  { id: 'tesla', name: 'Tesla Maple Bay', kind: 'cars', b: [6, 2], q: 2, col: '#f7f8fc', acc: '#e5313a', late: 1, tag: 'Tesla', show: ['model3', 'modely', 'cybertruck', 'model3'], top: 'cybertruck' },
  { id: 'euro', name: 'Autohaus Maple', kind: 'cars', b: [6, 2], q: 3, col: '#4a5068', acc: '#cfd6e6', late: 1, tag: 'Porsche, BMW, Mercedes, Mini, VW', show: ['m3', 'gwagen', 'mini', 'hatch'], top: 'p911' },
  { id: 'exotic', name: 'Velocity Exotics', kind: 'cars', b: [6, 2], q: 0, col: '#2b2c3e', acc: '#ffc821', late: 1, tag: 'Lamborghini, Ferrari, Bugatti', show: ['huracan', 'ferrari', 'chiron', 'urus'], top: 'huracan' },
  { id: 'route66', name: 'Route 66 Motors', kind: 'cars', b: [6, 2], q: 1, col: '#fff3dc', acc: '#d9382f', late: 1, tag: 'Ford, Dodge, Chevrolet, Jeep', show: ['charger', 'challenger', 'f150', 'wrangler'], top: 'sport' },
  { id: 'trump', name: 'Trump Tower', kind: 'trump', b: [3, 4], q: 1, col: '#e8b84a', acc: '#5a3d1c', late: 1, fl: 33 }
];
const HOMES = [
  { id: 'studio', name: 'Maple Court Studio', b: [2, 0], q: 2, price: 3000, size: 0, col: '#f2a07b', acc: '#7c4a4f', fl: 4, area: 'City' },
  { id: 'elm', name: 'Elm Street Apartment', b: [1, 1], q: 3, price: 6000, size: 1, col: '#87b7e0', acc: '#3a5688', fl: 4, area: 'City' },
  { id: 'loft', name: 'Gallery Loft', b: [4, 2], q: 3, price: 14000, size: 1, col: '#c96f5a', acc: '#39323f', fl: 6, area: 'Downtown' },
  { id: 'penthouse', name: 'Skyline Penthouse', b: [2, 3], q: 0, price: 48000, size: 3, col: '#5f7fc4', acc: '#f7d774', fl: 15, area: 'Downtown' },
  { id: 'cottage', name: 'Cozy Cottage', b: [0, 1], q: 2, price: 9000, size: 1, house: 1, col: '#ffe1a0', acc: '#d86a5a', area: 'Suburbs' },
  { id: 'family', name: 'Maple Family House', b: [7, 1], q: 2, price: 16000, size: 2, house: 2, col: '#a9dcc3', acc: '#44708f', area: 'Suburbs' },
  { id: 'villa', name: 'Garden Villa', b: [7, 2], q: 3, price: 26000, size: 2, house: 2, col: '#f6c3cf', acc: '#8a5a9e', area: 'Suburbs' },
  { id: 'beach', name: 'Driftwood Beach House', b: [1, 5], q: 2, price: 38000, size: 2, house: 2, col: '#bfe9f5', acc: '#2f7fa8', area: 'Beachfront' },
  { id: 'mansion', name: 'Hilltop Mansion', b: [7, 0], q: 'full', price: 95000, size: 3, house: 3, col: '#fff3dc', acc: '#4f6fb0', area: 'Suburbs' }
];
// What fills the remaining lots
const BLOCKS = [
  ['sub', 'sub', 'apt', 'full', 'apt', 'river', 'sub', 'full'],
  ['sub', 'apt', 'shop', 'down', 'shop', 'river', 'full', 'sub'],
  ['apt', 'shop', 'down', 'full', 'down', 'river', 'auto', 'sub'],
  ['full', 'shop', 'down', 'park', 'down', 'river', 'shop', 'full'],
  ['sub', 'apt', 'shop', 'down', 'full', 'river', 'apt', 'sub'],
  ['sub', 'sub', 'shop', 'shop', 'shop', 'river', 'sub', 'sub']
];

const ITEMS = {
  coffee: { n: 'Coffee', i: '☕', p: 5, at: ['cafe'], energy: 18, hunger: 4 }, muffin: { n: 'Blueberry Muffin', i: '🧁', p: 6, at: ['cafe'], hunger: 22, fun: 4 },
  burger: { n: 'Big Voyage Burger', i: '🍔', p: 11, at: ['burger'], hunger: 50, fun: 5 }, shake: { n: 'Milkshake', i: '🥤', p: 7, at: ['burger'], hunger: 16, fun: 14 },
  pizza: { n: 'Pizza Slice', i: '🍕', p: 9, at: ['pizza'], hunger: 42, fun: 8 },
  apple: { n: 'Apple', i: '🍎', p: 2, at: ['grocery'], hunger: 12 }, sandwich: { n: 'Sandwich', i: '🥪', p: 7, at: ['grocery'], hunger: 35 }, tea: { n: 'Herbal Tea', i: '🍵', p: 4, at: ['grocery'], energy: 8, fun: 8 },
  flowers: { n: 'Bouquet', i: '💐', p: 18, at: ['florist'], gift: 14 }, plant: { n: 'Potted Plant', i: '🪴', p: 12, at: ['florist'], gift: 8 },
  novel: { n: 'Novel', i: '📖', p: 14, at: ['books'], gift: 9, fun: 22, smarts: 1 }, guide: { n: 'Career Guide', i: '📘', p: 35, at: ['books'], smarts: 2.5 },
  ring: { n: 'Silver Ring', i: '💍', p: 240, at: ['jewelry'], gift: 32, wear: 4 }, necklace: { n: 'Pearl Necklace', i: '📿', p: 780, at: ['jewelry'], gift: 45, wear: 9 }, crown: { n: 'Diamond Brooch', i: '💎', p: 4200, at: ['jewelry'], gift: 80, wear: 18 },
  fish: { n: 'Fresh Fish', i: '🐟', p: 14, at: [], gift: 4, sell: 14 }
};
const OUTFITS = [
  { n: 'Everyday Tee', p: 0, kind: 'casual', shirt: '#4aa8ff', pants: '#3d4d7a' }, { n: 'Sunset Hoodie', p: 60, kind: 'casual', shirt: '#ff8a4c', pants: '#4a4458' },
  { n: 'Park Ranger Green', p: 80, kind: 'casual', shirt: '#56b55c', pants: '#8a6a44' }, { n: 'Berry Dress', p: 110, kind: 'dress', shirt: '#d9488b', pants: '#d9488b' },
  { n: 'Sharp Suit', p: 380, kind: 'suit', shirt: '#36406b', pants: '#2c3357', charm: 4 }, { n: 'Ivory Suit', p: 900, kind: 'suit', shirt: '#f3ead8', pants: '#e2d6bd', charm: 8 }, { n: 'Golden Gala', p: 3200, kind: 'suit', shirt: '#f2b632', pants: '#4a2f57', charm: 14 }
];
const CARS = [ // max: metres a second, acc: pull, at: which dealer sells it
  { id: 'bike', n: 'Pip Scooter', p: 450, max: 13, acc: 9, col: '#3fc1a3', body: 'scooter', at: 'cars' }, { id: 'van', n: 'Wander Van', p: 4200, max: 21, acc: 8, col: '#6fc3ea', body: 'van', at: 'cars' },
  { id: 'sedan', n: 'Honda Civic', p: 7500, max: 28, acc: 12, col: '#4aa8ff', body: 'civic', at: 'cars' }, { id: 'prius', n: 'Toyota Prius', p: 8200, max: 25, acc: 10, col: '#f4f5fb', body: 'prius', at: 'cars' }, { id: 'crv', n: 'Honda CR-V', p: 10500, max: 27, acc: 11, col: '#8b93ad', body: 'crv', at: 'cars' }, { id: 'supra', n: 'Toyota Supra', p: 34000, max: 39, acc: 18, col: '#ff8a2f', body: 'supra', at: 'cars' },
  { id: 'hatch', n: 'Volkswagen Beetle', p: 1800, max: 20, acc: 9, col: '#8fd3e8', body: 'beetle', at: 'euro' }, { id: 'mini', n: 'Mini Cooper', p: 9000, max: 29, acc: 13, col: '#e5453a', body: 'mini', at: 'euro' }, { id: 'm3', n: 'BMW M3', p: 46000, max: 40, acc: 19, col: '#3f7fe0', body: 'm3', at: 'euro' }, { id: 'x5', n: 'BMW X5', p: 38000, max: 35, acc: 16, col: '#2f3b5c', body: 'x5', at: 'euro' }, { id: 'p911', n: 'Porsche 911', p: 78000, max: 43, acc: 21, col: '#ff5a4f', body: 'p911', at: 'euro' }, { id: 'cayenne', n: 'Porsche Cayenne', p: 52000, max: 37, acc: 17, col: '#f4f5fb', body: 'cayenne', at: 'euro' }, { id: 'gwagen', n: 'Mercedes G-Class', p: 85000, max: 33, acc: 16, col: '#3a4038', body: 'gwagen', at: 'euro' },
  { id: 'model3', n: 'Tesla Model 3', p: 30000, max: 38, acc: 22, col: '#f4f5fb', body: 'model3', at: 'tesla', ev: 1 }, { id: 'modely', n: 'Tesla Model Y', p: 36000, max: 36, acc: 21, col: '#e5453a', body: 'modely', at: 'tesla', ev: 1 }, { id: 'cybertruck', n: 'Tesla Cybertruck', p: 64000, max: 36, acc: 21, col: '#b9bfcc', body: 'cybertruck', at: 'tesla', ev: 1 },
  { id: 'huracan', n: 'Lamborghini Huracan', p: 145000, max: 45, acc: 23, col: '#8fd43a', body: 'huracan', at: 'exotic' }, { id: 'urus', n: 'Lamborghini Urus', p: 120000, max: 41, acc: 20, col: '#ffc821', body: 'urus', at: 'exotic' }, { id: 'ferrari', n: 'Ferrari F8', p: 155000, max: 45, acc: 23, col: '#e8231f', body: 'ferrari', at: 'exotic' }, { id: 'chiron', n: 'Bugatti Chiron', p: 400000, max: 50, acc: 26, col: '#3fa9f0', body: 'chiron', at: 'exotic' },
  { id: 'sport', n: 'Ford Mustang', p: 26000, max: 38, acc: 18, col: '#e5453a', body: 'mustang', at: 'route66' }, { id: 'f150', n: 'Ford F-150', p: 24000, max: 32, acc: 14, col: '#3f6fc4', body: 'f150', at: 'route66' }, { id: 'bronco', n: 'Ford Bronco', p: 27000, max: 31, acc: 14, col: '#ff9a3f', body: 'bronco', at: 'route66' }, { id: 'charger', n: 'Dodge Charger', p: 32000, max: 40, acc: 19, col: '#7a4be0', body: 'charger', at: 'route66' }, { id: 'challenger', n: 'Dodge Challenger', p: 35000, max: 40, acc: 19, col: '#ff7a1f', body: 'challenger', at: 'route66' }, { id: 'corvette', n: 'Chevrolet Corvette', p: 68000, max: 44, acc: 22, col: '#ffcf3f', body: 'corvette', at: 'route66' }, { id: 'wrangler', n: 'Jeep Wrangler', p: 22000, max: 30, acc: 13, col: '#6c8f3f', body: 'wrangler', at: 'route66' }
];
const FURNITURE = [
  { id: 'rug', n: 'Big Round Rug', i: '🟠', p: 90, fun: 2 }, { id: 'lamp', n: 'Reading Lamp', i: '💡', p: 120, fun: 2 }, { id: 'plants', n: 'Indoor Jungle', i: '🪴', p: 160, fun: 3 }, { id: 'shelf', n: 'Bookshelf', i: '📚', p: 260, fun: 3 },
  { id: 'art', n: 'Gallery Wall', i: '🖼️', p: 420, fun: 4 }, { id: 'tv', n: 'Wall Screen', i: '📺', p: 700, fun: 6 }, { id: 'arcade', n: 'Arcade Cabinet', i: '🕹️', p: 1200, fun: 8 }, { id: 'piano', n: 'Grand Piano', i: '🎹', p: 3600, fun: 12 }
];
const SKINS = ['#ffdcc2', '#f6c39c', '#e0a277', '#b9784f', '#8a5537', '#5f3a28'], HAIRS = ['#2b2230', '#5b3524', '#a5622f', '#e8b84e', '#d9532f', '#b9b6c6', '#5b7be0', '#e0679e'];
const FIRST = 'Maya Theo Priya Omar Luna Felix Nadia Jonah Ines Kofi Ruby Mateo Wren Dax Yuki Otis Zara Hugo Amara Finn Leila Bruno Juno Silas Tessa Rafi Coral Emeka Poppy Anton Mina Jasper Noor Cleo Ivo Sadie Arlo Freya Kenji Dalia Milo Greta Tariq Elsie Boaz Nia Quinn Sora Petra Gus Hana Levi Opal Ravi Skye Tomas Vera Will Xenia Yara Zeke Abby Cyrus Dot Ezra Flora Gio Hattie Idris June Kai Lottie Manny Nell Oskar Pia Remy Suki Tobias Uma Vince Willa Zane Anya Basil Cora Dev Etta Flynn Gemma Hank Isla Jules Kira Leon Mabel Nico Olive Pavel Rosa Sven Thea'.split(' ');
const LAST = 'Alder Brooks Castillo Dunn Ellery Fontaine Gupta Hale Ito Jensen Kaur Lowell Mbeki Novak Okafor Park Quill Reyes Stone Tran Umber Voss Wilde Young Zamora'.split(' ');
const TRAITS = {
  cheerful: { chat: ['What a day! I counted three dogs before breakfast.', 'I waved at the bus driver and the whole bus waved back.', 'You have a good walk. Confident. I like it.'], joke: .85, comp: .8 },
  shy: { chat: ['Oh! Hi. I was just… looking at the clouds.', 'I like the library side of town. It is quieter.', 'Sorry, I never know how to start these. You did it well.'], joke: .5, comp: .55 },
  ambitious: { chat: ['I have a five-year plan. Ask me about year three.', 'Show up early, learn the names, and doors open here.', 'City Hall is only five promotions away from anywhere.'], joke: .4, comp: .8 },
  grumpy: { chat: ['Hmph. The pigeons are organized now. Mark my words.', 'The traffic lights and I are not on speaking terms.', 'You again. Fine. It is not the worst thing.'], joke: .45, comp: .35 },
  dreamy: { chat: ['Have you seen the water at sunset? It looks painted.', 'I think every window up there has a story in it.', 'Some nights I walk to the pier just to hear it.'], joke: .6, comp: .75 },
  curious: { chat: ['Did you know City Hall is the oldest building here?', 'What do you think is inside all those offices?', 'I am trying every shop on this street, one by one.'], joke: .7, comp: .6 }
};
// Residents' own goals. They make progress every day, with or without you.
const GOALS = [
  { id: 'home', t: 'save up for a place in the suburbs', w: ['property listings', 'Keystone Realty'], done: n => `${n} moved into a new place in the suburbs.` },
  { id: 'promo', t: 'get promoted at work', job: true, done: n => `${n} earned a promotion.` },
  { id: 'fit', t: 'run the full loop of the city', done: n => `${n} finished a full run around the city.` },
  { id: 'art', t: 'paint a mural for the park', done: n => `${n} finished a mural for the park.` },
  { id: 'learn', t: 'finish a degree at Maple University', done: n => `${n} graduated from Maple University.` },
  { id: 'friends', t: 'make five new friends', done: n => `${n} threw a street party and everybody came.` },
  { id: 'cook', t: 'perfect a secret chili recipe', done: n => `${n} won the Maple Bay chili cook-off.` },
  { id: 'car', t: 'buy a shiny new car', done: n => `${n} drove a new car home from Zoom Motors.` }
];
const JOKES = ['Why did the bank teller get dizzy? Too many quarter turns.', 'I asked the baker for a raise. They said it takes yeast a while.', 'My car and I broke up. It was exhausting.', 'The jeweler told me a secret. It was a real gem.', 'I would tell you a construction joke, but I am still working on it.'];
const TIERS = [[0, 'Newcomer'], [100, 'Neighbor'], [220, 'Regular'], [380, 'Local Favorite'], [560, 'Pillar of the City'], [760, 'City Legend']];
const INTERVIEW = {
  smarts: [['A customer brings you a problem you cannot solve. What do you do?', ['Find somebody who can, and learn how they did it', 'Guess confidently', 'Go on break'], 0], ['Two tasks are due at noon. You have time for one.', ['Do neither', 'Tell your lead early and do the more important one', 'Do both badly'], 1]],
  charm: [['A customer is upset about a mistake you did not make.', ['Tell them it was not you', 'Hide behind the plant', 'Apologize, fix it, and thank them for saying so'], 2], ['A coworker takes credit for your idea.', ['Talk to them privately about it', 'Start a feud', 'Never have ideas again'], 0]],
  fitness: [['It is the last hour of a long shift and a rush comes in.', ['Slow down so they leave', 'Dig in and help the team through it', 'Lock the door'], 1], ['You see a spill near the entrance.', ['Step over it', 'Take a photo', 'Clean it up before somebody slips'], 2]]
};
