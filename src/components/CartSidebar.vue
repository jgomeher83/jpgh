<template>
  <!-- Overlay -->
  <transition name="fade">
    <div v-if="isOpen" class="cart-overlay" @click="closePopup">
      <transition name="slide-right">
        <aside v-if="isOpen" class="cart-sidebar" @click.stop>
          <!-- Header -->
          <header class="sidebar-header">
            <h2>Tu Carrito</h2>
            <button class="close-btn" @click="closePopup" aria-label="Cerrar">✕</button>
          </header>

          <!-- Body -->
          <section class="sidebar-body">
            <div v-if="cart.length === 0" class="empty">Tu carrito está vacío 🛒</div>

            <div v-else class="items">
              <div v-for="item in cart" :key="item.id" class="item">
                <img :src="item.image" alt="" class="thumb" />
                <div class="info">
                  <p class="name">{{ item.name }}</p>
                  <p class="meta">{{ formatPrice(item.price) }} c/u</p>
                  <div class="qty">
                    <button @click="decrement(item.id)" :disabled="qty(item) <= 1" aria-label="Disminuir">−</button>
                    <span>{{ qty(item) }}</span>
                    <button @click="increment(item.id)" aria-label="Aumentar">+</button>
                  </div>
                </div>

                <p class="line-total">{{ formatPrice(item.price * qty(item)) }}</p>

                <!-- X eliminar item -->
                <button class="remove-item" @click="remove(item.id)" aria-label="Eliminar este producto"
                  title="Eliminar">
                  ×
                </button>
              </div>
            </div>
          </section>

          <!-- Footer -->
          <footer v-if="cart.length > 0" class="sidebar-footer">
            <div class="subtotal">
              <span>Subtotal</span>
              <span>{{ formatPrice(cartTotal) }}</span>
            </div>

            <router-link to="/cart" class="btn btn-secondary" @click="closePopup">
              Ir al Carrito
            </router-link>
            <button class="btn-clear-cart" @click="clearAndClose">
              Vaciar carrito
            </button>
          </footer>
        </aside>
      </transition>
    </div>
  </transition>

  <!-- Modal Confirmar Vaciar Carrito -->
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
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '@/store'

const store = useStore()

// estado
const isOpen = computed(() => store.isCartOpen)
const cart = computed(() => store.cart)
const cartTotal = computed(() => store.cartTotal)
const isProcessing = ref(false)
const errorMessage = ref('')

// helpers
const qty = (item) =>
  store.effectiveQty ? store.effectiveQty(item) : (item.recipients?.length || item.quantity || 1)

function closePopup() { store.isCartOpen = false }
function increment(id) {
  if (store.incrementQty) return store.incrementQty(id)
  const cur = store.cart.find(i => i.id === id)?.quantity || 1
  store.updateQuantity(id, cur + 1)
}
function decrement(id) {
  if (store.decrementQty) return store.decrementQty(id)
  const cur = store.cart.find(i => i.id === id)?.quantity || 1
  if (cur > 1) store.updateQuantity(id, cur - 1)
}
function remove(id) { store.removeFromCart(id) }

function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(value)
}

function goToWhatsApp() {
  try {
    if (!cart.value.length) {
      alert('El carrito está vacío.')
      return
    }
    const phone = '573206348744'
    const lines = cart.value.map(item => {
      const q = qty(item)
      return `-${q}x ${item.name || item.id} → $${formatPrice(item.price * q)}`
    })
    const message =
      `Hola, quiero hacer un pedido:\n${lines.join('\n')}\nSubtotal: ${formatPrice(cartTotal.value)}`
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  } catch (e) {
    console.error('❌ Error WhatsApp:', e)
    errorMessage.value = 'Ocurrió un error al abrir WhatsApp.'
  }
}

function payNow() {
  if (isProcessing.value) return
  isProcessing.value = true
  goToWhatsApp()
  isProcessing.value = false
  closePopup()
}

