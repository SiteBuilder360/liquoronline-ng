const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const { ClientTestimonial } = require('./models');

// Load environment variables
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
dotenv.config({ path: path.resolve(__dirname, envFile) });

// Fallback to default .env if specific file not found
if (!process.env.MONGODB_URI) {
  console.log(`Environment file ${envFile} not found or missing MONGODB_URI, falling back to default .env`);
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}

// Testimonial data to seed
const testimonials = [
  {
    name: 'Darrell Forbes',
    quote: 'Liquor Online updated our full database and products to perfectly sync with LiquorConnect, BDL, and all other major distributors. They saved us months or work!',
    image: 'https://ext.same-assets.com/1701767421/DF.jpg',
    rating: 4,
    order: 0,
    active: true
  },
  {
    name: 'Lyndsey Kletchco',
    quote: 'Liquor Online has saved us thousands of dollars by keeping our store inventory and POS systems all up to date with real-time data every week .. highly recommended !!',
    image: 'https://ext.same-assets.com/1701767421/LK.jpg',
    rating: 4,
    order: 1,
    active: true
  },
  {
    name: 'Frank Sommers',
    quote: 'We were never able to have our order desk, warehouse, shipping and product SKU\'s, names and labels to all match until Liquor Online came to the rescue .. now we can update all LTO\'s, discontinued, new items and new products automatically in minutes.',
    image: 'https://ext.same-assets.com/1701767421/FS.jpg',
    rating: 4,
    order: 2,
    active: true
  },
  {
    name: 'Ted Houston',
    quote: 'The best online liquor store in Alberta! I\'ve been using them for years and they never disappoint.',
    image: 'https://ext.same-assets.com/1701767421/TH.jpg',
    rating: 4,
    order: 3,
    active: true
  }
];

async function seedTestimonials() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if testimonials already exist
    const count = await ClientTestimonial.countDocuments();
    if (count > 0) {
      console.log(`There are already ${count} client testimonials in the database.`);
      const shouldProceed = process.argv.includes('--force');
      
      if (!shouldProceed) {
        console.log('Skipping seeding. Use --force flag to override.');
        process.exit(0);
      } else {
        console.log('Force flag detected. Clearing existing client testimonials...');
        await ClientTestimonial.deleteMany({});
      }
    }

    // Insert testimonials
    const result = await ClientTestimonial.insertMany(testimonials);
    console.log(`Successfully seeded ${result.length} client testimonials!`);

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding client testimonials:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTestimonials(); 