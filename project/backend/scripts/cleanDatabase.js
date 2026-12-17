require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const cleanDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secure_docs';
    console.log('Connecting to MongoDB:', mongoUri);
    await mongoose.connect(mongoUri);

    console.log('Deleting all documents from collections...');
    const collections = ['users', 'documents', 'activitylogs'];
    for (const colName of collections) {
      const result = await mongoose.connection.db.collection(colName).deleteMany({});
      console.log(`Cleared collection "${colName}": deleted ${result.deletedCount} items.`);
    }

    // Clean uploads directory
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (fs.existsSync(uploadsDir)) {
      const items = fs.readdirSync(uploadsDir);
      for (const item of items) {
        if (item === '.gitkeep') continue;
        const fullPath = path.join(uploadsDir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          fs.rmSync(fullPath, { recursive: true, force: true });
          console.log(`Deleted folder: uploads/${item}`);
        } else {
          fs.unlinkSync(fullPath);
          console.log(`Deleted file: uploads/${item}`);
        }
      }
    }

    console.log('Database and uploaded files successfully cleaned.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error cleaning database:', err);
    process.exit(1);
  }
};

cleanDatabase();
