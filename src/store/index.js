// /src/store/index.js
import { defineStore } from 'pinia'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { getUserProfile, isUserAdmin } from '@/services/backend'

const API_BASE_URL = 'https://api.apuntatealpaseo.com.co'
const API_BASE_URL_DEV = 'http://localhost:8000'

export const useStore = defineStore('main', {
  state: () => ({
    // UI
    isLoading: false,
    isCartOpen: false,

    // Catálogo
    products: [],
    productsById: {},
    priceRange: [],
    sortBy: null,

    // Usuario y roles
    user: null,

    // Carrito
    cart: [],

    // Órdenes
    orders: [],
    adminOrders: [],

    // Direcciones guardadas
    addresses: []
  }),

  getters: {
    effectiveQty: (state) => (item) => {
      const recips = Array.isArray(item.recipients) ? item.recipients.length : 0
      if (recips > 0) return recips
      return item.quantity ?? 1
    },

    cartCount(state) {
      return state.cart.reduce((sum, it) => sum + this.effectiveQty(it), 0)
    },

    cartTotal(state) {
      return state.cart.reduce((sum, it) => sum + (it.price * this.effectiveQty(it)), 0)
    },

    isAdmin: (state) => state.user?.isAdmin || false
  },

  actions: {
    // =========================
    // UI
    // =========================
    toggleCart() {
      this.isCartOpen = !this.isCartOpen
    },

    // =========================
    // CART
    // =========================
    _ensureRecipientsArray(item) {
      if (!Array.isArray(item.recipients)) item.recipients = []
    },

    _syncItemQty(item, newQty) {
      const qty = Math.max(1, Number(newQty) || 1)
      item.quantity = qty
      this._ensureRecipientsArray(item)

      if (item.recipients.length < qty) {
        const toAdd = qty - item.recipients.length
        for (let i = 0; i < toAdd; i++) {
          item.recipients.push({ name: '', id: '' })
        }
      } else if (item.recipients.length > qty) {
        item.recipients.splice(qty)
      }
    },

    incrementQty(productId) {
      const item = this.cart.find(i => i.id === productId)
      if (!item) return
      const next = this.effectiveQty(item) + 1
      this._syncItemQty(item, next)
    },

    decrementQty(productId) {
      const item = this.cart.find(i => i.id === productId)
      if (!item) return
      const next = Math.max(1, this.effectiveQty(item) - 1)
      this._syncItemQty(item, next)
    },

    setQuantity(productId, qty) {
      const item = this.cart.find(i => i.id === productId)
      if (!item) return
      this._syncItemQty(item, qty)
    },

    addToCart(product) {
      const existing = this.cart.find(it => it.id === product.id)
      if (existing) {
        const add = product.quantity ?? 1
        this._syncItemQty(existing, this.effectiveQty(existing) + add)
      } else {
        const qty = product.quantity ?? 1
        const clone = { ...product }
        if (!Array.isArray(clone.recipients)) clone.recipients = []
        this._syncItemQty(clone, qty)
        this.cart.push(clone)
      }
    },

    removeFromCart(productId) {
      const i = this.cart.findIndex(it => it.id === productId)
      if (i !== -1) this.cart.splice(i, 1)
    },

    clearCart() {
      this.cart = []
    },

    // =========================
    // HELPERS API
    // =========================
    async _authHeaders(isJson = true) {
      const headers = {}
      const auth = getAuth()
      const current = auth.currentUser
      if (current) {
        try {
          // 👇 forzar refresh
          const token = await current.getIdToken(true)
          headers['Authorization'] = `Bearer ${token}`
        } catch (e) {
          console.error("⚠️ Error obteniendo token:", e)
        }
      }
      if (isJson) headers['Content-Type'] = 'application/json'
      return headers
    },
    

    _api(path) {
      return `${API_BASE_URL}${path}`
    },

    // =========================
    // ORDERS
    // =========================
    async fetchUserOrders() {
      try {
        if (!this.user) {
          this.orders = []
          return
        }
        const res = await fetch(this._api('/api/orders'), {
          headers: await this._authHeaders(true)
        })
        if (!res.ok) throw new Error(`GET /api/orders ${res.status}`)
        const data = await res.json()
        this.orders = Array.isArray(data) ? data : (data.orders || [])
      } catch (e) {
        console.error('❌ fetchUserOrders:', e)
      }
    },

    async fetchAdminOrders() {
      try {
        if (!this.isAdmin) {
          this.adminOrders = []
          console.log('❌ fetchAdminOrders: No es admin')
          return
        }
        const res = await fetch(this._api('/api/orders/admin'), {
          headers: await this._authHeaders(true)
        })
        if (!res.ok) throw new Error(`GET /api/orders/admin ${res.status}`)
        const data = await res.json()
        this.adminOrders = Array.isArray(data) ? data : (data.orders || [])
        console.log('✅ fetchAdminOrders: Admin orders fetched successfully', this.adminOrders)
      } catch (e) {
        console.error('❌ fetchAdminOrders:', e)
      }
    },

    async createOrderFromCartRemote({ shippingData = {}, shippingCost = 0, currency = 'COP' } = {}) {
      if (!this.cart.length) throw new Error('Carrito vacío')

      const items = this.cart.map(item => ({
        product_id: String(item.id),
        name: item.name || String(item.id),
        unit_price: Number(item.price || 0),
        qty: this.effectiveQty(item),
        image: item.image || ''
      }))

      const items_total = items.reduce((acc, it) => acc + it.unit_price * it.qty, 0)
      const shipping_cost = Number(shippingCost || 0)
      const grand_total = items_total + shipping_cost

      const payload = {
        currency,
        items_total,
        shipping_cost,
        grand_total,
        shipping_address: (shippingData.address || '').trim(),
        shipping_barrio: (shippingData.barrio || '').trim(),
        shipping_city: (shippingData.city || '').trim(),
        shipping_department: (shippingData.department || '').trim(),
        shipping_notes: (shippingData.notes || '').trim(),
        contact_phone: (shippingData.phone || '').trim(),
        items
      }

      const res = await fetch(this._api('/api/orders'), {
        method: 'POST',
        headers: await this._authHeaders(true),
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(`POST /orders ${res.status} ${text}`)
      }

      const created = await res.json()
      await this.fetchUserOrders()
      this.clearCart()
      return created
    },

    async uploadPaymentProof(orderId, file) {
      const fd = new FormData()
      fd.append('file', file)
      const headers = await this._authHeaders(false)
      const res = await fetch(this._api(`/api/orders/${orderId}/payment-proof`), {
        method: 'POST',
        headers,
        body: fd
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(`POST /api/orders/${orderId}/payment-proof ${res.status} ${text}`)
      }
      await this.fetchUserOrders()
      return true
    },

    // =========================
    // ADDRESSES
    // =========================
    async fetchAddresses() {
      try {
        const res = await fetch(this._api('/api/addresses'), {
          headers: await this._authHeaders(true)
        })
        if (!res.ok) throw new Error(`GET /api/addresses ${res.status}`)
        const data = await res.json()
        this.addresses = Array.isArray(data) ? data : (data.addresses || [])
        return this.addresses
      } catch (e) {
        console.error('❌ fetchAddresses:', e)
        this.addresses = []
        return []
      }
    },

    async saveAddress(addr) {
      try {
        const res = await fetch(this._api('/api/addresses'), {
          method: 'POST',
          headers: await this._authHeaders(true),
          body: JSON.stringify(addr)
        })
        if (!res.ok) throw new Error(`POST /api/addresses ${res.status}`)
        const data = await res.json()
        await this.fetchAddresses()
        return data
      } catch (e) {
        console.error('❌ saveAddress:', e)
        throw e
      }
    },

    async deleteAddress(id) {
      try {
        const res = await fetch(this._api(`/api/addresses/${id}`), {
          method: 'DELETE',
          headers: await this._authHeaders(true)
        })
        if (!res.ok) throw new Error(`DELETE /api/addresses/${id} ${res.status}`)
        await this.fetchAddresses()
        return true
      } catch (e) {
        console.error('❌ deleteAddress:', e)
        return false
      }
    },
    
    async updateAddress(id, data) {
      const res = await fetch(this._api(`/api/addresses/${id}`), {
        method: "PUT",
        headers: await this._authHeaders(true),
        body: JSON.stringify(data)
      })
      if (!res.ok) throw new Error("Error updating address")
      await this.fetchAddresses()
      return await res.json()
    },
    
    

    // =========================
    // PRODUCTS
    // =========================
    async fetchProducts() {
      try {
        this.isLoading = true
        let url = this._api('/api/products')
        if (this.sortBy === 'price-asc') url += '?sort=price_asc'
        else if (this.sortBy === 'price-desc') url += '?sort=price_desc'
        else if (this.sortBy === 'newest') url += '?sort=newest'

        const res = await fetch(url)
        if (!res.ok) throw new Error('Failed to fetch products')
        const data = await res.json()

        this.products = data.map(p => ({
          ...p,
          rating: p.rating || 0,
          originalPrice: p.originalPrice || null,
          discount: p.discount || 0
        }))

        this.productsById = {}
        for (const p of this.products) this.productsById[p.id] = p

        if (this.products.length > 0) {
          const prices = this.products.map(p => p.price)
          const maxPrice = Math.max(...prices)
          this.priceRange = [0, Math.ceil(maxPrice / 100) * 100]
        }
      } catch (e) {
        console.error('❌ Error fetching products:', e)
        alert('Failed to fetch products')
      } finally {
        this.isLoading = false
      }
    },

    // =========================
    // AUTH
    // =========================
    async setUser(userData) {
      if (userData) {
        try {
          const userProfile = await getUserProfile(userData.uid)
          this.user = {
            uid: userData.uid,
            email: userData.email,
            displayName: userData.displayName,
            photoURL: userData.photoURL,
            isAdmin: userProfile?.role === 'admin',
            ...userData,
            ...userProfile
          }
        } catch {
          this.user = {
            uid: userData.uid,
            email: userData.email,
            displayName: userData.displayName,
            photoURL: userData.photoURL,
            isAdmin: false,
            ...userData
          }
        }
      } else {
        this.user = null
      }
    },

    async checkAdminStatus() {
      if (this.user?.uid) {
        try {
          const adminStatus = await isUserAdmin(this.user.uid)
          if (this.user) this.user.isAdmin = adminStatus
          return adminStatus
        } catch {
          return false
        }
      }
      return false
    },

    initAuth() {
      const auth = getAuth()
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          await this.setUser(user)
          const isAdmin = await this.checkAdminStatus()
          await this.fetchUserOrders()
          await this.fetchAddresses()
          
          if (isAdmin) {
            await this.fetchAdminOrders()   // 👈 ahora sí cargan las órdenes de admin
          }
        } else {
          this.setUser(null)
          this.orders = []
          this.adminOrders = []
          this.addresses = []
        }
      })
    }
    
  },

  persist: true
})
