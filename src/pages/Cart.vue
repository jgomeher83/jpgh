<template>
  <div class="cart-page">
    <div class="container">
      <h1>Tu Carrito de Compras</h1>

      <!-- CARRITO VACÍO -->
      <div v-if="cartItems.length === 0" class="empty-cart">
        <div class="empty-cart-content">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="empty-cart-icon">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <h2>Tu carrito está vacío</h2>
          <p>¡Aún no has agregado productos a tu carrito!</p>
          <router-link to="/products" class="btn-primary">
            Continuar comprando
          </router-link>
        </div>
      </div>

      <!-- CARRITO CON ITEMS -->
      <div v-else class="cart-container">
        <!-- LISTA DE ITEMS -->
        <div class="cart-items">
          <div class="cart-item" v-for="item in cartItems" :key="item.id">
            <div class="item-image">
              <router-link :to="`/products/${item.id}`">
                <img :src="item.image" :alt="item.name" @error="handleImageError">
              </router-link>
            </div>
            <div class="item-details">
              <h3>
                <router-link :to="`/products/${item.id}`" class="product-title-link">
                  {{ item.name }}
                </router-link>
              </h3>
              <p class="item-category">{{ formatCategory(item.category) }}</p>
              <div class="item-price">
                ${{ formatPrice(item.price) }}
                <span v-if="item.originalPrice" class="original-price">
                  ${{ formatPrice(item.originalPrice) }}
                </span>
              </div>
              <div class="item-quantity">
                <button @click="updateQuantity(item.id, qty(item) - 1)" :disabled="qty(item) <= 1"
                  class="quantity-btn">−</button>
                <span class="quantity">{{ qty(item) }}</span>
                <button @click="updateQuantity(item.id, qty(item) + 1)" class="quantity-btn">+</button>
              </div>
            </div>
            <button @click="removeItem(item.id)" class="remove-item" aria-label="Eliminar producto">X</button>
          </div>
        </div>

        <!-- RESUMEN -->
        <div class="order-summary">
          <h2>Resumen del pedido</h2>

          <div class="summary-row">
            <span>
              Subtotal ({{ totalRecipientes }} {{ totalRecipientes === 1 ? 'producto' : 'productos' }})
            </span>
            <span>${{ formatPrice(subtotal) }}</span>
          </div>

          <div class="summary-row">
            <span>Envío</span>
            <span>{{ shippingCost === 0 ? 'Por procesar' : `$${formatPrice(shippingCost)}` }}</span>
          </div>

          <div class="summary-row total">
            <span>Total</span>
            <span>${{ formatPrice(total) }}</span>
          </div>

          <button @click="openAddressForm" class="checkout-btn" :disabled="isProcessing">
            {{ isProcessing ? 'Procesando...' : 'Comprar' }}
          </button>
          <button @click="clearCartConfirm" class="clear-btn" :disabled="cartItems.length === 0">
            Vaciar carrito
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL DE DIRECCIÓN -->
    <div v-if="showAddressModal" class="modal-overlay">
      <div class="modal">
        <h2>Datos de Envío</h2>

        <!-- Direcciones guardadas -->
        <div v-if="addresses.length > 0 && !addingNew">
          <p class="subtitle">Selecciona una dirección de envío:</p>
          <ul class="address-list">
            <li v-for="addr in addresses" :key="addr.id">
              <label class="address-card">
                <input type="radio" v-model="selectedAddrId" :value="addr.id" />
                <div class="card-content">
                  <strong>{{ addr.address }}</strong>
                  <span>{{ addr.barrio }} – {{ addr.city }}</span>
                </div>
              </label>
            </li>
          </ul>

          <!-- Botón para añadir nueva dirección -->
          <div class="add-address-wrapper">
            <button @click="addingNew = true" class="add-address-btn">
              + Usar nueva dirección
            </button>
          </div>

          <!-- Acciones -->
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showAddressModal = false">
              Cancelar
            </button>
            <button type="button" class="btn-primary" @click="placeOrderWithSelected">
              Confirmar Pedido
            </button>
          </div>

        </div>

        <!-- Nueva dirección -->
        <div v-else>
          <form @submit.prevent="placeOrder" class="address-form">
            <input v-model="shippingForm.address" placeholder="Dirección (calle, número)" required />
            <input v-model="shippingForm.barrio" placeholder="Barrio / Sector" required />
            <input v-model="shippingForm.city" placeholder="Ciudad" required />
            <input v-model="shippingForm.department" placeholder="Departamento / Provincia" required />
            <input v-model="shippingForm.phone" placeholder="Teléfono de contacto" required />
            <textarea v-model="shippingForm.notes" placeholder="Indicaciones adicionales"></textarea>

            <div class="modal-actions">
              <button type="button" @click="addingNew = false">Volver</button>
              <button type="submit" class="btn-primary">Guardar y Confirmar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
