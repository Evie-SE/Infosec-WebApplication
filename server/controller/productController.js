import Product from "../model/productModel.js";
import User from "../model/userModel.js";

const POSTER_FIELDS = "username email profile";

function withDetails(query) {
  return query
    .populate("brand", "name countryOfOrigin")
    .populate("category", "name description")
    .populate("postedBy", POSTER_FIELDS);
}

async function assignPosters(products, posterId) {
  let fallbackStaff = null;
  if (!posterId) {
    fallbackStaff = await User.find({ role: "staff" }).select("_id");
  }
  let index = await Product.countDocuments({ postedBy: { $exists: true } });
  return products.map((product) => {
    if (product.postedBy) return product;
    if (posterId) return { ...product, postedBy: posterId };
    if (!fallbackStaff?.length) return product;
    return { ...product, postedBy: fallbackStaff[index++ % fallbackStaff.length]._id };
  });
}

// CREATE: Single or Bulk Product(s)
export const createProduct = async (req, res) => {
  try {
    const payloads = await assignPosters(Array.isArray(req.body) ? req.body : [req.body], req.session?.userId);

    if (Array.isArray(req.body)) {
      const savedProducts = await Product.insertMany(payloads, { runValidators: true });
      const populated = await withDetails(
        Product.find({ _id: { $in: savedProducts.map((product) => product._id) } }),
      );
      const byId = new Map(populated.map((product) => [String(product._id), product]));
      return res.status(201).json(savedProducts.map((product) => byId.get(String(product._id))));
    }

    const newProduct = new Product(payloads[0]);
    const savedProduct = await newProduct.save();
    const populatedProduct = await withDetails(Product.findById(savedProduct._id));

    res.status(201).json(populatedProduct);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

// READ (All): Get all products with brand, category and posting staff info
export const getAllProducts = async (req, res) => {
  try {
    const products = await withDetails(Product.find());

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found." });
    }
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

export const getProductByName = async (req, res) => {
  try {
    const productName = decodeURIComponent(req.params.name);
    const product = await withDetails(Product.findOne({ name: productName }));

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

// UPDATE (by Name): Update product by its name
export const updateProductByName = async (req, res) => {
  try {
    const productName = decodeURIComponent(req.params.name);
    const updatedProduct = await withDetails(
      Product.findOneAndUpdate(
        { name: productName },
        req.body,
        { new: true, runValidators: true },
      ),
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

// DELETE (by Name): Delete product by its name
export const deleteProductByName = async (req, res) => {
  try {
    const productName = decodeURIComponent(req.params.name);
    const deletedProduct = await Product.findOneAndDelete({ name: productName });
    
    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.status(200).json({ message: "Product deleted successfully." });
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};