const productos = [
    { id: 1, nombre: "The Last of Us Part II", precio: 49.99, categoria: "acción", imagen: "🎮" },
    { id: 2, nombre: "Cyberpunk 2077", precio: 39.99, categoria: "acción", imagen: "👾" },
    { id: 3, nombre: "FC 25", precio: 59.99, categoria: "deportes", imagen: "⚽" },
    { id: 4, nombre: "The Legend of Zelda", precio: 54.99, categoria: "aventura", imagen: "🛡️" },
    { id: 5, nombre: "Call of Duty: Modern Warfare", precio: 49.99, categoria: "acción", imagen: "🔫" },
    { id: 6, nombre: "NBA 2K25", precio: 59.99, categoria: "deportes", imagen: "🏀" },
    { id: 7, nombre: "God of War: Ragnarok", precio: 64.99, categoria: "acción", imagen: "⚔️" },
    { id: 8, nombre: "Animal Crossing", precio: 44.99, categoria: "aventura", imagen: "🏝️" }
];

let carrito = [];
let filtros = {
    categorias: ["acción", "aventura", "deportes"],
    precioMax: 100
};

const productsContainer = document.getElementById('products-container');
const cartCount = document.getElementById('cart-count');
const viewCartButton = document.getElementById('view-cart');
const cartModal = document.getElementById('cart-modal');
const closeCartButton = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutButton = document.getElementById('checkout-button');
const checkoutModal = document.getElementById('checkout-modal');
const closeCheckoutButton = document.getElementById('close-checkout');
const checkoutForm = document.getElementById('checkout-form');
const successMessage = document.getElementById('success-message');
const categoryFilters = document.querySelectorAll('.category-filter');
const priceRange = document.getElementById('price-range');
const priceValue = document.getElementById('price-value');

document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    cargarCarritoDesdeLocalStorage();
    actualizarCarritoUI();
    
    viewCartButton.addEventListener('click', mostrarCarrito);
    closeCartButton.addEventListener('click', () => cartModal.style.display = 'none');
    checkoutButton.addEventListener('click', mostrarCheckout);
    closeCheckoutButton.addEventListener('click', () => checkoutModal.style.display = 'none');
    
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        finalizarCompra();
    });
    
    categoryFilters.forEach(filter => {
        filter.addEventListener('change', actualizarFiltros);
    });
    
    priceRange.addEventListener('input', () => {
        const value = priceRange.value;
        priceValue.textContent = `Hasta $${value}`;
        filtros.precioMax = parseInt(value);
        cargarProductos();
    });
    
    precargarDatosFormulario();
});

function cargarProductos() {
    productsContainer.innerHTML = '';
    
    const productosFiltrados = productos.filter(producto => {
        return filtros.categorias.includes(producto.categoria) && producto.precio <= filtros.precioMax;
    });
    
    productosFiltrados.forEach(producto => {
        const productElement = document.createElement('div');
        productElement.className = 'product';
        productElement.innerHTML = `
            <div class="product-img">${producto.imagen}</div>
            <div class="product-info">
                <div class="product-title">${producto.nombre}</div>
                <div class="product-price">$${producto.precio.toFixed(2)}</div>
                <button class="add-button" data-id="${producto.id}">Agregar al carrito</button>
            </div>
        `;
        
        productsContainer.appendChild(productElement);
    });
    
    document.querySelectorAll('.add-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.getAttribute('data-id'));
            agregarAlCarrito(productId);
        });
    });
}

function agregarAlCarrito(productId) {
    const producto = productos.find(p => p.id === productId);
    const itemExistente = carrito.find(item => item.id === productId);
    
    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1,
            imagen: producto.imagen
        });
    }
    
    guardarCarritoEnLocalStorage();
    actualizarCarritoUI();
    
    alert(`¡${producto.nombre} agregado al carrito!`);
}

function actualizarCarritoUI() {
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    cartCount.textContent = `${totalItems} items`;
    
    if (cartModal.style.display === 'flex') {
        mostrarCarrito();
    }
}

function mostrarCarrito() {
    cartItemsContainer.innerHTML = '';
    
    if (carrito.length === 0) {
        cartItemsContainer.innerHTML = '<p>Tu carrito está vacío</p>';
        cartTotal.textContent = 'Total: $0';
        checkoutButton.disabled = true;
    } else {
        checkoutButton.disabled = false;
        
        let total = 0;
        
        carrito.forEach(item => {
            const itemTotal = item.precio * item.cantidad;
            total += itemTotal;
            
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <div>
                    <strong>${item.nombre}</strong>
                    <div>$${item.precio} x ${item.cantidad}</div>
                </div>
                <div>
                    <strong>$${itemTotal.toFixed(2)}</strong>
                    <button class="remove-button" data-id="${item.id}">Eliminar</button>
                </div>
            `;
            
            cartItemsContainer.appendChild(cartItemElement);
        });
        
        cartTotal.textContent = `Total: $${total.toFixed(2)}`;
        
        document.querySelectorAll('.remove-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.getAttribute('data-id'));
                eliminarDelCarrito(productId);
            });
        });
    }
    
    cartModal.style.display = 'flex';
}

function eliminarDelCarrito(productId) {
    const itemIndex = carrito.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        if (carrito[itemIndex].cantidad > 1) {
            carrito[itemIndex].cantidad--;
        } else {
            carrito.splice(itemIndex, 1);
        }
        
        guardarCarritoEnLocalStorage();
        actualizarCarritoUI();
    }
}

function mostrarCheckout() {
    cartModal.style.display = 'none';
    checkoutModal.style.display = 'flex';
    successMessage.style.display = 'none';
    checkoutForm.reset();
    precargarDatosFormulario();
}

function finalizarCompra() {
    setTimeout(() => {
        successMessage.style.display = 'block';
        checkoutForm.reset();
        
        carrito = [];
        guardarCarritoEnLocalStorage();
        actualizarCarritoUI();
        
        setTimeout(() => {
            checkoutModal.style.display = 'none';
        }, 3000);
    }, 1000);
}

function actualizarFiltros() {
    const categoriasSeleccionadas = [];
    
    categoryFilters.forEach(filter => {
        if (filter.checked) {
            categoriasSeleccionadas.push(filter.value);
        }
    });
    
    filtros.categorias = categoriasSeleccionadas;
    cargarProductos();
}

function guardarCarritoEnLocalStorage() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function cargarCarritoDesdeLocalStorage() {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    }
}

function precargarDatosFormulario() {
    const datosGuardados = localStorage.getItem('datosUsuario');
    if (datosGuardados) {
        const datos = JSON.parse(datosGuardados);
        document.getElementById('name').value = datos.nombre || '';
        document.getElementById('email').value = datos.email || '';
        document.getElementById('address').value = datos.direccion || '';
    }
    
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('change', guardarDatosFormulario);
    });
}

function guardarDatosFormulario() {
    const datosUsuario = {
        nombre: document.getElementById('name').value,
        email: document.getElementById('email').value,
        direccion: document.getElementById('address').value
    };
    
    localStorage.setItem('datosUsuario', JSON.stringify(datosUsuario));
}

window.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        cartModal.style.display = 'none';
    }
    if (e.target === checkoutModal) {
        checkoutModal.style.display = 'none';
    }
});