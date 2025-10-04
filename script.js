// Sample product data
const products = [{
        id: 1,
        name: "Wireless Headphones",
        price: 89.99,
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
        icon: "fas fa-headphones",
        category: "electronics"
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 199.99,
        description: "Feature-rich smartwatch with health monitoring and smartphone connectivity.",
        icon: "fas fa-clock",
        category: "electronics"
    },
    {
        id: 3,
        name: "Laptop Backpack",
        price: 49.99,
        description: "Durable laptop backpack with multiple compartments and USB charging port.",
        icon: "fas fa-briefcase",
        category: "accessories"
    },
    {
        id: 4,
        name: "Bluetooth Speaker",
        price: 59.99,
        description: "Portable Bluetooth speaker with excellent sound quality and waterproof design.",
        icon: "fas fa-volume-up",
        category: "electronics"
    },
    {
        id: 5,
        name: "Smartphone",
        price: 699.99,
        description: "Latest smartphone with advanced camera system and powerful performance.",
        icon: "fas fa-mobile-alt",
        category: "electronics"
    },
    {
        id: 6,
        name: "Fitness Tracker",
        price: 79.99,
        description: "Track your steps, heart rate, sleep patterns, and more with this sleek device.",
        icon: "fas fa-running",
        category: "electronics"
    },
    {
        id: 7,
        name: "Gaming Mouse",
        price: 45.99,
        description: "Precision gaming mouse with customizable RGB lighting and programmable buttons.",
        icon: "fas fa-mouse",
        category: "electronics"
    },
    {
        id: 8,
        name: "Desk Lamp",
        price: 34.99,
        description: "Adjustable LED desk lamp with multiple brightness levels and USB ports.",
        icon: "fas fa-lightbulb",
        category: "home"
    }
];

// Shopping cart
let cart = [];

// DOM Elements
const productGrid = document.getElementById('productGrid');
const cartIcon = document.getElementById('cartIcon');
const cartModal = document.getElementById('cartModal');
const checkoutModal = document.getElementById('checkoutModal');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.querySelector('.cart-count');
const continueShopping = document.getElementById('continueShopping');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutSection = document.getElementById('checkoutSection');
const checkoutForm = document.getElementById('checkoutForm');
const closeModalButtons = document.querySelectorAll('.close-modal');
const paymentMethods = document.querySelectorAll('.payment-method');
const cardDetails = document.getElementById('cardDetails');

// Initialize the store
function initStore() {
    renderProducts();
    updateCart();

    // Event listeners
    cartIcon.addEventListener('click', openCartModal);
    continueShopping.addEventListener('click', closeCartModal);
    checkoutBtn.addEventListener('click', openCheckoutModal);
    checkoutForm.addEventListener('submit', processOrder);

    closeModalButtons.forEach(button => {
        button.addEventListener('click', closeAllModals);
    });

    paymentMethods.forEach(method => {
        method.addEventListener('click', selectPaymentMethod);
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            closeCartModal();
        }
        if (e.target === checkoutModal) {
            closeCheckoutModal();
        }
    });

    // Initialize payment method
    selectPaymentMethod({ currentTarget: paymentMethods[0] });
}

// Render products to the page
function renderProducts() {
    productGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <i class="${product.icon}"></i>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <p class="product-description">${product.description}</p>
                <button class="add-to-cart" data-id="${product.id}">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        `;

        productGrid.appendChild(productCard);
    });

    // Add event listeners to Add to Cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.closest('button').getAttribute('data-id'));
            addToCart(productId);
        });
    });
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon,
            quantity: 1
        });
    }

    updateCart();
    showNotification(`${product.name} added to cart!`, 'success');
}

// Remove product from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    showNotification('Item removed from cart', 'warning');
}

// Update cart quantity
function updateCartQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }

    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        updateCart();
    }
}

// Update cart UI
function updateCart() {
    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; padding: 2rem;">Your cart is empty</p>';
        cartTotal.textContent = '$0.00';
        return;
    }

    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <i class="${item.icon}"></i>
            </div>
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}">
                <i class="fas fa-trash"></i>
            </button>
        `;

        cartItems.appendChild(cartItem);
    });

    // Update total
    cartTotal.textContent = `$${total.toFixed(2)}`;

    // Add event listeners to quantity buttons and remove buttons
    document.querySelectorAll('.quantity-btn.decrease').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.getAttribute('data-id'));
            const item = cart.find(item => item.id === productId);
            updateCartQuantity(productId, item.quantity - 1);
        });
    });

    document.querySelectorAll('.quantity-btn.increase').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.getAttribute('data-id'));
            const item = cart.find(item => item.id === productId);
            updateCartQuantity(productId, item.quantity + 1);
        });
    });

    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.closest('button').getAttribute('data-id'));
            removeFromCart(productId);
        });
    });
}

