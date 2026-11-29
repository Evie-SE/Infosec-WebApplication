import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./model/userModel.js";
import Product from "./model/productModel.js";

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

  console.log(`Profiles added: ${profilesAdded}; products assigned to staff: ${postersAssigned}`);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
