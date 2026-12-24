const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;

export const crops = [
    { name: 'Himsagar Mango', category: 'Fruit', season: 'May to July', image: photo('1781414295513-40ad779d6e37'), description: 'Sweet, fibreless mango from the Rajshahi region, picked when the shoulder turns pale.' },
    { name: 'Bombai Lychee', category: 'Fruit', season: 'May to June', image: photo('1521123036037-6725d75de336'), description: 'Juicy lychee with thin skin and a small seed, best eaten within three days of picking.' },
    { name: 'Chinigura Rice', category: 'Rice & Grain', season: 'November to January', image: photo('1728895604559-a4e16081504e'), description: 'Small-grain aromatic rice used for polao and payesh.' },
    { name: 'Sundarbans Honey', category: 'Honey & Dairy', season: 'April to June', image: photo('1558642452-9d2a7deb7f62'), description: 'Raw honey collected by mouals from the khalisha and goran blooms.' },
    { name: 'Padma Hilsa', category: 'Fish', season: 'August to October', image: photo('1611214774777-3d997a9d0e35'), description: 'River hilsa packed on ice the same morning it is landed.' },
    { name: 'Madhupur Pineapple', category: 'Fruit', season: 'June to August', image: photo('1763221126752-d5907ba52e06'), description: 'Honey queen and giant kew pineapples from the red soil of Madhupur.' },
    { name: 'Winter Tomato', category: 'Vegetable', season: 'December to March', image: photo('1629398781739-9caec1eb9409'), description: 'Firm field tomatoes ripened on the vine.' },
    { name: 'Diamond Potato', category: 'Vegetable', season: 'January to March', image: photo('1590779033100-9f60a05a013d'), description: 'All-purpose potato that stores well for months.' },
    { name: 'Katari Bhog Rice', category: 'Rice & Grain', season: 'December to January', image: photo('1651981350249-6173caeeb660'), description: 'Slender aromatic rice from Dinajpur.' },
    { name: 'Bogura Red Chili', category: 'Spice', season: 'February to April', image: photo('1785670719039-97d931c57436'), description: 'Sun-dried red chili with deep colour and steady heat.' },
];

export const operators = [
    { name: 'Abdul Karim', email: 'karim@krishihaat.com', phone: '01712000001', district: 'Rajshahi', address: 'Charghat Bazar Road, Charghat', farmName: 'Barind Mango Growers', isVerified: true },
    { name: 'Shirin Akter', email: 'shirin@krishihaat.com', phone: '01812000002', district: 'Dinajpur', address: 'Birampur Union, Birol', farmName: 'Uttorer Sonali Krishi', isVerified: true },
    { name: 'Rafiq Mondal', email: 'rafiq@krishihaat.com', phone: '01912000003', district: 'Bhola', address: 'Char Fasson Sadar', farmName: 'Meghna Char Farmers', isVerified: false },
    { name: 'Halima Khatun', email: 'halima@krishihaat.com', phone: '01612000004', district: 'Satkhira', address: 'Munshiganj, Shyamnagar', farmName: 'Bonojibi Honey and Fish Samity', isVerified: true },
];

export const buyers = [
    { name: 'Nasir Sarkar', email: 'nasir@krishihaat.com', phone: '01711111111', district: 'Dhaka', address: 'House 14, Road 7, Dhanmondi' },
    { name: 'Nusrat Jahan', email: 'nusrat@krishihaat.com', phone: '01811111112', district: 'Chattogram', address: 'Flat 4B, Nasirabad Housing Society' },
];

