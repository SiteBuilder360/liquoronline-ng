/**
 * Seed Basic Products Script
 * 
 * This script seeds a small set of products into the MongoDB database.
 * Use this to quickly populate the database with test data.
 */
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');

// Sample products to seed
const sampleProducts = [
  {
    id: "1",
    sku: "SKU-1-123",
    name: "Glenlivet 12",
    category: "Whisky",
    brand: "Glenlivet",
    country: "Scotland",
    type: "Single Malt",
    description: "Rich, complex aroma and smooth taste. Sweet, creamy, fruity flavor with flowery notes.",
    post_excerpt: "The Glenlivet 12 Year Old is a timeless classic that's smooth and balanced. A great introduction to single malt scotch.",
    price: 74.99,
    regular_price: 74.99,
    image: "https://ext.same-assets.com/1701767421/458812689.png",
    images: "https://ext.same-assets.com/1701767421/458812689.png",
    isHot: true,
    isRecommended: true,
    isTrending: true,
    alcohol: "40%",
    size: "750ml",
    weight: "3 LB",
    stock: 10,
    stock_status: "instock",
    visibility: "visible",
    post_status: "publish",
    comment_status: "open"
  },
  {
    id: "2",
    sku: "SKU-2-123",
    name: "Grey Goose Vodka",
    category: "Spirits",
    brand: "Grey Goose",
    country: "France",
    type: "Vodka",
    description: "Created with the finest French ingredients, Grey Goose is a premium vodka with a smooth, exceptional taste.",
    post_excerpt: "Premium vodka with a smooth taste, perfect for cocktails or on the rocks.",
    price: 45.99,
    regular_price: 45.99,
    image: "https://ext.same-assets.com/0/2637691418.svg",
    images: "https://ext.same-assets.com/0/2637691418.svg",
    isHot: false,
    isRecommended: false,
    isTrending: false,
    alcohol: "40%",
    size: "750ml",
    weight: "3 LB",
    stock: 15,
    stock_status: "instock",
    visibility: "visible",
    post_status: "publish",
    comment_status: "open"
  },
  {
    id: "3",
    sku: "SKU-3-123",
    name: "Macallan Rare Cask",
    category: "Whisky",
    brand: "The Macallan",
    country: "Scotland",
    type: "Single Malt",
    description: "Drawn from the broadest spectrum of casks, showcasing the diversity of oak types that The Macallan uses.",
    post_excerpt: "A sophisticated single malt with notes of dried fruits, ginger and toffee with a rich oak finish.",
    price: 299.99,
    regular_price: 299.99,
    image: "https://ext.same-assets.com/1701767421/2633843034.png",
    images: "https://ext.same-assets.com/1701767421/2633843034.png",
    isHot: true,
    isRecommended: true,
    isTrending: true,
    alcohol: "43%",
    size: "750ml",
    weight: "3 LB",
    stock: 5,
    stock_status: "instock",
    visibility: "visible",
    post_status: "publish",
    comment_status: "open"
  },
  {
    id: "4",
    sku: "SKU-4-123",
    name: "Hendrick's Gin",
    category: "Spirits",
    brand: "Hendrick's",
    country: "Scotland",
    type: "Gin",
    description: "A most unusual gin infused with rose and cucumber, offering a delightfully floral aroma with a crisp finish.",
    post_excerpt: "An unusual gin infused with rose and cucumber. Perfect for gin and tonics.",
    price: 39.99,
    regular_price: 39.99,
    image: "https://ext.same-assets.com/1701767421/3124449398.gif",
    images: "https://ext.same-assets.com/1701767421/3124449398.gif",
    isHot: false,
    isRecommended: true,
    isTrending: false,
    alcohol: "44%",
    size: "750ml",
    weight: "3 LB",
    stock: 12,
    stock_status: "instock",
    visibility: "visible",
    post_status: "publish",
    comment_status: "open"
  },
  {
    id: "5",
    sku: "SKU-5-123",
    name: "Don Julio 1942 Tequila",
    category: "Spirits",
    brand: "Don Julio",
    country: "Mexico",
    type: "Tequila",
    description: "A luxurious añejo tequila aged for a minimum of two and a half years. Rich caramel and chocolate notes.",
    post_excerpt: "Premium añejo tequila with rich caramel and chocolate notes. A true sipping tequila.",
    price: 199.99,
    regular_price: 199.99,
    image: "https://orders.demo.liquoronline.ca/wp-content/uploads/2023/09/820584-1-300x300.jpg",
    images: "https://orders.demo.liquoronline.ca/wp-content/uploads/2023/09/820584-1-300x300.jpg",
    isHot: true,
    isRecommended: true,
    isTrending: true,
    alcohol: "40%",
    size: "750ml",
    weight: "3 LB",
    stock: 8,
    stock_status: "instock",
    visibility: "visible",
    post_status: "publish",
    comment_status: "open"
  }
];

async function seedBasicProducts() {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log('Connected to MongoDB');

    // Check if there are existing products
    const existingProductCount = await Product.countDocuments();
    console.log(`Found ${existingProductCount} existing products in the database`);

    if (existingProductCount > 0) {
      console.log('Warning: This will replace all existing products in the database.');
      console.log('Auto-proceeding with import...');
      
      // Clear existing products
      await Product.deleteMany({});
      console.log('Cleared existing products from the database');
    }

    // Insert sample products into the database
    const result = await Product.insertMany(sampleProducts);
    
    console.log(`Successfully imported ${result.length} products to MongoDB`);
    
  } catch (error) {
    console.error('Error seeding products:', error);
  } finally {
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
seedBasicProducts(); 