const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Brand = require('./models/Brand');

// Load environment variables
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
dotenv.config({ path: path.resolve(__dirname, envFile) });

// Fallback to default .env if specific file not found
if (!process.env.MONGODB_URI) {
  console.log(`Environment file ${envFile} not found or missing MONGODB_URI, falling back to default .env`);
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}

// Brand data to seed
const brands = [
  {
    name: 'Budweiser',
    image: 'https://ext.same-assets.com/1701767421/budweiser.png',
    order: 0,
    active: true
  },
  {
    name: 'Stella Artois',
    image: 'https://ext.same-assets.com/1701767421/stella.png',
    order: 1,
    active: true
  },
  {
    name: 'Jack Daniels',
    image: 'https://ext.same-assets.com/1701767421/jack-daniels.png',
    order: 2,
    active: true
  },
  {
    name: 'Macallan',
    image: 'https://ext.same-assets.com/1701767421/macallan.png',
    order: 3,
    active: true
  },
  {
    name: 'Corona',
    image: 'https://ext.same-assets.com/1701767421/corona.png',
    order: 4,
    active: true
  },
  {
    name: 'Bacardi',
    image: 'https://ext.same-assets.com/1701767421/bacardi.png',
    order: 5,
    active: true
  },
  {
    name: 'Hennessy',
    image: 'https://ext.same-assets.com/1701767421/hennessy.png',
    order: 6,
    active: true
  },
  {
    name: 'Glenfiddich',
    image: 'https://ext.same-assets.com/1701767421/glenfiddich.png',
    order: 7,
    active: true
  },
  {
    name: 'Johnnie Walker',
    image: 'https://ext.same-assets.com/1701767421/johnnie-walker.png',
    order: 8,
    active: true
  },
  {
    name: 'Heineken',
    image: 'https://ext.same-assets.com/1701767421/heineken.png',
    order: 9,
    active: true
  }
];

async function seedBrands() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if brands already exist
    const count = await Brand.countDocuments();
    if (count > 0) {
      console.log(`There are already ${count} brands in the database.`);
      const shouldProceed = process.argv.includes('--force');
      
      if (!shouldProceed) {
        console.log('Skipping seeding. Use --force flag to override.');
        process.exit(0);
      } else {
        console.log('Force flag detected. Clearing existing brands...');
        await Brand.deleteMany({});
      }
    }

    // Insert brands
    const result = await Brand.insertMany(brands);
    console.log(`Successfully seeded ${result.length} brands!`);

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding brands:', error);
    process.exit(1);
  }
}

// Run the seed function
seedBrands(); 