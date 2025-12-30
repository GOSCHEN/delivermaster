const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('./config');
const {
  User,
  Restaurant,
  Zone,
  Category,
  Food,
  Addon,
  Option,
  ShopType,
  Cuisine,
  Configuration,
  Taxation,
  Tipping,
  Banner,
  Rider
} = require('./models');

const seedDatabase = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Restaurant.deleteMany({}),
      Zone.deleteMany({}),
      Category.deleteMany({}),
      Food.deleteMany({}),
      Addon.deleteMany({}),
      Option.deleteMany({}),
      ShopType.deleteMany({}),
      Cuisine.deleteMany({}),
      Configuration.deleteMany({}),
      Taxation.deleteMany({}),
      Tipping.deleteMany({}),
      Banner.deleteMany({}),
      Rider.deleteMany({})
    ]);

    // Create admin user
    console.log('Creating admin user...');
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@enatega.com',
      password: adminPassword,
      phone: '+1234567890',
      userType: 'ADMIN',
      emailIsVerified: true,
      phoneIsVerified: true
    });

    // Create vendor user
    console.log('Creating vendor user...');
    const vendorPassword = await bcrypt.hash('vendor123', 12);
    const vendor = await User.create({
      name: 'Vendor User',
      email: 'vendor@enatega.com',
      password: vendorPassword,
      phone: '+1234567891',
      userType: 'VENDOR',
      emailIsVerified: true,
      phoneIsVerified: true
    });

    // Create test customer
    console.log('Creating test customer...');
    const customerPassword = await bcrypt.hash('customer123', 12);
    const customer = await User.create({
      name: 'Test Customer',
      email: 'customer@enatega.com',
      password: customerPassword,
      phone: '+1234567892',
      userType: 'USER',
      emailIsVerified: true,
      phoneIsVerified: true,
      addresses: [{
        label: 'Home',
        deliveryAddress: '123 Main Street, New York, NY 10001',
        details: 'Apt 4B',
        location: {
          type: 'Point',
          coordinates: [-73.935242, 40.730610]
        },
        selected: true
      }]
    });

    // Create shop types
    console.log('Creating shop types...');
    const shopTypes = await ShopType.create([
      { title: 'Restaurant', description: 'Food delivery from restaurants', image: 'https://via.placeholder.com/150' },
      { title: 'Grocery', description: 'Grocery delivery', image: 'https://via.placeholder.com/150' },
      { title: 'Pharmacy', description: 'Medicine delivery', image: 'https://via.placeholder.com/150' },
      { title: 'Parcel', description: 'Parcel delivery service', image: 'https://via.placeholder.com/150' },
      { title: 'Home Services', description: 'Home services booking', image: 'https://via.placeholder.com/150' }
    ]);

    // Create cuisines
    console.log('Creating cuisines...');
    const cuisines = await Cuisine.create([
      { name: 'Italian', description: 'Italian cuisine', shopType: shopTypes[0]._id },
      { name: 'Chinese', description: 'Chinese cuisine', shopType: shopTypes[0]._id },
      { name: 'Indian', description: 'Indian cuisine', shopType: shopTypes[0]._id },
      { name: 'Mexican', description: 'Mexican cuisine', shopType: shopTypes[0]._id },
      { name: 'American', description: 'American cuisine', shopType: shopTypes[0]._id },
      { name: 'Japanese', description: 'Japanese cuisine', shopType: shopTypes[0]._id }
    ]);

    // Create zone
    console.log('Creating delivery zone...');
    const zone = await Zone.create({
      title: 'Downtown',
      description: 'Downtown delivery zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [-74.0, 40.7],
          [-73.9, 40.7],
          [-73.9, 40.8],
          [-74.0, 40.8],
          [-74.0, 40.7]
        ]]
      }
    });

    // Create restaurant
    console.log('Creating sample restaurant...');
    const restaurantPassword = await bcrypt.hash('restaurant123', 12);
    const restaurant = await Restaurant.create({
      name: 'Pizza Palace',
      slug: 'pizza-palace',
      image: 'https://via.placeholder.com/300',
      logo: 'https://via.placeholder.com/100',
      address: '456 Food Street, New York, NY 10002',
      location: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      deliveryBounds: {
        type: 'Polygon',
        coordinates: [[
          [-74.0, 40.7],
          [-73.9, 40.7],
          [-73.9, 40.8],
          [-74.0, 40.8],
          [-74.0, 40.7]
        ]]
      },
      username: 'pizzapalace',
      password: restaurantPassword,
      owner: vendor._id,
      zone: zone._id,
      shopType: shopTypes[0]._id,
      cuisines: [cuisines[0]._id, cuisines[4]._id],
      minimumOrder: 10,
      deliveryTime: 30,
      tax: 8.5,
      commissionRate: 15,
      openingTimes: [
        { day: 'MONDAY', times: [{ startTime: '09:00', endTime: '22:00' }] },
        { day: 'TUESDAY', times: [{ startTime: '09:00', endTime: '22:00' }] },
        { day: 'WEDNESDAY', times: [{ startTime: '09:00', endTime: '22:00' }] },
        { day: 'THURSDAY', times: [{ startTime: '09:00', endTime: '22:00' }] },
        { day: 'FRIDAY', times: [{ startTime: '09:00', endTime: '23:00' }] },
        { day: 'SATURDAY', times: [{ startTime: '10:00', endTime: '23:00' }] },
        { day: 'SUNDAY', times: [{ startTime: '10:00', endTime: '21:00' }] }
      ]
    });

    // Create options
    console.log('Creating options...');
    const options = await Option.create([
      { title: 'Small', price: 0, restaurant: restaurant._id },
      { title: 'Medium', price: 2, restaurant: restaurant._id },
      { title: 'Large', price: 4, restaurant: restaurant._id },
      { title: 'Extra Cheese', price: 1.5, restaurant: restaurant._id },
      { title: 'Pepperoni', price: 2, restaurant: restaurant._id },
      { title: 'Mushrooms', price: 1, restaurant: restaurant._id },
      { title: 'Olives', price: 1, restaurant: restaurant._id }
    ]);

    // Create addons
    console.log('Creating addons...');
    const addons = await Addon.create([
      {
        title: 'Size',
        description: 'Choose your size',
        restaurant: restaurant._id,
        options: [options[0]._id, options[1]._id, options[2]._id],
        quantityMinimum: 1,
        quantityMaximum: 1
      },
      {
        title: 'Extra Toppings',
        description: 'Add extra toppings',
        restaurant: restaurant._id,
        options: [options[3]._id, options[4]._id, options[5]._id, options[6]._id],
        quantityMinimum: 0,
        quantityMaximum: 4
      }
    ]);

    // Create categories
    console.log('Creating categories...');
    const categories = await Category.create([
      { title: 'Pizzas', description: 'Delicious pizzas', restaurant: restaurant._id },
      { title: 'Pasta', description: 'Fresh pasta dishes', restaurant: restaurant._id },
      { title: 'Salads', description: 'Fresh salads', restaurant: restaurant._id },
      { title: 'Drinks', description: 'Beverages', restaurant: restaurant._id }
    ]);

    // Create foods
    console.log('Creating food items...');
    const foods = await Food.create([
      {
        title: 'Margherita Pizza',
        description: 'Classic tomato sauce, mozzarella, and fresh basil',
        image: 'https://via.placeholder.com/200',
        restaurant: restaurant._id,
        category: categories[0]._id,
        variations: [
          { title: 'Regular', price: 12.99, discounted: 10.99, addons: [addons[0]._id, addons[1]._id] }
        ]
      },
      {
        title: 'Pepperoni Pizza',
        description: 'Tomato sauce, mozzarella, and pepperoni',
        image: 'https://via.placeholder.com/200',
        restaurant: restaurant._id,
        category: categories[0]._id,
        variations: [
          { title: 'Regular', price: 14.99, addons: [addons[0]._id, addons[1]._id] }
        ]
      },
      {
        title: 'Spaghetti Carbonara',
        description: 'Creamy pasta with bacon and parmesan',
        image: 'https://via.placeholder.com/200',
        restaurant: restaurant._id,
        category: categories[1]._id,
        variations: [
          { title: 'Regular', price: 13.99 }
        ]
      },
      {
        title: 'Caesar Salad',
        description: 'Romaine lettuce, croutons, parmesan, caesar dressing',
        image: 'https://via.placeholder.com/200',
        restaurant: restaurant._id,
        category: categories[2]._id,
        variations: [
          { title: 'Regular', price: 8.99 },
          { title: 'With Chicken', price: 11.99 }
        ]
      },
      {
        title: 'Coca Cola',
        description: 'Classic Coca Cola',
        image: 'https://via.placeholder.com/200',
        restaurant: restaurant._id,
        category: categories[3]._id,
        variations: [
          { title: 'Can', price: 1.99 },
          { title: 'Bottle', price: 2.99 }
        ]
      }
    ]);

    // Update categories with foods
    await Category.findByIdAndUpdate(categories[0]._id, { foods: [foods[0]._id, foods[1]._id] });
    await Category.findByIdAndUpdate(categories[1]._id, { foods: [foods[2]._id] });
    await Category.findByIdAndUpdate(categories[2]._id, { foods: [foods[3]._id] });
    await Category.findByIdAndUpdate(categories[3]._id, { foods: [foods[4]._id] });

    // Update restaurant with categories, addons, options
    await Restaurant.findByIdAndUpdate(restaurant._id, {
      categories: categories.map(c => c._id),
      addons: addons.map(a => a._id),
      options: options.map(o => o._id)
    });

    // Update vendor with restaurant
    await User.findByIdAndUpdate(vendor._id, {
      restaurants: [restaurant._id]
    });

    // Create rider
    console.log('Creating sample rider...');
    const riderPassword = await bcrypt.hash('rider123', 12);
    await Rider.create({
      name: 'John Rider',
      username: 'johnrider',
      password: riderPassword,
      phone: '+1234567893',
      zone: zone._id,
      available: true,
      location: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      }
    });

    // Create configuration
    console.log('Creating configuration...');
    await Configuration.create({
      currency: 'USD',
      currencySymbol: '$',
      deliveryRate: 2.5,
      costType: 'FIXED',
      testOtp: '123456'
    });

    // Create taxation
    console.log('Creating taxation...');
    await Taxation.create({
      taxationCharges: 8.5,
      enabled: true
    });

    // Create tipping
    console.log('Creating tipping...');
    await Tipping.create({
      tipVariations: [5, 10, 15, 20],
      enabled: true
    });

    // Create banners
    console.log('Creating banners...');
    await Banner.create([
      {
        title: 'Welcome to Enatega',
        description: 'Order your favorite food',
        image: 'https://via.placeholder.com/800x300',
        action: 'NAVIGATE',
        screen: 'HOME'
      },
      {
        title: '20% Off First Order',
        description: 'Use code FIRST20',
        image: 'https://via.placeholder.com/800x300',
        action: 'NAVIGATE',
        screen: 'PROMO'
      }
    ]);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Test Credentials:');
    console.log('================');
    console.log('Admin: admin@enatega.com / admin123');
    console.log('Vendor: vendor@enatega.com / vendor123');
    console.log('Customer: customer@enatega.com / customer123');
    console.log('Restaurant: pizzapalace / restaurant123');
    console.log('Rider: johnrider / rider123');
    console.log('Test OTP: 123456');
    console.log('');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
