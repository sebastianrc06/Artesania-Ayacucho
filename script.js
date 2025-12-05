/**
 * script.js
 * Funcionalidades JavaScript para Artesanías Ayacucho
 * Versión Final: Incluye Carrito Dinámico, Filtros y Lógica de Checkout.
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Variables Globales y Configuración ---
    let cart = JSON.parse(localStorage.getItem('artesaniasCart')) || [];
    const SHIPPING_COST = 15.00; // Costo de envío

    // --- Referencias de Elementos del DOM (Comunes) ---
    const cartCount = document.getElementById('cartCount');
    const toastNotification = document.getElementById('toastNotification');
    const toastMessage = document.getElementById('toastMessage');
    const cartModalOverlay = document.getElementById('cartModalOverlay');
    const cartModal = document.getElementById('cartModal');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalElement = document.getElementById('cartTotal');
    const emptyCartBtn = document.getElementById('emptyCartBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Referencias a los elementos del CHECKOUT (si existen)
    const summaryItemsContainer = document.getElementById('summaryItemsContainer');
    const checkoutSubtotalElement = document.getElementById('checkoutSubtotal');
    const checkoutShippingElement = document.getElementById('checkoutShipping');
    const checkoutTotalFinalElement = document.getElementById('checkoutTotalFinal');
    const realizarPagoBtn = document.getElementById('realizarPagoBtn');

    // --- Data Mock para los Productos (Rutas confirmadas) ---
    const allProductsData = [
        { id: '1', name: 'Cerámica Andina Tradicional', price: 89.90, category: 'ceramica', img: 'img/ceramica.jpg' },
        { id: '2', name: 'Tapiz Textil Andino', price: 149.90, category: 'textiles', img: 'img/Tapiz.jpg' },
        { id: '3', name: 'Retablo Ayacuchano', price: 199.90, category: 'retablos', img: 'img/Retablo.jpg' },
        { id: '4', name: 'Bufanda de Alpaca', price: 119.90, category: 'textiles', img: 'img/Bufanda.jpg' },
        { id: '5', name: 'Talla en Madera', price: 159.90, category: 'madera', img: 'img/Talla.jpg' },
        { id: '6', name: 'Joyería de Plata', price: 179.90, category: 'joyeria', img: 'img/Joyeria.jpg' }
    ];

    // ------------------------------------------
    // --- Funciones de Utilidad del Carrito ---
    // ------------------------------------------

    const saveCart = () => {
        localStorage.setItem('artesaniasCart', JSON.stringify(cart));
    };

    const updateCartCount = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }
    };

    const calculateSubtotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        if (cartTotalElement) {
            cartTotalElement.textContent = `S/ ${subtotal.toFixed(2)}`;
        }
        return subtotal;
    };

    const showToast = (message) => {
        if (!toastNotification) return;
        toastMessage.innerHTML = `✅ ${message}`;
        toastNotification.classList.add('show');
        setTimeout(() => {
            toastNotification.classList.remove('show');
        }, 3000);
    };

    // ------------------------------------
    // --- Renderizado del Modal del Carrito ---
    // ------------------------------------

    const renderCartItems = () => {
        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = '';

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p id="emptyCartMessage">Tu carrito está vacío.</p>';
        } else {
            cart.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                itemElement.setAttribute('data-id', item.id);

                itemElement.innerHTML = `
                    <img src="${item.img}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p class="cart-item-price">S/ ${item.price.toFixed(2)}</p>
                        <div class="item-quantity">
                            <button class="quantity-btn" data-action="decrement" data-id="${item.id}">-</button>
                            <span class="item-qty">${item.quantity}</span>
                            <button class="quantity-btn" data-action="increment" data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <button class="delete-btn" data-id="${item.id}">❌</button>
                `;
                cartItemsContainer.appendChild(itemElement);
            });
        }

        calculateTotal();
    };

    // ----------------------------------------------------
    // --- Lógica del Carrito (Añadir, Quitar, Actualizar) ---
    // ----------------------------------------------------

    const handleAddToCart = (productId, productName, productPrice) => {
        const existingItem = cart.find(item => item.id === productId);
        const productData = allProductsData.find(p => p.id === productId);

        if (!productData) {
            console.error('Producto no encontrado en la data:', productId);
            return;
        }

        if (existingItem) {
            existingItem.quantity += 1;
            showToast(`Cantidad de ${productName} actualizada (+1)`);
        } else {
            cart.push({
                id: productId,
                name: productName,
                price: productPrice,
                quantity: 1,
                img: productData.img
            });
            showToast(`Producto agregado al carrito`);
        }

        saveCart();
        updateCartCount();
    };

    const handleUpdateQuantity = (productId, action) => {
        const itemIndex = cart.findIndex(item => item.id === productId);

        if (itemIndex > -1) {
            if (action === 'increment') {
                cart[itemIndex].quantity += 1;
            } else if (action === 'decrement') {
                cart[itemIndex].quantity -= 1;
                if (cart[itemIndex].quantity <= 0) {
                    cart.splice(itemIndex, 1);
                }
            }
        }

        saveCart();
        if (cartItemsContainer) renderCartItems();
        if (summaryItemsContainer) renderCheckoutSummary();
        updateCartCount();
        showToast("Cantidad actualizada en el carrito");
    };

    const handleDeleteItem = (productId) => {
        const itemIndex = cart.findIndex(item => item.id === productId);
        if (itemIndex > -1) {
            const productName = cart[itemIndex].name;
            cart.splice(itemIndex, 1);
            saveCart();

            if (cartItemsContainer) renderCartItems();
            if (summaryItemsContainer) renderCheckoutSummary();

            updateCartCount();
            showToast(`"${productName}" eliminado del carrito.`);
        }
    };

    // ----------------------------------------------------
    // --- Lógica de Checkout Dinámico (Sección 4) ---
    // ----------------------------------------------------

    const renderCheckoutSummary = () => {
        if (!summaryItemsContainer) return;

        summaryItemsContainer.innerHTML = '';
        const subtotal = calculateSubtotal();
        const totalShipping = cart.length > 0 ? SHIPPING_COST : 0.00;
        const totalCalculatedFinal = subtotal + totalShipping;

        if (cart.length === 0) {
            summaryItemsContainer.innerHTML = '<p>No hay productos en el carrito.</p>';
            if (checkoutShippingElement) checkoutShippingElement.textContent = `S/ 0.00`;
        } else {
            cart.forEach(item => {
                const itemTotal = (item.price * item.quantity).toFixed(2);

                const summaryItem = document.createElement('div');
                summaryItem.classList.add('summary-item');

                // Renderizado del ítem para el Checkout
                summaryItem.innerHTML = `
                    <div class="product-info-summary">
                        <img src="${item.img}" alt="${item.name}">
                        <div class="product-details">
                            <p>${item.name}</p>
                            <p>${item.quantity} x S/ ${item.price.toFixed(2)}</p>
                        </div>
                    </div>
                    <span class="product-subtotal">S/ ${itemTotal}</span>
                `;
                summaryItemsContainer.appendChild(summaryItem);
            });
            if (checkoutShippingElement) checkoutShippingElement.textContent = `S/ ${totalShipping.toFixed(2)}`;
        }

        // Actualizar totales en la interfaz de checkout
        if (checkoutSubtotalElement) checkoutSubtotalElement.textContent = `S/ ${subtotal.toFixed(2)}`;
        if (checkoutTotalFinalElement) checkoutTotalFinalElement.textContent = `S/ ${totalCalculatedFinal.toFixed(2)}`;
    };

    // -----------------------------------------------------
    // --- Funciones de Facturación (Generación de PDF) ---
    // -----------------------------------------------------

    const generarYImprimirFacturaPDF = () => {
        if (cart.length === 0) {
            alert("No hay productos para facturar.");
            return false;
        }

        // 1. Recolección de Datos de Facturación
        // Nota: Se asume que estos IDs existen en checkout.html
        const fullName = document.getElementById('full-name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        const city = document.getElementById('city').value;
        const cardName = document.getElementById('card-name').value;
        const cardNumber = document.getElementById('card-number').value;
        const expiry = document.getElementById('expiry').value;
        const cvv = document.getElementById('cvv').value;


        // Validar campos obligatorios (simulación rápida)
        if (!fullName || !email || !address || !city || !cardName || !cardNumber || !expiry || !cvv) {
            alert("Por favor, rellene todos los campos obligatorios antes de realizar el pago.");
            return false; // Detiene el proceso si faltan datos
        }

        // 2. Cálculo de Totales
        const subtotal = calculateSubtotal();
        const totalShipping = cart.length > 0 ? SHIPPING_COST : 0.00;
        const totalCalculatedFinal = subtotal + totalShipping;

        // --- INICIO DE GENERACIÓN PDF (jsPDF) ---
        // La librería jsPDF debe estar cargada en checkout.html
        if (typeof window.jspdf === 'undefined') {
            console.error("jsPDF no está cargado. Asegúrate de incluir el CDN en checkout.html.");
            alert("Error de PDF: Falta la librería jspdf. No se pudo generar la factura.");
            return false;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        let yOffset = 20;

        // Título
        doc.setFontSize(22);
        doc.setTextColor(230, 81, 0); // Color principal: Naranja quemado/terracota
        doc.text("Factura de Compra", 105, yOffset, null, null, "center");
        yOffset += 10;

        // Información de la Tienda
        doc.setFontSize(10);
        doc.setTextColor(102, 102, 102);
        doc.text("Artesanías Ayacucho", 20, yOffset);
        doc.text("RUC: 12345678901 (Simulado)", 20, yOffset + 5);
        doc.text("Email: info@artesaniasayacucho.pe", 20, yOffset + 10);
        doc.text(`Fecha de Compra: ${new Date().toLocaleDateString()}`, 20, yOffset + 15);
        yOffset += 30;

        // Título de Cliente y Dirección
        doc.setFontSize(14);
        doc.setTextColor(51, 51, 51);
        doc.text("Datos de Envío y Facturación", 20, yOffset);
        yOffset += 7;

        // Datos del Cliente
        doc.setFontSize(10);
        doc.text(`Nombre Completo: ${fullName}`, 20, yOffset);
        doc.text(`Email: ${email}`, 110, yOffset);
        yOffset += 5;
        doc.text(`Teléfono: ${phone}`, 20, yOffset);
        doc.text(`Dirección: ${address}`, 110, yOffset);
        yOffset += 5;
        doc.text(`Ciudad: ${city}`, 20, yOffset);
        yOffset += 15;

        // Título Resumen de Productos
        doc.setFontSize(14);
        doc.text("Resumen de Pedido", 20, yOffset);
        yOffset += 7;

        // Cabecera de la Tabla
        doc.setFontSize(10);
        doc.setFillColor(240, 240, 240);
        doc.rect(20, yOffset - 5, 170, 7, "F");
        doc.text("Producto", 22, yOffset);
        doc.text("Cantidad", 110, yOffset);
        doc.text("Precio Unit.", 140, yOffset);
        doc.text("Total", 175, yOffset, null, null, "right");
        yOffset += 5;

        // Lista de Productos
        doc.setFontSize(10);
        cart.forEach(item => {
            const itemTotal = (item.price * item.quantity).toFixed(2);
            doc.text(`${item.name}`, 22, yOffset);
            doc.text(`${item.quantity}`, 110, yOffset);
            doc.text(`S/ ${item.price.toFixed(2)}`, 140, yOffset);
            doc.text(`S/ ${itemTotal}`, 175, yOffset, null, null, "right");
            yOffset += 7;
        });

        yOffset += 10;
        // Línea divisoria
        doc.line(130, yOffset, 190, yOffset);
        yOffset += 5;

        // Totales Finales
        doc.text(`Subtotal:`, 140, yOffset);
        doc.text(`S/ ${subtotal.toFixed(2)}`, 190, yOffset, null, null, "right");
        yOffset += 5;
        doc.text(`Envío:`, 140, yOffset);
        doc.text(`S/ ${totalShipping.toFixed(2)}`, 190, yOffset, null, null, "right");
        yOffset += 8;

        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text(`TOTAL FINAL:`, 140, yOffset);
        doc.setTextColor(230, 81, 0); // Naranja
        doc.text(`S/ ${totalCalculatedFinal.toFixed(2)}`, 190, yOffset, null, null, "right");

        // 3. Generar y Guardar/Imprimir
        doc.save(`Factura_${fullName.split(' ')[0]}_${new Date().getTime()}.pdf`);

        // Simular impresión (abre el diálogo de impresión del navegador)
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');

        return true;
    };

    // ------------------------------------
    // --- Manejador de Eventos Global ---
    // ------------------------------------

    // Un solo manejador de clics en el documento para botones dinámicos (+, -, X) y modal
    document.addEventListener('click', (e) => {
        const target = e.target;

        // Manejar botones +/- y eliminar (funciona en modal y checkout si se implementan)
        if (target.classList.contains('quantity-btn') || target.classList.contains('delete-btn')) {
            const productId = target.getAttribute('data-id');

            if (target.classList.contains('quantity-btn')) {
                const action = target.getAttribute('data-action');
                handleUpdateQuantity(productId, action);
            } else if (target.classList.contains('delete-btn')) {
                handleDeleteItem(productId);
            }
        }

        // Manejar apertura/cierre del modal
        if (openCartBtn && cartModalOverlay) {
            if (target.id === 'openCartBtn' || target.closest('#openCartBtn')) {
                e.preventDefault();
                renderCartItems();
                cartModalOverlay.style.display = 'block';
                setTimeout(() => {
                    cartModal.classList.add('open');
                }, 10);
            } else if (target.id === 'closeCartBtn' || target.id === 'cartModalOverlay') {
                const closeCart = () => {
                    cartModal.classList.remove('open');
                    setTimeout(() => {
                        cartModalOverlay.style.display = 'none';
                    }, 400);
                };
                if (target.id === 'closeCartBtn' || target.id === 'cartModalOverlay') closeCart();
            }
        }
    });

    // -------------------------------
    // --- Event Listeners Específicos ---
    // -------------------------------

    // 1. Añadir al Carrito (desde cards de producto)
    document.querySelectorAll('.btn-add-cart').forEach(button => {
        button.addEventListener('click', (event) => {
            const productCard = event.target.closest('.product-card');
            if (productCard) {
                const productId = productCard.getAttribute('data-id');
                const productName = productCard.querySelector('h3').textContent;
                const priceText = productCard.querySelector('.price').textContent;
                const productPrice = parseFloat(priceText.replace('S/ ', '').replace(',', '.'));

                handleAddToCart(productId, productName, productPrice);
            }
        });
    });

    // 2. Vaciar Carrito
    if (emptyCartBtn) {
        emptyCartBtn.addEventListener('click', () => {
            if(confirm('¿Estás seguro que deseas vaciar todo el carrito?')) {
                cart = [];
                saveCart();
                if (cartItemsContainer) renderCartItems();
                if (summaryItemsContainer) renderCheckoutSummary();
                updateCartCount();
                showToast("Carrito vaciado correctamente.");
            }
        });
    }

    // 3. Redirección a Checkout
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (cart.length > 0) {
                saveCart();
                window.location.href = 'checkout.html';
            } else {
                alert('¡Tu carrito está vacío! Agrega productos antes de proceder.');
            }
        });
    }

    // 4. Lógica del Botón "Realizar Pago" en checkout.html
    if (realizarPagoBtn) {
        realizarPagoBtn.addEventListener('click', (e) => {
            e.preventDefault();

            // 1. Validar campos y Generar PDF
            const success = generarYImprimirFacturaPDF();

            // 2. Si la validación y generación fue exitosa, mostrar confirmación y limpiar carrito
            if (success) {
                // Notificación de Confirmación (usando toast y alert)
                showToast("¡Pago procesado con éxito! Generando factura...");

                // Mostrar alert final y limpiar el carrito para simular el fin de la compra
                setTimeout(() => {
                    alert("¡Compra exitosa! Se ha generado tu factura en PDF. Por favor, revisa tus descargas.");

                    cart = [];
                    saveCart();
                    updateCartCount();

                    // Opcional: Redirigir al inicio después de la compra
                    // window.location.href = 'index.html';

                }, 100); // Pequeño delay para asegurar que el toast se muestre
            }
        });
    }

    // 5. Funcionalidad de Filtro de Productos
    const filterContainer = document.querySelector('.product-filters');
    if (filterContainer) {
        const filterButtons = filterContainer.querySelectorAll('.filter-btn');
        const productCards = document.querySelectorAll('.catalog-products .product-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter');

                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                productCards.forEach(card => {
                    const category = card.getAttribute('data-category');

                    if (filter === 'todos' || category === filter) {
                        card.classList.remove('hidden');
                    } else {
                        card.classList.add('hidden');
                    }
                });
            });
        });
    }

    // --- Inicialización ---
    updateCartCount();

    // Renderizar resumen si estamos en la página de checkout
    if (summaryItemsContainer) {
        renderCheckoutSummary();
    }
});