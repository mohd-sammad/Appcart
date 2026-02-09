
require('dotenv').config();
const mongoose = require('mongoose');
const Item = require('./models/Item');

const sampleItems = [
  {
    name: 'Laptop',
    price: 999.99,
    description: 'High-performance laptop with 16GB RAM'
  },
  {
    name: 'Smartphone',
    price: 699.99,
    description: 'Latest model smartphone with 5G'
  },
  {
    name: 'Wireless Headphones',
    price: 149.99,
    description: 'Noise-cancelling wireless headphones'
  },
  {
    name: 'Smart Watch',
    price: 299.99,
    description: 'Fitness tracking smart watch'
  },
  {
    name: 'Tablet',
    price: 499.99,
    description: '10-inch tablet with stylus support'
  },
  {
    name: 'Wireless Mouse',
    price: 29.99,
    description: 'Ergonomic wireless mouse'
  },
  {
    name: 'Mechanical Keyboard',
    price: 89.99,
    description: 'RGB mechanical gaming keyboard'
  },
  {
    name: 'USB-C Hub',
    price: 49.99,
    description: '7-in-1 USB-C hub with multiple ports'
  },
  {
    name: 'Webcam',
    price: 79.99,
    description: '1080p HD webcam with microphone'
  },
  {
    name: 'External SSD',
    price: 119.99,
    description: '1TB portable external SSD'
  },
  {
    name: 'Monitor',
    price: 249.99,
    description: '27-inch 4K monitor'
  },
  {
    name: 'Gaming Chair',
    price: 199.99,
    description: 'Ergonomic gaming chair with lumbar support'
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing items
    await Item.deleteMany({});
    console.log('Cleared existing items');

    // Insert sample items
    const items = await Item.insertMany(sampleItems);
    console.log(`Inserted ${items.length} sample items`);

    console.log('\nSample items:');
    items.forEach(item => {
      console.log(`- ${item.name}: $${item.price}`);
    });

    mongoose.connection.close();
    console.log('\nDatabase seeding completed!');
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
}

seedDatabase();