<!-- MODAL CONFIRMAR VACIAR CARRITO -->
<div v-if="showClearCartConfirm" class="modal-overlay">
  <div class="modal small">
    <h2>¿Vaciar carrito?</h2>
    <p class="subtitle">Se eliminarán todos los productos de tu carrito.</p>
    <div class="modal-actions">
      <button type="button" class="btn-secondary" @click="cancelClearCart">
        Cancelar
      </button>
      <button type="button" class="btn-danger" @click="confirmClearCart">
        Sí, vaciar
      </button>
    </div>
  </div>
</div>




  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '@/store'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()
const isProcessing = ref(false)
const showAddressModal = ref(false)

/* STATE direcciones */
const addresses = ref([])          // direcciones guardadas del user
const selectedAddrId = ref(null)   // dirección seleccionada
const addingNew = ref(false)       // alternar entre lista y formulario

/* Carrito */
const cartItems = computed(() => store.cart)
const subtotal = computed(() => store.cartTotal)
const shippingCost = computed(() => (subtotal.value >= 1000 ? 0 : 15.99))
const total = computed(() => subtotal.value + shippingCost.value)
const totalRecipientes = computed(() => cartItems.value.reduce((acc, item) => acc + qty(item), 0))

/* Formulario */
const shippingForm = ref({
  address: '',
  barrio: '',
  city: '',
  department: '',
  phone: '',
  notes: ''
})

/* Helpers */
const qty = (item) => store.effectiveQty(item)
const updateQuantity = (id, newQty) => store.setQuantity(id, newQty)
const removeItem = (id) => store.removeFromCart(id)
const clearCartConfirm = () => {
  if (cartItems.value.length) {
    showClearCartConfirm.value = true
  }
}

const formatPrice = (n) => Number(n).toLocaleString('es-CO', { minimumFractionDigits: 2 })
const formatCategory = (category) => category ? category[0].toUpperCase() + category.slice(1) : ''
const handleImageError = (e) => { e.target.src = 'https://placehold.co/300x300/png?text=Imagen+no+disponible' }

/* Abrir modal */
const openAddressForm = async () => {
  if (!store.user) {
    alert('Debes iniciar sesión para continuar')
    router.push('/login')
    return
  }
  // cargar direcciones desde backend
  addresses.value = await store.fetchAddresses()
  addingNew.value = addresses.value.length === 0
  showAddressModal.value = true
}

/* Confirmar pedido usando dirección nueva */
const placeOrder = async () => {
  try {
    isProcessing.value = true
    const created = await store.createOrderFromCartRemote({
      shippingData: shippingForm.value,
      shippingCost: shippingCost.value,
      currency: 'COP'
    })
    // guardar dirección nueva en backend
    await store.saveAddress(shippingForm.value)
    afterOrder(created)
  } catch (err) {
    console.error('❌ Comprar:', err)
    alert('No se pudo crear la orden.')
  } finally {
    isProcessing.value = false
  }
}
/* vaciar carrito */
const showClearCartConfirm = ref(false)

const confirmClearCart = () => {
  store.clearCart()
  showClearCartConfirm.value = false
}

const cancelClearCart = () => {
  showClearCartConfirm.value = false
}
const cancelNewAddress = () => {
  if (addresses.value.length > 0) {
    addingNew.value = false   // volver a la lista
  } else {
    showAddressModal.value = false // cerrar modal si no hay direcciones
  }
}

