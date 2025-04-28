const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const { PopularCategory } = require('./models');

// Load environment variables
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
dotenv.config({ path: path.resolve(__dirname, envFile) });

// Fallback to default .env if specific file not found
if (!process.env.MONGODB_URI) {
  console.log(`Environment file ${envFile} not found or missing MONGODB_URI, falling back to default .env`);
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}

// Category data to seed
const categories = [
  {
    name: 'COGNAC',
    image: 'https://ext.same-assets.com/1701767421/cognac.jpg',
    link: '/shop',
    order: 0,
    active: true
  },
  {
    name: 'TEQUILA',
    image: 'https://ext.same-assets.com/1701767421/tequila.jpg',
    link: '/shop',
    order: 1,
    active: true
  },
  {
    name: 'RUM',
    image: 'https://ext.same-assets.com/1701767421/rum.jpg',
    link: '/shop',
    order: 2,
    active: true
  },
  {
    name: 'BEER',
    image: 'https://ext.same-assets.com/1701767421/beercat1.jpg',
    link: '/shop',
    order: 3,
    active: true
  },
  {
    name: 'RED WINE',
    image: 'https://ext.same-assets.com/1701767421/redwine.jpg',
    link: '/shop',
    order: 4,
    active: true
  }
];

async function seedCategories() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if categories already exist
    const count = await PopularCategory.countDocuments();
    if (count > 0) {
      console.log(`There are already ${count} categories in the database.`);
      const shouldProceed = process.argv.includes('--force');
      
      if (!shouldProceed) {
        console.log('Skipping seeding. Use --force flag to override.');
        process.exit(0);
      } else {
        console.log('Force flag detected. Clearing existing categories...');
        await PopularCategory.deleteMany({});
      }
    }

    // Insert categories
    const result = await PopularCategory.insertMany(categories);
    console.log(`Successfully seeded ${result.length} popular categories!`);

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding popular categories:', error);
    process.exit(1);
  }
}

// Run the seed function
seedCategories(); 