// modal confirmar vaciar
const showClearCartConfirm = ref(false)

function clearAndClose() {
  if (store.cart.length === 0) return
  showClearCartConfirm.value = true
}

function confirmClearCart() {
  store.clearCart()
  showClearCartConfirm.value = false
  store.isCartOpen = false
}

function cancelClearCart() {
  showClearCartConfirm.value = false
}
</script>


<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, .5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.modal {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, .25);
}

.modal.small {
  max-width: 320px;
  text-align: center;
}

.modal h2 {
  margin-top: 0;
  font-size: 18px;
  font-weight: 600;
}

.modal .subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 10px 0 20px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-danger {
  background: #ef4444;
  color: #fff;
  padding: 8px 14px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}

.btn-danger:hover {
  background: #dc2626;
}

.btn-secondary {
  background: #e5e7eb;
  color: #111827;
  padding: 8px 14px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}

.cart-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, .5);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  z-index: 9999
}

.cart-sidebar {
  width: 380px;
  max-width: 90vw;
  height: 100%;
  background: #fff;
  box-shadow: -10px 0 30px rgba(0, 0, 0, .25);
  display: flex;
  flex-direction: column
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #eee
}

.sidebar-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 20px;
  color: #6b7280;
  cursor: pointer
}

.close-btn:hover {
  color: #ef4444
}

.sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px
}

.empty {
  text-align: center;
  color: #6b7280;
  padding: 24px 0
}

.items {
  padding-right: 4px
}

.item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #eee;
  padding: 10px 0
}

.thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 8px
}

.info {
  flex: 1;
  min-width: 0
}

.name {
  margin: 0;
  font-weight: 600
}

.meta {
  margin: 2px 0 8px;
  color: #6b7280;
  font-size: 13px
}

.qty {
  display: flex;
  align-items: center;
  gap: 8px
}

.qty button {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #ddd;
  background: #f8f8f8;
  cursor: pointer
}

.qty button:disabled {
  opacity: .5;
  cursor: not-allowed
}

.line-total {
  margin-left: auto;
  font-weight: 600;
  white-space: nowrap
}

.sidebar-footer {
  border-top: 1px solid #eee;
  padding: 12px 16px 16px
}

.subtotal {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  margin-bottom: 10px
}

/* Botones (versión compacta) */
.btn {
  display: block;
  width: 100%;
  text-align: center;
  padding: 8px 10px;
  border-radius: 8px;
  text-decoration: none;
  user-select: none;
  transition: background .2s, color .2s, transform .05s;
  margin-top: 6px;
  font-size: 13px
}

.btn:active {
  transform: scale(.99)
}

.btn-primary {
  background: #2563eb;
  color: #fff
}

.btn-primary:hover {
  background: #1d4ed8
}

.btn-secondary {
  background: #e5e7eb;
  color: #111827
}

.btn-secondary:hover {
  background: #d1d5db
}

.btn-clear-cart {
  width: 100%;
  margin-top: 6px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #ef4444;
  background: #fff;
  color: #dc2626;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .2s, color .2s, border-color .2s, transform .04s;
  font-size: 13px
}

.btn-clear-cart:hover {
  background: #fff5f5;
  color: #b91c1c;
  border-color: #dc2626
}

.btn-clear-cart:active {
  transform: translateY(1px)
}

.btn-clear-cart:disabled {
  opacity: .6;
  cursor: not-allowed
}

/* Botón X de cada item */
.remove-item {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 28px;
  height: 28px;
  line-height: 26px;
  text-align: center;
  border-radius: 9999px;
  border: 1px solid #020202;
  background: #fff;
  color: #000;
  font-size: 18px;
  cursor: pointer;
  transition: background .15s, color .15s, transform .05s
}

.remove-item:hover {
  background: #fee2e2
}

.remove-item:active {
  transform: translateY(1px)
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity .25s ease
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform .28s ease
}

.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%)
}
</style>
