import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./model/userModel.js";
import Product from "./model/productModel.js";
import Order from "./model/orderModel.js";

dotenv.config();

async function seed() {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is not set in server/.env");
  }

  await mongoose.connect(process.env.MONGO_URL);

  let profilesAdded = 0;
  for (const user of await User.find()) {
    if (user.profile?.avatarUrl) continue;
    await user.save();
    profilesAdded += 1;
  }

  const staff = await User.find({ role: "staff" }).select("_id");
  if (!staff.length) {
    throw new Error("No users with the staff role found; create staff users first.");
  }

  let postersAssigned = 0;
  const products = await Product.find().sort({ createdAt: 1 });
  for (const product of products) {
    if (product.postedBy) continue;
    product.postedBy = staff[postersAssigned % staff.length]._id;
    await product.save();
    postersAssigned += 1;
  }

  let ordersSeeded = 0;
  const existing2026 = await Order.countDocuments({
    createdAt: { $gte: new Date('2026-01-01T00:00:00.000Z'), $lt: new Date('2027-01-01T00:00:00.000Z') },
  });
  if (existing2026 === 0) {
    const customers = await User.find().select('_id');
    if (!customers.length) throw new Error('No users found; create users before seeding orders.');
    if (!products.length) throw new Error('No products found; create products before seeding orders.');

    const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Delivered', 'Cancelled'];
    const orderDocs = [];
    for (let month = 0; month < 12; month += 1) {
      for (let i = 0; i < 4; i += 1) {
        const itemCount = (i % 2) + 1;
        const items = Array.from({ length: itemCount }, (_, itemIndex) => {
          const product = products[(month * 3 + i + itemIndex) % products.length];
          const quantity = ((month + i + itemIndex) % 3) + 1;
          const priceAtPurchase = Number(product.price) || 0;
          return { product: product._id, quantity, priceAtPurchase };
        });
        const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.priceAtPurchase, 0);
        const day = Math.min(28, 2 + i * 7);
        orderDocs.push({
          customer: customers[(month + i) % customers.length]._id,
          items,
          totalAmount,
          status: statuses[(month + i) % statuses.length],
          createdAt: new Date(Date.UTC(2026, month, day, 12, 0, 0)),
          updatedAt: new Date(Date.UTC(2026, month, day, 12, 0, 0)),
        });
      }
    }
    await Order.insertMany(orderDocs);
    ordersSeeded = orderDocs.length;
  }

  console.log(
    `Profiles added: ${profilesAdded}; products assigned to staff: ${postersAssigned}; 2026 orders seeded: ${ordersSeeded}`,
  );
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
