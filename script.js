
let cart = JSON.parse(localStorage.getItem("evrythingCart")) || [];

function saveCart() {
    localStorage.setItem("evrythingCart", JSON.stringify(cart));
}

function updateCart() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);

    document.getElementById("cartCount").textContent = count;

    document.getElementById("cartTotal").textContent =
        cart.reduce((total, item) => total + item.price * item.quantity, 0);

    const cartItems = document.getElementById("cartItems");

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty. Start shopping!</p>";
    } else {
        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong><br>
                    ₹${item.price} × ${item.quantity}
                </div>
                <button onclick="removeItem(${index})">Remove</button>
            </div>
        `).join("");
    }

    saveCart();
}

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }

    updateCart();
    showMessage(name + " added to your cart!");
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

function showCart() {
    document.getElementById("cartPanel").classList.add("open");
}

function closeCart() {
    document.getElementById("cartPanel").classList.remove("open");
}

function showMessage(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function searchProducts() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const products = document.querySelectorAll(".product-card");
    let found = 0;

    products.forEach(product => {
        const name = product.dataset.name.toLowerCase();
        const title = product.querySelector("h3").textContent.toLowerCase();

        const matches = name.includes(search) || title.includes(search);

        product.style.display = matches ? "" : "none";

        if (matches) found++;
    });

    document.getElementById("noResults").hidden = found !== 0;
}

document.getElementById("searchInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchProducts();
    }
});

updateCart();
function filterCategory(category) {
    const products = document.querySelectorAll(".product-card");
    let found = 0;

    products.forEach(product => {
        const matches =
            category === "all" ||
            product.dataset.name.toLowerCase().includes(category);

        product.style.display = matches ? "" : "none";

        if (matches) found++;
    });

    document.getElementById("noResults").hidden = found !== 0;

    if (found === 0) {
        document.getElementById("noResults").textContent =
            "New products coming soon in this category!";
    }

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}
function checkout() {
    if (cart.length === 0) {
        showMessage("Your cart is empty!");
        return;
    }

    closeCart();

    document.getElementById("checkoutTotal").textContent =
        cart.reduce((total, item) =>
            total + item.price * item.quantity, 0);

    document.getElementById("checkoutPanel").hidden = false;
}
function closeCheckout() {
    document.getElementById("checkoutPanel").hidden = true;
}
function placeOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
        showMessage("Your cart is empty!");
        return;
    }

    cart = [];
    updateCart();

    event.target.reset();
    closeCheckout();

    document.getElementById("successPanel").hidden = false;
}
function closeSuccess() {
    document.getElementById("successPanel").hidden = true;
}