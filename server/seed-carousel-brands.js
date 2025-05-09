const path = require('path');
const dotenv = require('dotenv');

// Determine which .env file to use based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';

// Load the appropriate environment file with explicit path
const result = dotenv.config({ path: path.resolve(__dirname, envFile) });

// Fallback to default .env if specific file not found
if (result.error) {
  console.log(`Environment file ${envFile} not found, falling back to default .env`);
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}

// Debug environment variables
console.log('Environment file used:', envFile);
console.log('MONGODB_URI:', process.env.MONGODB_URI);

const mongoose = require('mongoose');
const CarouselBrand = require('./models/CarouselBrand');

// Initial carousel brands data
const carouselBrands = [
  {
    name: 'Kraken',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566263464-kracken250x92u.jpg',
    order: 0,
    active: true
  },
  {
    name: 'Crown Royal',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566012731-crownroyal250x92u.jpg',
    order: 1,
    active: true
  },
  {
    name: 'Bushmills',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566064296-bushmills250x92u.jpg',
    order: 2,
    active: true
  },
  {
    name: 'Glenfiddich',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566120661-glenfiddich250x92u.jpg',
    order: 3,
    active: true
  },
  {
    name: 'Budweiser',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566207421-bud250x92u.jpg',
    order: 4,
    active: true
  },
  {
    name: 'Stella Artois',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746560982379-stella250x92u.jpg',
    order: 5,
    active: true
  },
  {
    name: 'Jack Daniels',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566324361-jackdaniels250x92u.jpg',
    order: 6,
    active: true
  },
  {
    name: 'Macallan',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566358851-macallun250x92u.jpg',
    order: 7,
    active: true
  },
  {
    name: 'Corona',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566388441-corona250x92u.jpg',
    order: 8,
    active: true
  },
  {
    name: 'Bacardi',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566417837-Bacardi250x92u.jpg',
    order: 9,
    active: true
  },
  {
    name: 'Hennessy',
    image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566456801-heineken250x92u.jpg',
    order: 10,
    active: true
  }
];

// Connect to MongoDB
async function connectDB() {
  try {
    // Use MONGODB_URI from environment, or fall back to a default for local development
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/liquor-online';
    console.log('Attempting to connect to MongoDB with URI:', uri);

    await mongoose.connect(uri);
    console.log('MongoDB connected successfully');
    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
}

// Seed carousel brands
async function seedCarouselBrands() {
  try {
    await connectDB();
    
    // Check if carousel brands already exist
    const count = await CarouselBrand.countDocuments();
    
    if (count > 0 && !process.argv.includes('--force')) {
      console.log(`There are already ${count} carousel brands in the database.`);
      console.log('Use --force flag to clear existing carousel brands and reseed.');
      process.exit(0);
    }
    
    // Clear existing carousel brands if --force flag is used
    if (process.argv.includes('--force')) {
      console.log('Force flag detected. Clearing existing carousel brands...');
      await CarouselBrand.deleteMany({});
      console.log('Existing carousel brands cleared.');
    }
    
    // Insert carousel brands
    const result = await CarouselBrand.insertMany(carouselBrands);
    console.log(`Successfully seeded ${result.length} carousel brands!`);
    
    // Close connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding carousel brands:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

// Run the seed function
seedCarouselBrands(); 