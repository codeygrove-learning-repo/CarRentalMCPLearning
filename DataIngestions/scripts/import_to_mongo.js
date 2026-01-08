// Script to import all JSON sample documents into MongoDB
// Each file is imported into a collection named after the file (e.g., cars.json -> cars)

const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const mongoUrl = 'mongodb://localhost:27017';
const dbName = 'city-hop';
const sampleDir = path.join(__dirname, '../SampleDocuments');

const files = [
  'cars.json',
  'drivers.json',
  'parking-locations.json',
  'rental-bookings.json',
  'rental-sessions.json'
];

async function importFiles() {
  const client = new MongoClient(mongoUrl);
  try {
    await client.connect();
    const db = client.db(dbName);
    for (const file of files) {
      const filePath = path.join(sampleDir, file);
      if (!fs.existsSync(filePath)) {
        console.log(`File not found: ${file}`);
        continue;
      }
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const collectionName = path.basename(file, '.json');
      const collection = db.collection(collectionName);
      // Remove all existing documents in the collection
      await collection.deleteMany({});
      // Insert new documents
      if (Array.isArray(data)) {
        await collection.insertMany(data);
        console.log(`Imported ${data.length} documents into ${collectionName}`);
      } else {
        await collection.insertOne(data);
        console.log(`Imported 1 document into ${collectionName}`);
      }
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
  }
}

importFiles();
