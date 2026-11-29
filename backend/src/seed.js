const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const config = require('./config');
const { connectDB } = require('./db');
const Car = require('./models/Car');
const User = require('./models/User');

const SAMPLE_CARS = [
  { brand: 'Tesla', model: 'Model 3', year: 2025, category: 'Electric', pricePerDay: 79, seats: 5, doors: 4, transmission: 'Auto', fuel: 'Electric', color: '#c9d1d9', description: 'Long-range electric sedan with a large touchscreen and driver assistance.' },
  { brand: 'BMW', model: 'X5', year: 2025, category: 'SUV', pricePerDay: 110, seats: 5, doors: 4, transmission: 'Auto', fuel: 'Diesel', color: '#2b3440', description: 'Comfortable and powerful SUV, well suited to long road trips.' },
  { brand: 'Ford', model: 'Mustang', year: 2024, category: 'Sports', pricePerDay: 99, seats: 4, doors: 2, transmission: 'Auto', fuel: 'Petrol', color: '#b3323b', description: 'Classic muscle car with a V8 engine and strong road presence.' },
  { brand: 'Mercedes', model: 'C-Class', year: 2025, category: 'Luxury', pricePerDay: 95, seats: 5, doors: 4, transmission: 'Auto', fuel: 'Petrol', color: '#3a3f47', description: 'Refined luxury sedan with a premium interior.' },
  { brand: 'Toyota', model: 'Corolla Hybrid', year: 2024, category: 'Economy', pricePerDay: 45, seats: 5, doors: 4, transmission: 'Auto', fuel: 'Hybrid', color: '#8fa3b8', description: 'Fuel-efficient hybrid, ideal for city driving and budget trips.' },
  { brand: 'Mercedes', model: 'Sprinter', year: 2024, category: 'Van', pricePerDay: 140, seats: 9, doors: 4, transmission: 'Manual', fuel: 'Diesel', color: '#e5e7eb', description: 'Nine-seat van for groups, luggage and airport transfers.' },
];

async function seed() {
  await connectDB(config.mongoUrl);

  if (config.adminEmail && config.adminPassword) {
    const exists = await User.exists({ email: config.adminEmail.toLowerCase() });
    if (exists) {
      console.log('Admin already exists, skipping');
    } else {
      await User.create({
        name: 'Roadify Admin',
        email: config.adminEmail,
        role: 'admin',
        passwordHash: await bcrypt.hash(config.adminPassword, 10),
      });
      console.log(`Admin created: ${config.adminEmail}`);
    }
  } else {
    console.warn('ADMIN_EMAIL and ADMIN_PASSWORD are not set: no admin created');
  }

  if ((await Car.countDocuments()) === 0) {
    await Car.insertMany(SAMPLE_CARS);
    console.log(`${SAMPLE_CARS.length} sample cars inserted`);
  } else {
    console.log('Cars already present, skipping');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