export const batches = [
    { key: 'himsagar', crop: 'Himsagar Mango', operator: 0, title: 'Rajshahi Himsagar Mango, early harvest', district: 'Rajshahi', days: 45, totalKg: 2000, price: 120, min: 5, delivery: 150 },
    { key: 'lychee', crop: 'Bombai Lychee', operator: 0, title: 'Ishwardi Bombai Lychee, first picking', district: 'Pabna', days: 30, totalKg: 600, price: 260, min: 3, delivery: 130 },
    { key: 'chinigura', crop: 'Chinigura Rice', operator: 1, title: 'New-season Chinigura Rice', district: 'Dinajpur', days: 18, totalKg: 1500, price: 165, min: 5, delivery: 120 },
    { key: 'katari', crop: 'Katari Bhog Rice', operator: 1, title: 'Dinajpur Katari Bhog, husked to order', district: 'Dinajpur', days: 24, totalKg: 900, price: 150, min: 10, delivery: 160 },
    { key: 'tomato', crop: 'Winter Tomato', operator: 1, title: 'Vine-ripened Winter Tomato', district: 'Bogura', days: 12, totalKg: 800, price: 55, min: 5, delivery: 100 },
    { key: 'potato', crop: 'Diamond Potato', operator: 1, title: 'Munshiganj Diamond Potato, sack lot', district: 'Munshiganj', days: 40, totalKg: 3000, price: 32, min: 20, delivery: 200 },
    { key: 'pineapple', crop: 'Madhupur Pineapple', operator: 0, title: 'Madhupur Honey Queen Pineapple', district: 'Tangail', days: 60, totalKg: 1200, price: 70, min: 10, delivery: 180 },
    { key: 'chili', crop: 'Bogura Red Chili', operator: 1, title: 'Sun-dried Red Chili from Sariakandi', district: 'Bogura', days: 55, totalKg: 400, price: 390, min: 2, delivery: 90 },
    { key: 'amrapali', crop: 'Himsagar Mango', operator: 0, title: 'Naogaon Himsagar, orchard reserve', district: 'Naogaon', days: 50, totalKg: 150, price: 135, min: 5, delivery: 150 },
    { key: 'honeylot', crop: 'Sundarbans Honey', operator: 3, title: 'Khalisha Honey, first collection', district: 'Satkhira', days: 35, totalKg: 60, price: 1100, min: 1, delivery: 90 },
    { key: 'rice-dispatched', crop: 'Chinigura Rice', operator: 1, title: 'Aman Chinigura, November lot', district: 'Dinajpur', days: -6, totalKg: 700, price: 160, min: 5, delivery: 120, status: 'dispatched' },
    { key: 'hilsa-delivered', crop: 'Padma Hilsa', operator: 3, title: 'Chandpur Padma Hilsa, October catch', district: 'Chandpur', days: -40, totalKg: 300, price: 1350, min: 2, delivery: 220, status: 'delivered' },
    { key: 'pineapple-delivered', crop: 'Madhupur Pineapple', operator: 0, title: 'Madhupur Giant Kew, monsoon lot', district: 'Tangail', days: -90, totalKg: 500, price: 65, min: 10, delivery: 180, status: 'delivered' },
    { key: 'tomato-cancelled', crop: 'Winter Tomato', operator: 1, title: 'Early Tomato, flood-affected plot', district: 'Sirajganj', days: -10, totalKg: 500, price: 60, min: 5, delivery: 100, status: 'cancelled' },
];

export const orders = [
    { batch: 'himsagar', buyer: 0, kg: 20, card: 'BKASH-BKash' },
    { batch: 'himsagar', buyer: 1, kg: 35, card: 'VISA-Dutch Bangla' },
    { batch: 'chinigura', buyer: 0, kg: 10, card: 'NAGAD-Nagad' },
    { batch: 'lychee', buyer: 1, kg: 8, card: 'BKASH-BKash' },
    { batch: 'amrapali', buyer: 0, kg: 90, card: 'MASTER-City Bank' },
    { batch: 'amrapali', buyer: 1, kg: 60, card: 'BKASH-BKash' },
    { batch: 'honeylot', buyer: 1, kg: 60, card: 'VISA-Dutch Bangla' },
    { batch: 'rice-dispatched', buyer: 0, kg: 25, card: 'BKASH-BKash' },
    { batch: 'hilsa-delivered', buyer: 0, kg: 6, card: 'VISA-Dutch Bangla', rating: 5, review: 'Came packed in ice and the fish was firm. Worth waiting for.' },
    { batch: 'pineapple-delivered', buyer: 1, kg: 20, card: 'BKASH-BKash', rating: 4, review: 'Sweet and ripe. Two were slightly bruised but the rest were very good.' },
    { batch: 'tomato-cancelled', buyer: 0, kg: 15, card: 'NAGAD-Nagad' },
    { batch: 'potato', buyer: 0, kg: 40, failed: true },
];
