// Array de productos
const productos = [
    { id: 1, nombre: "Mouse Inalámbrico", precio: 50000, icon: "fa-computer-mouse" },
    { id: 2, nombre: "Teclado Mecánico RGB", precio: 120000, icon: "fa-keyboard" },
    { id: 3, nombre: "Monitor Gaming 24\"", precio: 250000, icon: "fa-desktop" },
    { id: 4, nombre: "Auriculares 7.1", precio: 85000, icon: "fa-headphones" },
    { id: 5, nombre: "Silla Gamer Ergonómica", precio: 350000, icon: "fa-chair" },
    { id: 6, nombre: "Mousepad XL Ultra", precio: 25000, icon: "fa-square" },
    { id: 7, nombre: "Micrófono Condensador USB", precio: 95000, icon: "fa-microphone" },
    { id: 8, nombre: "Cámara Web Full HD", precio: 110000, icon: "fa-camera" }
];

// Estado del carrito (se lee de localStorage o se inicializa vacío)
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Elementos del DOM
const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const cartIcon = document.getElementById("cartIcon");
const cartCount = document.getElementById("cartCount");
const cartPanel = document.getElementById("cartPanel");
const closeCartBtn = document.getElementById("closeCartBtn");
const overlay = document.getElementById("overlay");
const cartItemsContainer = document.getElementById("cartItems");
const totalAmountEl = document.getElementById("totalAmount");
const checkoutBtn = document.getElementById("checkoutBtn");

// Utilidad para formatear moneda
const formatoMoneda = (valor) => {
    return new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", minimumFractionDigits: 0 }).format(valor);
};

// Mostrar productos
function renderProductos(lista) {
    productsGrid.innerHTML = "";
    
    if(lista.length === 0) {
        productsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); font-size: 1.1rem; padding: 2rem;">No se encontraron productos que coincidan con tu búsqueda.</p>`;
        return;
    }

    lista.forEach(producto => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <div class="product-img">
                <i class="fa-solid ${producto.icon}"></i>
            </div>
            <div class="product-info">
                <h3 class="product-title">${producto.nombre}</h3>
                <p class="product-price">${formatoMoneda(producto.precio)}</p>
                <button class="add-btn" onclick="agregarAlCarrito(${producto.id})">
                    <i class="fa-solid fa-cart-plus"></i> Añadir
                </button>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Inicializar la vista de productos
renderProductos(productos);

// Búsqueda dinámica
searchInput.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtrados = productos.filter(p => p.nombre.toLowerCase().includes(term));
    renderProductos(filtrados);
});

// Función para agregar al carrito
window.agregarAlCarrito = function(id) {
    const producto = productos.find(p => p.id === id);
    if(producto) {
        // En lugar de agruparlos por cantidad, la instrucción requiere "carrito.push(producto)"
        // Así que simplemente lo pusheamos, con un identificador único para poder borrar individualmente
        carrito.push({...producto, cartId: Date.now() + Math.random()});
        
        // Guardar en localStorage
        guardarCarrito();
        renderCarrito();
        
        // Animación de feedback
        cartIcon.style.transform = 'scale(1.2)';
        setTimeout(() => cartIcon.style.transform = 'scale(1)', 200);
    }
};

function eliminarDelCarrito(cartId) {
    carrito = carrito.filter(item => item.cartId !== cartId);
    guardarCarrito();
    renderCarrito();
    
    // Si se vacía estando abierto, opcionalmente podemos cerrar, pero mejor dejar que el usuario vea que está vacío.
}

function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

// Mostrar carrito
function renderCarrito() {
    cartItemsContainer.innerHTML = "";
    cartCount.textContent = carrito.length;

    if (carrito.length === 0) {
        cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Tu carrito está vacío.</p>`;
        totalAmountEl.textContent = formatoMoneda(0);
        return;
    }

    let total = 0;
    carrito.forEach(item => {
        total += item.precio;
        const itemEl = document.createElement("div");
        itemEl.className = "cart-item";
        itemEl.innerHTML = `
            <div class="item-details">
                <span class="item-name">${item.nombre}</span>
                <span class="item-price">${formatoMoneda(item.precio)}</span>
            </div>
            <button class="item-remove" onclick="eliminarDelCarrito(${item.cartId})" title="Eliminar artículo">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    totalAmountEl.textContent = formatoMoneda(total);
}

// Control visual del panel lateral del carrito
cartIcon.addEventListener("click", () => {
    cartPanel.classList.add("open");
    overlay.classList.add("visible");
});

function cerrarCarrito() {
    cartPanel.classList.remove("open");
    overlay.classList.remove("visible");
}

closeCartBtn.addEventListener("click", cerrarCarrito);
overlay.addEventListener("click", cerrarCarrito);

// Inicializar la vista del carrito
renderCarrito();

// Generar comprobante en PDF (jsPDF)
checkoutBtn.addEventListener("click", () => {
    if (carrito.length === 0) {
        alert("Agrega productos al carrito antes de generar un comprobante.");
        return;
    }

    // Verificar si jsPDF cargó correctamente
    if (!window.jspdf) {
        alert("La biblioteca para generar PDFs aún está cargando o no está disponible. Por favor, reintenta.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Título y Cabecera
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59); // var(--surface)
    doc.text("TechStore - Comprobante de Compra", 20, 20);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184); // var(--text-muted)
    const date = new Date().toLocaleString();
    doc.text(`Fecha: ${date}`, 20, 30);
    
    doc.setDrawColor(203, 213, 225); // Color de línea claro
    doc.line(20, 35, 190, 35);
    
    // Cabecera de la tabla
    let yPos = 45;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("Producto", 20, yPos);
    doc.text("Precio", 160, yPos);
    
    // Separador de la cabecera de la tabla
    doc.line(20, yPos + 3, 190, yPos + 3);
    
    doc.setFont("helvetica", "normal");
    yPos += 12;
    
    // Contenido de la tabla (Productos)
    let total = 0;
    carrito.forEach(item => {
        total += item.precio;
        // Nueva página si nos pasamos del alto
        if (yPos >= 270) {
            doc.addPage();
            yPos = 20;
        }
        doc.text(item.nombre, 20, yPos);
        doc.text(`Gs. ${item.precio.toLocaleString("es-PY")}`, 160, yPos);
        yPos += 10;
    });
    
    // Total
    doc.line(20, yPos + 5, 190, yPos + 5);
    yPos += 15;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(99, 102, 241); // var(--primary)
    doc.text(`Total a Pagar:`, 110, yPos);
    doc.text(`Gs. ${total.toLocaleString("es-PY")}`, 160, yPos);
    
    // Mensaje de Cierre
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(148, 163, 184); // var(--text-muted)
    doc.text("¡Gracias por su compra!", 20, yPos + 25);
    
    // Guardar el documento
    doc.save("comprobante_compra.pdf");
});
