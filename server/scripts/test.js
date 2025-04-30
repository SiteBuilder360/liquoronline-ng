const { MongoClient, ObjectId } = require('mongodb');

async function main() {
  // Connection URL
  const url = 'mongodb://admin:heTeiciex2aiph3dahxowoh5Ieteeh@plesk1.hosting360.ca:27020/';
  const client = new MongoClient(url);

  try {
    // Connect to MongoDB
    await client.connect();
    console.log('Connected to MongoDB');
    
    // Get database (the database name isn't specified in your connection string, 
    // you might need to adjust this)
    const db = client.db();
    
    // Delete all existing admin documents
    const deleteResult = await db.collection('admins').deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} documents from admins collection`);
    
    // Create new admin document
    const newAdmin = {
      _id: new ObjectId("67e7bd98aeb63323fb040c2b"),
      username: "sameer",
      email: "sameerh64h@gmail.com",
      password: "$argon2id$v=19$m=15360,t=3,p=2$cQIS+8Mzv8jB/dmmNrOY7A$GuVguQtNot69zyVFBjcQG7l7PzLk1AXtTRPthlU/eMc",
      isActive: true,
      lastLogin: new Date("2025-04-30T16:46:39.040Z"),
      createdAt: new Date("2025-03-29T09:30:00.376Z"),
      updatedAt: new Date("2025-04-30T16:46:39.042Z"),
      __v: 1,
      resetPasswordExpires: new Date("2025-04-08T15:37:51.011Z"),
      resetPasswordToken: "8f28c9ccf7b44004fd3c58273ddc60622e834a2c",
      resetCode: null,
      resetCodeExpires: null,
      customPermissions: [],
      twoFactorEnabled: false,
      twoFactorVerified: false,
      twoFactorCode: null,
      twoFactorCodeExpires: null,
      totpEnabled: true,
      twoFactorMethod: "authenticator",
      totpSecret: "OBSTK42UKF2HQQCIKVFXURZIIBBCS6JK"
    };
    
    // Insert the new admin
    const insertResult = await db.collection('admins').insertOne(newAdmin);
    console.log('New admin inserted with ID:', insertResult.insertedId);
    
  } finally {
    // Close the connection
    await client.close();
    console.log('MongoDB connection closed');
  }
}

main().catch(console.error);