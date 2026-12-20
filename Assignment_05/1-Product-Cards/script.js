// Product Cards using the JavaScript DOM
// Every card is created from the products array – nothing is hard-coded in the HTML.

const products = [
  {
    name: "Wireless Headphones",
    category: "Electronics",
    price: 2499,
    rating: 4.5,
    description: "Over-ear Bluetooth headphones with deep bass and 30 hours of battery life.",
    image: "images/headphones.jpg"
  },
  {
    name: "Smart Watch",
    category: "Wearables",
    price: 3999,
    rating: 4.2,
    description: "Tracks steps, heart rate and sleep, with message notifications on your wrist.",
    image: "images/smart-watch.jpg"
  },
  {
    name: "Running Shoes",
    category: "Footwear",
    price: 1899,
    rating: 4,
    description: "Lightweight, breathable shoes with cushioned soles for daily runs.",
    image: "images/running-shoes.jpg"
  },
  {
    name: "Leather Backpack",
    category: "Bags",
    price: 1599,
    rating: 4.7,
    description: "Spacious backpack with a padded laptop pocket, ideal for college and travel.",
    image: "images/backpack.jpg"
  },
  {
    name: "Coffee Maker",
    category: "Home & Kitchen",
    price: 2999,
    rating: 3.8,
    description: "Brews up to 6 cups of fresh coffee with an auto shut-off feature.",
    image: "images/coffee-maker.jpg"
  },
  {
    name: "Bluetooth Speaker",
    category: "Electronics",
    price: 1299,
    rating: 4.3,
    description: "Portable, water-resistant speaker with loud, clear sound and 12-hour playback.",
    image: "images/speaker.jpg"
  }
];

// Builds a star string such as "★★★★½" from a rating like 4.5
function getStars(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
}

// Formats a number as Indian rupees, e.g. 2499 -> ₹2,499
function formatPrice(price) {
  return "₹" + price.toLocaleString("en-IN");
}

// Creates one card element for a product
function createCard(product) {
  const card = document.createElement("div");
  card.className = "card";

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.name;

  const body = document.createElement("div");
  body.className = "card-body";

  const category = document.createElement("span");
  category.className = "category";
  category.textContent = product.category;

  const title = document.createElement("h3");
  title.textContent = product.name;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = formatPrice(product.price);

  const rating = document.createElement("p");
  rating.className = "rating";
  rating.textContent = getStars(product.rating) + " ";
  const ratingValue = document.createElement("span");
  ratingValue.textContent = "(" + product.rating + ")";
  rating.appendChild(ratingValue);

  const description = document.createElement("p");
  description.className = "description";
  description.textContent = product.description;

  const button = document.createElement("button");
  button.className = "buy-btn";
  button.textContent = "Buy Now";
  button.addEventListener("click", function () {
    alert(product.name + " added to your order!");
  });

  body.append(category, title, price, rating, description, button);
  card.append(img, body);
  return card;
}

// Add every card to the grid
const grid = document.getElementById("productGrid");
products.forEach(function (product) {
  grid.appendChild(createCard(product));
});