/* Confirmar pedido usando dirección seleccionada */
const placeOrderWithSelected = async () => {
  try {
    if (!selectedAddrId.value) {
      alert('Selecciona una dirección para continuar')
      return
    }
    isProcessing.value = true
    const addr = addresses.value.find(a => a.id === selectedAddrId.value)
    const created = await store.createOrderFromCartRemote({
      shippingData: addr,
      shippingCost: shippingCost.value,
      currency: 'COP'
    })
    afterOrder(created)
  } catch (err) {
    console.error('❌ Comprar:', err)
    alert('No se pudo crear la orden.')
  } finally {
    isProcessing.value = false
  }
}

/* Comportamiento después de crear orden */
const afterOrder = (created) => {
  const phoneDest = '573206348744'
  const url = `https://wa.me/${phoneDest}?text=Orden%20#${created.id}%20creada!`
  window.open(url, '_blank')
  showAddressModal.value = false
  // router.push('/myorders')
}
</script>


<style scoped>
.modal.small {
  max-width: 360px;
  text-align: center;
}

.btn-danger {
  background: #ef4444;
  color: #fff;
  font-weight: 600;
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.25s ease;
}

.btn-danger:hover {
  background: #dc2626;
}


.subtitle {
  color: #4b5563;
  font-size: 0.95rem;
  margin-bottom: 1rem;
}

