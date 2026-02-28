document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. Sticky Header
       ========================================== */
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    /* ==========================================
       2. Mobile Menu Toggle
       ========================================== */
    const menuToggle = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    menuToggle.addEventListener('click', () => {
        navbar.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        if (navbar.classList.contains('active')) {
            icon.classList.replace('bx-menu', 'bx-x');
        } else {
            icon.classList.replace('bx-x', 'bx-menu');
        }
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navbar.classList.remove('active');
            menuToggle.querySelector('i').classList.replace('bx-x', 'bx-menu');

            // Set active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    /* ==========================================
       3. Scroll Reveal Animation
       ========================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    /* ==========================================
    4. Cart Logic & Functional Drawer
    ========================================== */
    const cartIcon = document.getElementById('cart-icon');
    const badge = document.getElementById('cart-badge');
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

    // Cart Drawer Elements
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const continueShoppingBtn = document.getElementById('continue-shopping');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalEl = document.getElementById('cart-total');

    // Cart State
    let cartCounter = 0;
    let cartItems = [];

    // Format currency
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    // Calculate and update totals
    const updateCartTotals = () => {
        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalEl.textContent = formatPrice(total);

        // Update badge count based on unique items or total qty (going with total qty here)
        cartCounter = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = cartCounter;

        // Badge animation
        badge.style.transform = 'scale(1.3)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    };

    // Render cart items HTML
    const renderCart = () => {
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
            updateCartTotals();
            return;
        }

        cartItemsContainer.innerHTML = cartItems.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                    <div class="cart-item-actions">
                        <div class="qty-control">
                            <button class="qty-btn minus" data-id="${item.id}">-</button>
                            <input type="text" value="${item.quantity}" class="qty-input" readonly>
                            <button class="qty-btn plus" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-item" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');

        updateCartTotals();
        attachCartItemListeners();
    };

    // Attach listeners to newly rendered (+) (-) and (Remove) buttons
    const attachCartItemListeners = () => {
        const minusBtns = document.querySelectorAll('.qty-btn.minus');
        const plusBtns = document.querySelectorAll('.qty-btn.plus');
        const removeBtns = document.querySelectorAll('.remove-item');

        minusBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const item = cartItems.find(i => i.id === id);
                if (item && item.quantity > 1) {
                    item.quantity -= 1;
                    renderCart();
                }
            });
        });

        plusBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const item = cartItems.find(i => i.id === id);
                if (item) {
                    item.quantity += 1;
                    renderCart();
                }
            });
        });

        removeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                cartItems = cartItems.filter(i => i.id !== id);
                renderCart();
            });
        });
    };

    // Drawer Toggle Functions
    const openCart = () => {
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    };

    const closeCart = () => {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    cartIcon.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    continueShoppingBtn.addEventListener('click', closeCart);

    // Initial Empty Render
    renderCart();

    // Add to Cart Button Logic (Product Cards)
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productName = btn.getAttribute('data-product');
            const originalText = btn.innerHTML;

            // Getting product details from DOM and JS Data
            const card = btn.closest('.product-card');
            const dataId = card.querySelector('.view-specs-btn')?.getAttribute('data-product-id');
            const price = dataId && productData[dataId] && productData[dataId].price ? productData[dataId].price : 299.99;
            const imgSrc = card.querySelector('.product-img').src;

            // Check if item exists in cart
            const existingItem = cartItems.find(i => i.id === productName);

            // Change button state to simulate processing
            btn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Adding...";
            btn.style.opacity = '0.8';
            btn.disabled = true;

            setTimeout(() => {
                // Update State
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cartItems.push({
                        id: productName,
                        name: productName,
                        price: price,
                        img: imgSrc,
                        quantity: 1
                    });
                }

                renderCart();

                // Show toast
                toast.classList.add('show');

                // Hide toast after 3s
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 3000);

                // Show added state on button
                btn.innerHTML = "<i class='bx bx-check'></i> Added";
                btn.style.backgroundColor = 'var(--secondary)';
                btn.style.borderColor = 'var(--secondary)';
                btn.style.color = 'white';

                // Reset button completely after 2s
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style = '';
                    btn.disabled = false;
                }, 2000);

                // Optional: Open cart drawer automatically after adding
                // openCart();

            }, 600); // Simulate network latency
        });
    });

    // Checkout Button Logic
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckoutModalBtn = document.getElementById('close-checkout-modal');
    const checkoutForm = document.getElementById('checkout-form');

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cartItems.length > 0) {
                closeCart();
                if (checkoutModal) {
                    checkoutModal.style.display = 'flex';
                    setTimeout(() => checkoutModal.classList.add('show'), 10);
                }
            } else {
                alert('Your cart is empty!');
            }
        });
    }

    if (closeCheckoutModalBtn) {
        closeCheckoutModalBtn.addEventListener('click', () => {
            if (checkoutModal) {
                checkoutModal.classList.remove('show');
                setTimeout(() => checkoutModal.style.display = 'none', 300);
            }
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Show success toast
            const toastMsg = document.getElementById('toast-message');
            const originalMessage = toastMsg.textContent;
            toastMsg.textContent = 'Order placed successfully! Thank you.';
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toastMsg.textContent = originalMessage, 300);
            }, 3000);

            cartItems = [];
            renderCart();
            if (checkoutModal) {
                checkoutModal.classList.remove('show');
                setTimeout(() => checkoutModal.style.display = 'none', 300);
            }
            checkoutForm.reset();
        });
    }

    /* ==========================================
       5. Product Specifications Data & Modal
       ========================================== */
    const productData = {
        'e-connect-pro': {
            name: 'E-Connect Pro Endomotor',
            category: 'Endodontics',
            price: 650.00,
            specs: [
                { label: 'Rotational Speed', value: '120-1000 RPM' },
                { label: 'Torque Range', value: '0.5-4.0 Ncm' },
                { label: 'Battery Capacity', value: '2000 mAh Lithium-ion' },
                { label: 'Operating Modes', value: 'Continuous (10 memory programs) & Reciprocation (5 modes)' },
                { label: 'Key Features', value: 'Auto Torque Reverse, Ambidextrous OLED Display, 340° Rotatable Head' },
                { label: 'Integration', value: 'Seamlessly integrates with E-Pex Pro Apex Locator' }
            ]
        },
        'curing-pen': {
            name: 'Ultra-Fast Curing Pen',
            category: 'Restoration',
            price: 199.00,
            specs: [
                { label: 'Light Intensity', value: 'Up to 3000 mW/cm² (Ultra Mode)' },
                { label: 'Working Modes', value: 'Normal, High, Ultra, Pulse, Ramp, Caries Detection' },
                { label: 'Spectral Range', value: '380-515 nm (Broad Spectrum)' },
                { label: 'LED Setup', value: '4 LEDs (3 Blue, 1 Violet)' },
                { label: 'Lens Size', value: '8mm / 11mm options' },
                { label: 'Battery Life', value: 'Over 1200 uses on a single charge' },
                { label: 'Head Design', value: '360° Rotatable for difficult access' }
            ]
        },
        'e-pex-pro': {
            name: 'E-Pex Pro Apex Locator',
            category: 'Endodontics',
            price: 320.00,
            specs: [
                { label: 'Display', value: '3.5" LCD Color TFT Screen' },
                { label: 'Technology', value: 'Advanced Multi-Frequency Network Impedance Measurement' },
                { label: 'Calibration', value: 'Automatic for reliable consistency' },
                { label: 'Battery Capacity', value: '1500mAh Lithium-ion' },
                { label: 'Integration Features', value: 'Auto Start/Stop, Apical Reverse, Apical Slow Down when paired with E-Connect Pro' }
            ]
        },
        'brilliance-loupes': {
            name: 'Brilliance Loupes 3.5x',
            category: 'Magnification',
            price: 450.00,
            specs: [
                { label: 'Magnification', value: '3.0x / 3.5x / 5.0x Options' },
                { label: 'Optics', value: 'Schott Glass, Achromatic Optical Path' },
                { label: 'Frame Material', value: 'Aerospace-Grade Aluminum Magnesium Alloy' },
                { label: 'Weight', value: '~71g (Ultra-lightweight)' },
                { label: 'Working Distances', value: '350mm, 400mm, 450mm, 500mm' },
                { label: 'Field of View', value: 'Up to 92mm' }
            ]
        },
        'e-xtreme': {
            name: 'E-Xtreme Endomotor',
            category: 'Endodontics',
            price: 599.00,
            specs: [
                { label: 'Weight', value: 'Under 100 grams' },
                { label: 'Motor Type', value: 'Brushless (Quiet Operation)' },
                { label: 'Head Rotation', value: '360° Contra-angle' },
                { label: 'Memory Modes', value: '10 Customizable programs' },
                { label: 'Motion Supported', value: 'Continuous and Reciprocating' }
            ]
        },
        'e-connect-s': {
            name: 'E-Connect S Endomotor',
            category: 'Endodontics',
            price: 620.00,
            specs: [
                { label: 'Built-in Feature', value: 'Integrated Apex Locator' },
                { label: 'Motor Type', value: 'High-performance Brushless Motor' },
                { label: 'Rotational Speed', value: '100 - 1000 RPM' },
                { label: 'Operation', value: 'Smooth precision control' }
            ]
        },
        'e-value': {
            name: 'E-Value E Endomotor',
            category: 'Endodontics',
            price: 499.00,
            specs: [
                { label: 'Key Feature', value: 'Adaptive Torque Control (ATC)' },
                { label: 'Reciprocation Angle', value: 'Adjustable 30° to 370°' },
                { label: 'Rotational Speed', value: '120 - 1000 RPM' },
                { label: 'Memory', value: '10 Customizable memory modes' }
            ]
        },
        'findpex': {
            name: 'FindPex Apex Locator',
            category: 'Endodontics',
            price: 250.00,
            specs: [
                { label: 'Technology', value: 'Adaptive Sine Wave (ASW) & Multi-frequency' },
                { label: 'Processing', value: 'High-speed AI chip for real-time response' },
                { label: 'Sensitivity Levels', value: '3 Adjustable Levels' }
            ]
        },
        'airpex': {
            name: 'AirPex Apex Locator',
            category: 'Endodontics',
            price: 280.00,
            specs: [
                { label: 'Design', value: 'Ultra-compact, often bundled with E-Xtreme' },
                { label: 'Accuracy', value: 'High precision in wet/dry canals' }
            ]
        },
        'fast-pack': {
            name: 'Fast-Pack Obturation',
            category: 'Obturation',
            price: 450.00,
            specs: [
                { label: 'Function', value: 'Down-pack heated plugger system' },
                { label: 'Temperature Range', value: '90°C - 250°C' },
                { label: 'Heating Method', value: 'Internally heated tip for controlled heat' },
                { label: 'Design', value: 'Ergonomic, wireless' }
            ]
        },
        'fast-fill': {
            name: 'Fast-Fill 3D Obturation',
            category: 'Obturation',
            price: 850.00,
            specs: [
                { label: 'Function', value: 'Motorized gutta-percha back-fill extruder' },
                { label: 'Flow Rate', value: 'Fast, steady motorized flow to eliminate voids' },
                { label: 'Tips', value: 'Reusable, autoclavable silver tips' },
                { label: 'Programs', value: 'Customizable memory programs with digital display' }
            ]
        },
        'space-pack': {
            name: 'Space-Pack Obturation',
            category: 'Obturation',
            price: 550.00,
            specs: [
                { label: 'Function', value: 'Advanced 3D Down-pack system' },
                { label: 'Usage', value: 'Efficient warm vertical compaction' }
            ]
        },
        'hyperlight': {
            name: 'HyperLight X-Ray Unit',
            category: 'Imaging',
            price: 1800.00,
            specs: [
                { label: 'Type', value: 'Portable DC X-Ray' },
                { label: 'Output', value: '65kV, 2.5mA for high-resolution images' },
                { label: 'Safety', value: 'Built-in leaded double shield operator protection' },
                { label: 'Battery Capacity', value: 'Up to 500 exposures on a single charge' }
            ]
        },
        'nanopix': {
            name: 'NanoPix Digital Sensor',
            category: 'Imaging',
            price: 1200.00,
            specs: [
                { label: 'Sizes Available', value: 'Size 1, 1.3, 1.5, 2, M' },
                { label: 'Resolution', value: 'High-resolution digital intraoral X-ray' },
                { label: 'Thickness', value: 'Ultra-thin for patient comfort' }
            ]
        },
        'helios-600': {
            name: 'Helios 600 Scanner',
            category: 'Imaging',
            price: 3500.00,
            specs: [
                { label: 'Type', value: 'Intraoral 3D Scanner' },
                { label: 'Technology', value: 'Fast, powderless color scanning' },
                { label: 'Software', value: 'Intelligent AI-assisted scanning software' }
            ]
        },
        'finscan': {
            name: 'FinScan F350 CBCT',
            category: 'Imaging',
            price: 15000.00,
            specs: [
                { label: 'Type', value: 'Cone Beam Computed Tomography' },
                { label: 'Application', value: 'Comprehensive 3D dental diagnostics' },
                { label: 'Field of View', value: 'Multiple FOV options' }
            ]
        },
        'e-sanit': {
            name: 'E-Sanit Steam Sterilizer (18L/23L)',
            category: 'Hygiene',
            price: 2500.00, // Excluding delivery fees added by the supplier
            specs: [
                { label: 'Standard', value: 'EN 13060:2014+A1:2018 (Type B cycles)' },
                { label: 'Application', value: 'General practitioners, dental practices' },
                { label: 'Function', value: 'Sterilization of large quantities of instruments with narrow lumen and transmission instruments (wrapped/unwrapped) and textiles.' },
                { label: 'Operating Conditions', value: 'Temp: 5°C~40°C | Humidity: <85% | Pressure: 70kPa~106kPa' },
                { label: 'Storage Conditions', value: 'Temp: -20°C~55°C | Humidity: 20%~85% | Pressure: 70kPa~106kPa' },
                { label: 'Display Setup', value: 'User-friendly LCD touch panel showing real-time data accurate to 1 kPa' },
                { label: 'Sterilization Factor', value: 'Moist heat, utilizing saturated hot and wet steam (high temp, high pressure, high humidity)' },
                { label: 'Vacuum System', value: 'Mechanical vacuum to exclude indoor cold air' },
                { label: 'Programs (8 Total)', value: 'M1 to M5 covering Type B and Type N cycles.' },
                { label: 'Pattern M1 (Type B)', value: '~50 min. For heat-resistant items with packaging (metal screws with paper-plastic bags, cavity instruments, fabric load).' },
                { label: 'Pattern M2 (Type N)', value: '~35 min. For unpackaged, heat-resistant bare metal items.' },
                { label: 'Pattern M3 (Type N)', value: '~45 min. For rubber/unwrapped solid items not resistant to 134°C.' },
                { label: 'Pattern M4 (Type B)', value: '~60 min. For rubber not resistant to 134°C, unpacked/packed solid, cavity items, fabrics.' },
                { label: 'Pattern M5 (Type B)', value: '~60 min. For packages containing harder-to-kill bacteria, instruments. High temp resistant packed/unpacked.' },
                { label: 'Maximum Loads (E-Sanit 18)', value: 'Instrument class: 4.5kg | Fabric class: 1.5kg | Per package: 1.5kg (approx from image context, 5.5 max total)' },
                { label: 'Volume', value: '18 Liter (E-Sanit 18)' },
                { label: 'Room Size', value: 'Φ254 x 455 mm' },
                { label: 'Product Size', value: '620 x 421 x 500 mm' },
                { label: 'Inclusive Package Weight', value: '66 Kg' },
                { label: 'Main Body Weight (Loaded)', value: '60.4 Kg' },
                { label: 'Power Rating', value: 'AC220V/50Hz' },
                { label: 'Maximum Water Consumption', value: '700 ml' },
                { label: 'Noise Level', value: '< 70dB (A weight)' },
                { label: 'Heat Transfer', value: '37.8KJ/h at (23±3)°C ambient' }
            ]
        }
    };

    const modal = document.getElementById('specs-modal');
    const closeBtn = document.querySelector('.close-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalCategory = document.getElementById('modal-category');
    const modalTableBody = document.getElementById('specs-table-body');

    // Open Modal and populate data
    document.addEventListener('click', (e) => {
        if (e.target.closest('.view-specs-btn')) {
            const btn = e.target.closest('.view-specs-btn');
            const productId = btn.getAttribute('data-product-id');
            const data = productData[productId];

            if (data) {
                modalTitle.textContent = data.name;
                modalCategory.textContent = data.category;

                // Clear existing table rows
                modalTableBody.innerHTML = '';

                // Populate table
                data.specs.forEach(spec => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <th>${spec.label}</th>
                        <td>${spec.value}</td>
                    `;
                    modalTableBody.appendChild(row);
                });

                modal.style.display = 'flex';
                // Small trick to allow flex to apply before opacity transition starts
                setTimeout(() => {
                    modal.classList.add('show');
                }, 10);
            }
        }
    });

    // Close Modal logic
    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300); // Matches CSS transition duration
    };

    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
        const checkoutModal = document.getElementById('checkout-modal');
        if (checkoutModal && e.target === checkoutModal) {
            checkoutModal.classList.remove('show');
            setTimeout(() => checkoutModal.style.display = 'none', 300);
        }
    });

    /* ==========================================
       6. Category Filtering Logic
       ========================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            productCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                    card.style.display = 'flex';
                    // Trigger reflow for animation
                    setTimeout(() => {
                        card.style.opacity = '1';
                        // Keep transform clean
                    }, 10);
                } else {
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300); // Matches default transition lengths
                }
            });
        });
    });

    /* ==========================================
       7. Link Product Cards to Product Page & Select Logic
       ========================================== */
    productCards.forEach(card => {
        card.addEventListener('click', (e) => {
            // Don't trigger if they clicked the add-to-cart or view-specs button
            if (e.target.closest('.add-to-cart-btn') || e.target.closest('.view-specs-btn')) {
                return;
            }
            // Toggle selection state to show price
            if (!card.classList.contains('selected')) {
                // Deselect others first if we want only one at a time, or allow multiple
                // productCards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                return; // Stop here if just selecting
            }

            // If already selected, maybe go to detail page OR keep current behavior?
            const productId = card.querySelector('.view-specs-btn')?.getAttribute('data-product-id');
            if (productId) {
                window.location.href = `product.html?id=${productId}`;
            }
        });
        card.style.cursor = 'pointer'; // Make it look clickable
    });

    /* ==========================================
       8. Render Product Detail Page
       ========================================== */
    const productDetailsSection = document.getElementById('product-details');
    if (productDetailsSection) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        const data = productData[productId];

        if (data) {
            // Populate text elements
            document.title = `${data.name} | Eighteeth`;
            document.getElementById('breadcrumb-current-product').textContent = data.name;
            document.getElementById('detail-category').textContent = data.category;
            document.getElementById('detail-title').textContent = data.name;
            document.getElementById('detail-price').textContent = formatPrice(data.price);

            // Populate Specs
            const tbody = document.getElementById('detail-specs-body');
            data.specs.forEach(spec => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<th>${spec.label}</th><td>${spec.value}</td>`;
                tbody.appendChild(tr);
            });

            // Handle Images (EPEX Pro has the 3 custom images)
            const mainImg = document.getElementById('main-product-image');
            const thumbContainer = document.getElementById('thumbnail-container');

            let images = [];
            if (productId === 'e-pex-pro') {
                images = [
                    'assets/products/media__1771995837420.jpg',
                    'assets/products/media__1771995837450.jpg',
                    'assets/products/media__1771995837534.jpg'
                ];
            } else if (productId === 'e-sanit') {
                images = [
                    'assets/products/E-Sanit01.jpg',
                    'assets/products/E-Sanit02.jpg',
                    'assets/products/E-Sanit03.jpg',
                    'assets/products/E-Sanit04.jpg'
                ];
            } else {
                // Fallback basic image path
                images = [`assets/products/${productId}.jpg`];
            }

            mainImg.src = images[0];

            if (images.length > 1) {
                images.forEach((imgSrc, index) => {
                    const thumb = document.createElement('div');
                    thumb.className = `thumbnail ${index === 0 ? 'active' : ''}`;
                    thumb.innerHTML = `<img src="${imgSrc}" alt="Thumbnail">`;

                    thumb.addEventListener('click', () => {
                        mainImg.src = imgSrc;
                        document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
                        thumb.classList.add('active');
                    });

                    thumbContainer.appendChild(thumb);
                });
            }

            // Handle Add to Cart on Detail Page
            const detailAddCartBtn = document.getElementById('detail-add-cart-btn');
            const qtyInput = document.getElementById('detail-qty-input');
            const minusBtn = document.getElementById('detail-qty-minus');
            const plusBtn = document.getElementById('detail-qty-plus');

            minusBtn.addEventListener('click', () => {
                let val = parseInt(qtyInput.value);
                if (val > 1) qtyInput.value = val - 1;
            });

            plusBtn.addEventListener('click', () => {
                let val = parseInt(qtyInput.value);
                qtyInput.value = val + 1;
            });

            detailAddCartBtn.addEventListener('click', () => {
                const quantityToAdd = parseInt(qtyInput.value) || 1;
                const existingItem = cartItems.find(i => i.id === data.name);

                const originalText = detailAddCartBtn.innerHTML;
                detailAddCartBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Adding...";
                detailAddCartBtn.disabled = true;

                setTimeout(() => {
                    if (existingItem) {
                        existingItem.quantity += quantityToAdd;
                    } else {
                        cartItems.push({
                            id: data.name,
                            name: data.name,
                            price: data.price,
                            img: images[0],
                            quantity: quantityToAdd
                        });
                    }

                    renderCart();

                    // Show toast
                    const toastMsg = document.getElementById('toast-message');
                    toastMsg.textContent = `${quantityToAdd} item(s) added to cart`;
                    toast.classList.add('show');
                    setTimeout(() => {
                        toast.classList.remove('show');
                        // Reset toast message immediately after hiding
                        setTimeout(() => toastMsg.textContent = 'Item added to cart', 300);
                    }, 3000);

                    detailAddCartBtn.innerHTML = "<i class='bx bx-check'></i> Added";
                    detailAddCartBtn.style.backgroundColor = 'var(--secondary)';
                    detailAddCartBtn.style.borderColor = 'var(--secondary)';
                    detailAddCartBtn.style.color = 'white';

                    setTimeout(() => {
                        detailAddCartBtn.innerHTML = originalText;
                        detailAddCartBtn.style = '';
                        detailAddCartBtn.disabled = false;
                    }, 2000);

                    openCart(); // Open cart to show additions
                }, 600);
            });

        } else {
            document.getElementById('detail-title').textContent = 'Product Not Found';
            document.getElementById('detail-price').style.display = 'none';
            document.getElementById('detail-add-cart-btn').style.display = 'none';
        }
    }

    /* ==========================================
       9. Product Slider Logic
       ========================================== */
    const sliderTrack = document.getElementById('slider-track');
    const prevArrow = document.querySelector('.prev-arrow');
    const nextArrow = document.querySelector('.next-arrow');

    if (sliderTrack && prevArrow && nextArrow) {
        let isDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;
        let animationID;
        let currentIndex = 0;

        const sliderCards = Array.from(document.querySelectorAll('.slider-card'));
        const totalItems = sliderCards.length;

        const getCardWidth = () => {
            if (sliderCards.length === 0) return 0;
            // Get card width + gap
            const gap = parseFloat(window.getComputedStyle(sliderTrack).gap) || 0;
            return sliderCards[0].offsetWidth + gap;
        };

        const updateSliderPosition = () => {
            sliderTrack.style.transform = `translateX(${currentTranslate}px)`;
        };

        const slideTo = (index) => {
            const cardWidth = getCardWidth();
            const visibleItems = Math.floor(sliderTrack.parentElement.offsetWidth / cardWidth);
            const maxIndex = Math.max(0, totalItems - visibleItems);

            if (index < 0) index = 0;
            if (index > maxIndex) index = 0; // Loop back to start

            currentIndex = index;
            currentTranslate = -(currentIndex * cardWidth);
            prevTranslate = currentTranslate;
            sliderTrack.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
            updateSliderPosition();
        };

        nextArrow.addEventListener('click', () => {
            const cardWidth = getCardWidth();
            const visibleItems = Math.floor(sliderTrack.parentElement.offsetWidth / cardWidth);
            const maxIndex = Math.max(0, totalItems - visibleItems);

            if (currentIndex >= maxIndex) {
                slideTo(0);
            } else {
                slideTo(currentIndex + 1);
            }
        });

        prevArrow.addEventListener('click', () => {
            if (currentIndex <= 0) {
                const cardWidth = getCardWidth();
                const visibleItems = Math.floor(sliderTrack.parentElement.offsetWidth / cardWidth);
                const maxIndex = Math.max(0, totalItems - visibleItems);
                slideTo(maxIndex);
            } else {
                slideTo(currentIndex - 1);
            }
        });

        // Auto slide
        let autoSlideInterval = setInterval(() => {
            nextArrow.click();
        }, 4000);

        const sliderContainer = document.getElementById('slider-track-container');
        if (sliderContainer) {
            sliderContainer.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
            sliderContainer.addEventListener('mouseleave', () => {
                autoSlideInterval = setInterval(() => {
                    nextArrow.click();
                }, 4000);
            });

            // Touch support
            sliderContainer.addEventListener('touchstart', touchStart);
            sliderContainer.addEventListener('touchend', touchEnd);
            sliderContainer.addEventListener('touchmove', touchMove);
            sliderContainer.addEventListener('mousedown', touchStart);
            sliderContainer.addEventListener('mouseup', touchEnd);
            sliderContainer.addEventListener('mouseleave', () => {
                if (isDragging) touchEnd();
            });
            sliderContainer.addEventListener('mousemove', touchMove);
        }

        function getPositionX(event) {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        }

        function touchStart(event) {
            sliderTrack.style.transition = 'none';
            isDragging = true;
            startPos = getPositionX(event);
            animationID = requestAnimationFrame(animation);
        }

        function touchMove(event) {
            if (isDragging) {
                const currentPosition = getPositionX(event);
                currentTranslate = prevTranslate + currentPosition - startPos;
            }
        }

        function touchEnd() {
            isDragging = false;
            cancelAnimationFrame(animationID);
            const movedBy = currentTranslate - prevTranslate;

            if (movedBy < -100) nextArrow.click();
            else if (movedBy > 100) prevArrow.click();
            else slideTo(currentIndex); // Snap back to original position if short swipe
        }

        function animation() {
            updateSliderPosition();
            if (isDragging) requestAnimationFrame(animation);
        }

        // Handle window resize
        window.addEventListener('resize', () => {
            slideTo(0); // Reset position on resize to avoid buggy bounds
        });
    }

    /* ==========================================
       10. Animated Stats Counter Logic
       ========================================== */
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasCounted = false;

    if (statNumbers.length > 0) {
        // Find if the stats section is in viewport
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !hasCounted) {
                    hasCounted = true;
                    // Start animations for each stat
                    statNumbers.forEach(stat => {
                        const target = +stat.getAttribute('data-target');
                        const duration = 2000; // 2 seconds
                        const increment = target / (duration / 16); // 16ms per frame ~60fps

                        let current = 0;
                        const updateCounter = () => {
                            current += increment;
                            if (current < target) {
                                stat.innerText = Math.ceil(current);
                                requestAnimationFrame(updateCounter);
                            } else {
                                stat.innerText = target;
                            }
                        };
                        updateCounter();
                    });
                }
            });
        }, { threshold: 0.5 }); // Trigger when 50% of the section is visible

        const statsSection = document.getElementById('stats');
        if (statsSection) {
            statsObserver.observe(statsSection);
        }
    }

});