// Open cart modal
function openCartModal() {
    cartModal.style.display = 'flex';
}

// Close cart modal
function closeCartModal() {
    cartModal.style.display = 'none';
}

// Open checkout modal
function openCheckoutModal() {
    if (cart.length === 0) {
        showNotification('Your cart is empty. Add some products before checking out.', 'warning');
        return;
    }

    closeCartModal();
    checkoutModal.style.display = 'flex';
    checkoutSection.style.display = 'block';
}

// Close checkout modal
function closeCheckoutModal() {
    checkoutModal.style.display = 'none';
}

// Close all modals
function closeAllModals() {
    closeCartModal();
    closeCheckoutModal();
}

// Select payment method
function selectPaymentMethod(e) {
    paymentMethods.forEach(method => {
        method.classList.remove('selected');
    });

    e.currentTarget.classList.add('selected');

    // Show/hide card details based on selected payment method
    const method = e.currentTarget.getAttribute('data-method');
    if (method === 'card') {
        cardDetails.style.display = 'block';
    } else {
        cardDetails.style.display = 'none';
    }
}

// Process order
function processOrder(e) {
    e.preventDefault();

    // Validate form
    if (!validateCheckoutForm()) {
        return;
    }

    // In a real application, you would send the order data to a server
    // and process the payment through a payment gateway

    // For this demo, we'll simulate processing
    showNotification('Processing your order...', 'success');

    setTimeout(() => {
        // Show success message
        const orderTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        alert(`Thank you for your order! Your payment of $${orderTotal.toFixed(2)} has been processed successfully.\n\nOrder details will be sent to your email.`);

        // Reset cart and close modals
        cart = [];
        updateCart();
        closeAllModals();
        checkoutForm.reset();

        // Reset payment method selection
        paymentMethods.forEach(method => {
            method.classList.remove('selected');
        });
        cardDetails.style.display = 'block';
        paymentMethods[0].classList.add('selected');
    }, 2000);
}

// Validate checkout form
function validateCheckoutForm() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const zipCode = document.getElementById('zipCode').value;
    const country = document.getElementById('country').value;

    if (!firstName || !lastName || !email || !address || !city || !zipCode || !country) {
        showNotification('Please fill in all required fields', 'error');
        return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }

    // Validate payment method
    const selectedPayment = document.querySelector('.payment-method.selected');
    if (!selectedPayment) {
        showNotification('Please select a payment method', 'error');
        return false;
    }

    // Validate card details if card payment is selected
    if (selectedPayment.getAttribute('data-method') === 'card') {
        const cardNumber = document.getElementById('cardNumber').value;
        const cardName = document.getElementById('cardName').value;
        const expiryDate = document.getElementById('expiryDate').value;
        const cvv = document.getElementById('cvv').value;

        if (!cardNumber || !cardName || !expiryDate || !cvv) {
            showNotification('Please fill in all card details', 'error');
            return false;
        }

        // Simple card number validation (just checking length)
        if (cardNumber.replace(/\s/g, '').length !== 16) {
            showNotification('Please enter a valid 16-digit card number', 'error');
            return false;
        }

        // Simple CVV validation
        if (cvv.length !== 3) {
            showNotification('Please enter a valid 3-digit CVV', 'error');
            return false;
        }
    }

    return true;
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => {
        document.body.removeChild(notification);
    });

    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.className = `notification ${type}`;

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 3000);
}

// Initialize the store when the page loads
document.addEventListener('DOMContentLoaded', initStore);