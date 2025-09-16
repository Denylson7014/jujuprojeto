// DOM Elements
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const categoryBtns = document.querySelectorAll('.category-btn');
const menuItems = document.querySelectorAll('.menu-item');
const contactForm = document.getElementById('contactForm');
const addBtns = document.querySelectorAll('.add-btn');
const cartToggle = document.getElementById('cartToggle');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const modalClose = document.getElementById('modalClose');

// Cart state
let cart = [];
let currentStep = 1;

// Mobile Navigation Toggle
navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'auto';
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Update active nav link
        navLinks.forEach(navLink => navLink.classList.remove('active'));
        link.classList.add('active');
    });
});

// Smooth scroll to menu
function scrollToMenu() {
    document.getElementById('menu').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Menu Category Filter
categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const category = btn.dataset.category;
        
        // Update active button
        categoryBtns.forEach(button => button.classList.remove('active'));
        btn.classList.add('active');
        
        // Filter menu items with animation
        menuItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    item.style.display = 'none';
                }
            }, index * 50);
        });
    });
});

// Add to cart functionality
addBtns.forEach((btn, index) => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Get product info
        const menuCard = btn.closest('.menu-card');
        const productName = menuCard.querySelector('.menu-name').textContent;
        const productPrice = parseFloat(menuCard.querySelector('.menu-price').textContent.replace('R$ ', '').replace(',', '.'));
        const productImage = menuCard.querySelector('.menu-image').src;
        
        // Add to cart
        addToCart({
            id: Date.now() + Math.random(),
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
        
        // Button animation
        btn.style.transform = 'scale(0.95)';
        btn.textContent = 'Adicionado!';
        btn.style.background = '#28a745';
        
        // Reset button after delay
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
            btn.textContent = 'Adicionar';
            btn.style.background = 'linear-gradient(45deg, #D4AF37, #f4d03f)';
        }, 1500);
        
        // Show notification
        showNotification('Item adicionado ao pedido!');
    });
});

// Cart functionality
function addToCart(product) {
    const existingItem = cart.find(item => item.name === product.name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(product);
    }
    
    updateCartUI();
    updateCartCount();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    updateCartCount();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
            updateCartCount();
        }
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
}

function updateCartUI() {
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <span class="empty-icon">🛒</span>
                <p>Seu carrinho está vazio</p>
                <small>Adicione alguns hambúrgueres deliciosos!</small>
            </div>
        `;
        cartFooter.style.display = 'none';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">🗑️</button>
                    </div>
                </div>
            </div>
        `).join('');
        
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryFee = 5.00;
        const total = subtotal + deliveryFee;
        
        document.getElementById('cartSubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        document.getElementById('cartTotal').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
        
        cartFooter.style.display = 'block';
    }
}

// Cart toggle
cartToggle.addEventListener('click', () => {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
});

cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function closeCart() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Checkout functionality
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    
    closeCart();
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    currentStep = 1;
    updateCheckoutStep();
});

modalClose.addEventListener('click', closeCheckoutModal);

function closeCheckoutModal() {
    checkoutModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    currentStep = 1;
    updateCheckoutStep();
}

// Checkout steps
document.getElementById('nextStep').addEventListener('click', () => {
    if (currentStep < 3) {
        if (validateCurrentStep()) {
            currentStep++;
            updateCheckoutStep();
        }
    }
});

document.getElementById('prevStep').addEventListener('click', () => {
    if (currentStep > 1) {
        currentStep--;
        updateCheckoutStep();
    }
});

document.getElementById('confirmOrder').addEventListener('click', () => {
    // Simulate order processing
    showNotification('Pedido confirmado! Você receberá uma confirmação em breve.', 'success');
    
    // Clear cart and close modal
    cart = [];
    updateCartUI();
    updateCartCount();
    closeCheckoutModal();
    
    // Show order confirmation
    setTimeout(() => {
        showNotification('Tempo estimado de entrega: 30-45 minutos', 'info');
    }, 2000);
});

function validateCurrentStep() {
    const currentStepElement = document.getElementById(`step${currentStep}`);
    const requiredInputs = currentStepElement.querySelectorAll('input[required]');
    
    for (let input of requiredInputs) {
        if (!input.value.trim()) {
            input.focus();
            showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
            return false;
        }
    }
    
    return true;
}

function updateCheckoutStep() {
    // Update step indicators
    document.querySelectorAll('.step').forEach((step, index) => {
        step.classList.toggle('active', index + 1 === currentStep);
    });
    
    // Show/hide step content
    document.querySelectorAll('.checkout-step').forEach((step, index) => {
        step.style.display = index + 1 === currentStep ? 'block' : 'none';
    });
    
    // Update buttons
    document.getElementById('prevStep').style.display = currentStep > 1 ? 'block' : 'none';
    document.getElementById('nextStep').style.display = currentStep < 3 ? 'block' : 'none';
    document.getElementById('confirmOrder').style.display = currentStep === 3 ? 'block' : 'none';
    
    // Update step 3 content
    if (currentStep === 3) {
        updateOrderSummary();
    }
}