/* Lista de direcciones */
.address-list {
  list-style: none;
  padding: 0;
  margin: 1rem 0 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* Tarjeta de dirección */
.address-card {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  background: #f9fafb;
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
}

.address-card:hover {
  border-color: #6366f1;
  background: #f3f4ff;
  transform: scale(1.01);
}

/* Input radio oculto */
.address-card input[type="radio"] {
  display: none;
}

/* Contenido dentro de la tarjeta */
.card-content {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
}

.card-content strong {
  color: #111827;
  font-weight: 600;
}

/* Efecto cuando está seleccionada */
.address-card input[type="radio"]:checked~.card-content {
  border-left: 4px solid #6366f1;
  padding-left: 0.75rem;
  background: #eef2ff;
  border-radius: 6px;
  transition: all 0.3s ease;
}

/* ✔ Animado en selección */
.address-card input[type="radio"]:checked~.card-content::after {
  content: "✔";
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  background: #6366f1;
  color: #fff;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  animation: pop 0.25s ease;
}

@keyframes pop {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* Botón añadir nueva dirección */
.add-address-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  border: 2px dashed #6366f1;
  background: #f9fafb;
  border-radius: 10px;
  padding: 0.9rem;
  font-weight: 600;
  color: #6366f1;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-address-btn:hover {
  background: #eef2ff;
  box-shadow: 0 0 10px rgba(99, 102, 241, 0.2);
}

/* Formulario de nueva dirección */
.address-form input,
.address-form textarea {
  width: 100%;
  margin-bottom: 0.75rem;
  padding: 0.6rem 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.address-form input:focus,
.address-form textarea:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  outline: none;
}



/* ================== MODAL ================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.25s ease;
}

.modal {
  background: #fff;
  padding: 1.8rem;
  border-radius: 12px;
  max-width: 420px;
  width: 100%;
  animation: slideUp 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* ================== CARRITO ================== */
.cart-page {
  padding: 2rem 0 4rem;
  min-height: 70vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

h1 {
  font-size: 2rem;
  margin-bottom: 2rem;
  color: #111827;
  text-align: center;
  font-weight: 700;
}

/* Carrito vacío */
.empty-cart {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 50vh;
  text-align: center;
  animation: fadeIn 0.3s ease;
}

.empty-cart-content {
  max-width: 400px;
  padding: 2rem;
}

.empty-cart-icon {
  color: #cbd5e0;
  margin-bottom: 1.5rem;
  font-size: 3rem;
}

.empty-cart h2 {
  font-size: 1.6rem;
  margin-bottom: 0.5rem;
  color: #2d3748;
}

.empty-cart p {
  color: #6b7280;
  margin-bottom: 1.5rem;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(90deg, #16a34a, #15803d);
  color: white;
  padding: 0.8rem 1.6rem;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.25s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
}

/* Carrito con items */
.cart-container {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
  margin-top: 2rem;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.cart-item {
  display: flex;
  gap: 1.5rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: relative;
  flex-wrap: wrap;
  transition: transform 0.2s;
}

.cart-item:hover {
  transform: translateY(-2px);
}

/* Imagen */
.item-image {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s;
}

.item-image img:hover {
  transform: scale(1.05);
}

/* Detalles */
.item-details {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-title-link {
  color: #111827;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s ease;
}

.product-title-link:hover {
  color: #6366f1;
  text-decoration: underline;
}

.remove-item {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  background: none;
  border: none;
  font-size: 1.3rem;
  color: #9ca3af;
  cursor: pointer;
  transition: color 0.2s, transform 0.2s;
}

.remove-item:hover {
  color: #ef4444;
  transform: scale(1.1);
}

/* Precios */
.item-category {
  font-size: 0.85rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.item-price {
  font-size: 1.2rem;
  font-weight: 700;
  color: #111827;
}

.original-price {
  text-decoration: line-through;
  color: #9ca3af;
  font-size: 0.9rem;
  margin-left: 0.5rem;
}

/* Cantidad */
.item-quantity {
  display: flex;
  align-items: center;
  margin-top: auto;
  gap: 0.5rem;
}

.quantity-btn {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 50%;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.2s;
}

.quantity-btn:hover:not(:disabled) {
  background: #e0e7ff;
  border-color: #6366f1;
  color: #4f46e5;
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity {
  width: 40px;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
}

/* Resumen del pedido */
.order-summary {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: fit-content;
  position: sticky;
  top: 2rem;
}

.order-summary h2 {
  font-size: 1.3rem;
  margin-bottom: 1.2rem;
  color: #111827;
  font-weight: 700;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.95rem;
}

.summary-row.total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #111827;
  border-top: 2px solid #d1d5db;
  padding-top: 1rem;
  margin-top: 1rem;
}

/* Botón checkout */
.checkout-btn {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(90deg, #1821cf, #1821cf);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 1.2rem;
  transition: all 0.3s ease;
}

.checkout-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
}

.checkout-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.clear-btn {
  width: 100%;
  margin-top: .5rem;
  background: #fff;
  border: 1px solid #ef4444;
  color: #ef4444;
  padding: .8rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.clear-btn:hover {
  background: #fef2f2;
}

.clear-btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

/* Responsivo */
@media (max-width: 1024px) {
  .cart-container {
    grid-template-columns: 1fr 300px;
  }
}

@media (max-width: 768px) {
  .cart-container {
    grid-template-columns: 1fr;
  }

  .order-summary {
    position: static;
    margin-top: 2rem;
  }

  .cart-item {
    flex-direction: column;
  }

  .item-image {
    width: 100%;
    height: auto;
  }
}

@media (max-width: 576px) {
  .cart-item {
    padding: 1rem;
  }

  .btn-primary,
  .checkout-btn {
    padding: 0.75rem 1rem;
  }
}

/* Wrapper para separar el botón "Usar nueva dirección" */
.add-address-wrapper {
  margin-bottom: 1.5rem;
  /* 🔑 separa del bloque inferior */
}

/* Acciones: Cancelar y Confirmar bien separados */
.modal-actions {
  display: flex;
  justify-content: space-between;
  /* 🔑 cada uno a un lado */
  gap: 1rem;
  margin-top: 1rem;
}

/* Botones dentro del modal */
.modal-actions button {
  flex: 1;
  /* 🔑 que ambos crezcan igual */
  padding: 0.75rem 1.2rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.modal-actions .btn-primary {
  background: #6366f1;
  color: #fff;
}

.modal-actions .btn-primary:hover {
  background: #4f46e5;
}

.modal-actions .btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.modal-actions .btn-secondary:hover {
  background: #e5e7eb;
}

/* Responsive: botones en columna en pantallas chicas */
@media (max-width: 480px) {
  .modal-actions {
    flex-direction: column;
  }
}
</style>