function updateOrderSummary() {
    // Update items summary
    const summaryItems = document.getElementById('summaryItems');
    summaryItems.innerHTML = cart.map(item => `
        <div class="summary-item">
            <div>
                <div class="summary-item-name">${item.name}</div>
                <div class="summary-item-quantity">Quantidade: ${item.quantity}</div>
            </div>
            <div class="summary-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
        </div>
    `).join('');
    
    // Update totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 5.00;
    
    document.getElementById('finalSubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('finalTotal').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    
    // Update delivery info
    const deliveryForm = document.getElementById('deliveryForm');
    const formData = new FormData(deliveryForm);
    const deliveryDetails = document.getElementById('deliveryDetails');
    
    deliveryDetails.innerHTML = `
        <p><strong>Nome:</strong> ${deliveryForm.querySelector('input[placeholder="Nome completo"]').value}</p>
        <p><strong>Telefone:</strong> ${deliveryForm.querySelector('input[placeholder="Telefone"]').value}</p>
        <p><strong>Endereço:</strong> ${deliveryForm.querySelector('input[placeholder="Endereço completo"]').value}</p>
        <p><strong>Bairro:</strong> ${deliveryForm.querySelector('input[placeholder="Bairro"]').value}</p>
        <p><strong>CEP:</strong> ${deliveryForm.querySelector('input[placeholder="CEP"]').value}</p>
    `;
    
    // Update payment info
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    const paymentDetails = document.getElementById('paymentDetails');
    
    const paymentMethods = {
        'pix': 'PIX - Pagamento instantâneo',
        'card': 'Cartão de Crédito',
        'money': 'Dinheiro - Pagamento na entrega'
    };
    
    paymentDetails.innerHTML = `<p>${paymentMethods[selectedPayment.value]}</p>`;
}

// Payment method toggle
document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        document.getElementById('cardForm').style.display = e.target.value === 'card' ? 'block' : 'none';
        document.getElementById('moneyForm').style.display = e.target.value === 'money' ? 'block' : 'none';
    });
});

// Card number formatting
document.querySelector('input[placeholder="Número do cartão"]')?.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = formattedValue;
});

// Expiry date formatting
document.querySelector('input[placeholder="MM/AA"]')?.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
});

// Contact form submission
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const submitBtn = contactForm.querySelector('.submit-btn');
    
    // Button loading state
    submitBtn.textContent = 'Enviando...';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
        showNotification('Mensagem enviada com sucesso! Retornaremos em breve.', 'success');
        contactForm.reset();
        submitBtn.textContent = 'Enviar Mensagem';
        submitBtn.disabled = false;
    }, 2000);
});

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✅' : 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#D4AF37'};
        color: #0a0a0a;
        padding: 16px 20px;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 350px;
        font-weight: 600;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
    `;
    
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: #0a0a0a;
        cursor: pointer;
        font-size: 18px;
        font-weight: bold;
        margin-left: auto;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Close button functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Make functions global for onclick handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;

// Scroll to top functionality
function createScrollToTop() {
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.innerHTML = '↑';
    scrollTopBtn.className = 'scroll-top';
    scrollTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        background: linear-gradient(45deg, #D4AF37, #f4d03f);
        color: #0a0a0a;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        font-size: 20px;
        font-weight: bold;
        z-index: 1000;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
    `;
    
    document.body.appendChild(scrollTopBtn);
    
    // Show/hide on scroll
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 500) {
            scrollTopBtn.style.opacity = '1';
            scrollTopBtn.style.visibility = 'visible';
        } else {
            scrollTopBtn.style.opacity = '0';
            scrollTopBtn.style.visibility = 'hidden';
        }
    });
    
    // Scroll to top on click
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Hover effect
    scrollTopBtn.addEventListener('mouseenter', () => {
        scrollTopBtn.style.transform = 'translateY(-3px)';
        scrollTopBtn.style.boxShadow = '0 6px 20px rgba(212, 175, 55, 0.4)';
    });
    
    scrollTopBtn.addEventListener('mouseleave', () => {
        scrollTopBtn.style.transform = 'translateY(0)';
        scrollTopBtn.style.boxShadow = '0 4px 16px rgba(212, 175, 55, 0.3)';
    });
}

// Initialize scroll to top
createScrollToTop();

// Active navigation on scroll
window.addEventListener('scroll', () => {
    const sections = ['home', 'menu', 'about', 'contact'];
    const scrollPos = window.pageYOffset + 100;
    
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (section) {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        }
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const featuredBurger = document.querySelector('.featured-burger');
    
    if (hero && featuredBurger) {
        const rate = scrolled * -0.5;
        hero.style.transform = `translateY(${rate}px)`;
        featuredBurger.style.transform = `translateY(${scrolled * 0.3}px) rotate(${scrolled * 0.05}deg)`;
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.menu-card, .stat-item, .contact-item, .about-image');
    animatedElements.forEach(el => {
        observer.observe(el);
    });
});

// Preloader
window.addEventListener('load', () => {
    const preloader = document.createElement('div');
    preloader.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: #0a0a0a;
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        opacity: 1;
        transition: opacity 0.5s ease;
    `;
    
    preloader.innerHTML = `
        <div style="text-align: center;">
            <div style="font-size: 48px; margin-bottom: 20px;">🍔</div>
            <div style="color: #D4AF37; font-size: 24px; font-weight: bold;">Jojoca Burger's</div>
            <div style="color: #b0b0b0; margin-top: 10px;">Carregando...</div>
        </div>
    `;
    
    document.body.appendChild(preloader);
    
    setTimeout(() => {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.remove();
        }, 500);
    }, 1500);
});

// Performance optimization: Lazy loading for images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Console welcome message
console.log('%c🍔 Bem-vindo ao Jojoca Burger\'s!', 'color: #D4AF37; font-size: 24px; font-weight: bold;');
console.log('%cOs melhores hambúrgueres artesanais da cidade!', 'color: #b0b0b0; font-size: 14px;');