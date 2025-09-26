<template>
    <div class="orders-page">
        <div class="container">
            <h1>Mis Órdenes</h1>

            <!-- Si no hay sesión -->
            <div v-if="!user" class="card center">
                <p>Inicia sesión para ver tus órdenes.</p>
                <router-link to="/login" class="btn btn-primary">Iniciar sesión</router-link>
            </div>

            <!-- Contenido -->
            <div v-else>
                <!-- Controles superiores -->
                <div class="card controls">
                    <div class="filters">
                        <button v-for="s in STATUS" :key="s.id" :class="['chip', { active: activeStatus === s.id }]"
                            @click="activeStatus = s.id">
                            {{ s.label }}
                            <span v-if="s.id === 'all'">{{ orders.length }}</span>
                            <span v-else>{{ countByStatus(s.id) }}</span>
                        </button>
                    </div>

                    <div class="search">
                        <input v-model.trim="q" class="input" type="search" placeholder="Buscar por ID de orden…" />
                    </div>
                </div>

                <!-- Métricas -->
                <div class="stats">
                    <div class="stat">
                        <div class="stat-label">Total órdenes</div>
                        <div class="stat-value">{{ orders.length }}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-label">Pendientes de pago</div>
                        <div class="stat-value">{{ countByStatus('pending') }}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-label">Pagadas</div>
                        <div class="stat-value">{{ countByStatus('paid') }}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-label">Completadas</div>
                        <div class="stat-value">{{ countByStatus('completed') }}</div>
                    </div>
                </div>

                <!-- Lista de órdenes -->
                <div v-if="filteredOrders.length === 0" class="card center muted">
                    No se encontraron órdenes con los filtros actuales.
                </div>

                <div v-else class="orders">
                    <article v-for="o in filteredOrders" :key="o.id" class="card order">
                        <!-- Encabezado -->
                        <header class="order-header">
                            <div class="left">
                                <h3 class="order-id">#{{ o.id }}</h3>
                                <span class="badge" :style="badgeStyle(o.status)">
                                    {{ labelStatus(o.status) }}
                                </span>
                            </div>
                            <div class="right">
                                <div class="date">{{ formatDate(o.createdAt || o.date || Date.now()) }}</div>
                                <div class="total">
                                    Total:
                                    <strong>{{ formatPrice(orderTotal(o)) }}</strong>
                                </div>
                            </div>
                        </header>

                        <!-- Items (colapsable) -->
                        <!-- <details :open="isOpen(o.id)" @toggle="toggleOpen(o.id, $event)"> -->
                        <details open>
                            <summary class="summary">Ver detalle de productos</summary>
                            <div class="items">
                                <div v-for="it in o.items || []" :key="it.id" class="item">
                                    <img :src="it.image || placeholder" class="thumb" :alt="it.name || it.id"
                                        @error="onImgError" />
                                    <div class="info">
                                        <p class="name">{{ it.name || 'Producto' }}</p>
                                        <p class="meta">
                                            {{ formatPrice(it.price) }} x {{ it.quantity ?? 1 }}
                                        </p>
                                    </div>
                                    <div class="line">
                                        {{ formatPrice((it.quantity ?? 1) * (it.price || 0)) }}
                                    </div>
                                </div>
                            </div>
                        </details>

                        <!-- Comprobante de pago -->
                        <section class="proof">
                            <h4>Comprobante de pago (opcional)</h4>

                            <div class="proof-grid">
                                <div class="uploader">
                                    <label class="btn btn-light btn-sm">
                                        Tomar foto
                                        <input type="file" accept="image/*" capture="environment" class="hidden-input"
                                            @change="(e) => onPickProof(o, e)" />
                                    </label>
                                    <label class="btn btn-light btn-sm">
                                        Subir desde galería
                                        <input type="file" accept="image/*" class="hidden-input"
                                            @change="(e) => onPickProof(o, e)" />
                                    </label>
                                    <button v-if="o.paymentProofUrl" class="btn btn-text btn-sm"
                                        @click="removeProof(o)">
                                        Quitar comprobante
                                    </button>
                                </div>

                                <div class="preview" v-if="o.paymentProofUrl">
                                    <img :src="o.paymentProofUrl" alt="Comprobante" class="proof-img" />
                                </div>
                            </div>

                            <div class="row">
                                <button class="btn btn-outline btn-sm" @click="sendWhatsApp(o)">
                                    Enviar por WhatsApp
                                </button>
                                <button v-if="!['paid', 'completed', 'shipped'].includes(o.status)"
                                    class="btn btn-primary btn-sm" @click="markProofSent(o)">
                                    Marcar como “Pago enviado”
                                </button>
                            </div>
                        </section>
                    </article>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useStore } from '@/store'

const store = useStore()
const user = computed(() => store.user)

// ========= Config =========
const placeholder = 'https://placehold.co/80x80/png?text=Producto'

// Estados disponibles (puedes ajustar a tu flujo real)
const STATUS = [
    { id: 'all', label: 'Todas' },
    { id: 'pending', label: 'Pendiente de pago' },
    { id: 'proof', label: 'Pago enviado' },
    { id: 'paid', label: 'Pagado' },
    { id: 'shipped', label: 'Enviado' },
    { id: 'completed', label: 'Completado' },
    { id: 'cancelled', label: 'Cancelado' }
]
const activeStatus = ref('all')
const q = ref('')

// Abrir/cerrar detalles por orden
const openMap = reactive(new Map())
const isOpen = (id) => !!openMap.get(id)
const toggleOpen = (id, ev) => openMap.set(id, ev?.target?.open ?? !openMap.get(id))

// ========= Fuente de datos =========
// Usa store.orders si existe; si no, localStorage.
const localOrders = ref([])
const orders = computed(() => (Array.isArray(store.orders) && store.orders.length > 0)
    ? store.orders
    : localOrders.value
)

// Carga fallback inicial
function loadLocalOrders() {
    try {
        const raw = localStorage.getItem('orders')
        if (raw) {
            localOrders.value = JSON.parse(raw)
        } else {
            localOrders.value = [] // arranca vacío
        }
    } catch (e) {
        console.error('No se pudieron cargar órdenes locales', e)
        localOrders.value = []
    }
}

// Persistir cambios cuando no hay backend
function persistOrders() {
    if (!Array.isArray(store.orders)) {
        localStorage.setItem('orders', JSON.stringify(orders.value))
    }
}

// ========= Filtros y métricas =========
function labelStatus(s) {
    const found = STATUS.find(x => x.id === s)
    return found ? found.label : '—'
}
function countByStatus(s) {
    if (s === 'all') return orders.value.length
    return orders.value.filter(o => (o.status || 'pending') === s).length
}
const filteredOrders = computed(() => {
    const term = q.value.toLowerCase()
    return orders.value.filter(o => {
        const okStatus = activeStatus.value === 'all' || (o.status || 'pending') === activeStatus.value
        const okId = !term || String(o.id || '').toLowerCase().includes(term)
        return okStatus && okId
    })
})

// ========= Helpers de dinero/fecha =========
const formatDate = (d) =>
    new Date(d).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const formatPrice = (n) =>
    Number(n || 0).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 })
const orderTotal = (o) => {
    if (typeof o.total === 'number') return o.total
    const itemsTotal = (o.items || []).reduce((s, it) => s + (it.price || 0) * (it.quantity ?? 1), 0)
    return itemsTotal + Number(o.shipping || 0)
}
function onImgError(ev) { ev.target.src = placeholder }

// ========= Comprobante de pago =========
function onPickProof(order, e) {
    const f = e.target.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = (ev) => {
        setOrderField(order, 'paymentProofUrl', String(ev.target?.result || ''))
    }
    reader.readAsDataURL(f)
}
function removeProof(order) {
    setOrderField(order, 'paymentProofUrl', '')
}
function markProofSent(order) {
    // Si tu store expone updateOrder, úsalo:
    if (typeof store.updateOrder === 'function') {
        store.updateOrder(order.id, { status: 'proof' })
    } else {
        order.status = 'proof'
        persistOrders()
    }
}

// ========= WhatsApp =========
function sendWhatsApp(o) {
    try {
        const phone = '573206348744'
        const lines = (o.items || []).map(it => {
            const qty = it.quantity ?? 1
            return `- ${qty}x ${it.name || it.id} → ${formatPrice(qty * (it.price || 0))}`
        })
        const msg =
            `Hola, comparto información de mi orden:\n` +
            `ID: #${o.id}\n` +
            `Fecha: ${formatDate(o.createdAt || Date.now())}\n` +
            `Estado: ${labelStatus(o.status || 'pending')}\n` +
            `\nProductos:\n${lines.join('\n')}\n` +
            `\nTotal: ${formatPrice(orderTotal(o))}\n` +
            (o.paymentProofUrl ? `\nComprobante: adjuntado en la plataforma ✅` : ``)
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
        window.open(url, '_blank')
    } catch (err) {
        console.error('❌ Error WhatsApp:', err)
        alert('No se pudo abrir WhatsApp.')
    }
}

// ========= Util actualizar un campo de la orden =========
function setOrderField(order, key, val) {
    // Si hay método del store, úsalo. Si no, muta local y persiste.
    if (typeof store.updateOrder === 'function') {
        store.updateOrder(order.id, { [key]: val })
    } else {
        const idx = orders.value.findIndex(x => x.id === order.id)
        if (idx !== -1) {
            orders.value[idx][key] = val
            persistOrders()
        }
    }
}

// ========= Estilos de badge por estado =========
function badgeStyle(status) {
    switch (status) {
        case 'pending': return { background: '#fff7ed', color: '#9a3412', border: '1px solid #fed7aa' } // naranja suave
        case 'proof': return { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' } // azul
        case 'paid': return { background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' } // verde
        case 'shipped': return { background: '#eef2ff', color: '#3730a3', border: '1px solid #c7d2fe' } // índigo
        case 'completed': return { background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' } // verde claro
        case 'cancelled': return { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' } // rojo
        default: return { background: '#f3f4f6', color: '#111827', border: '1px solid #e5e7eb' }
    }
}

// ========= Montaje =========
onMounted(() => {
    loadLocalOrders()
})
</script>

<style scoped>
/* Layout base */
.orders-page {
    padding: 24px 0;
}

.container {
    max-width: 1000px;
    margin: 0 auto;
    padding: 0 16px;
}

h1 {
    margin: 0 0 16px;
}

/* Cards */
.card {
    background: #fff;
    border: 1px solid #eee;
    border-radius: 14px;
    padding: 16px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, .04);
    margin-bottom: 16px;
}

.center {
    text-align: center;
}

.muted {
    color: #6b7280;
}

/* Controles */
.controls {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 12px;
    align-items: center;
}

.filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.search {
    min-width: 240px;
}

.input {
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 10px 12px;
    font-size: 14px;
    outline: none;
    width: 100%;
}

.input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, .12);
}

/* Chips filtro */
.chip {
    border: 1px solid #e5e7eb;
    background: #f9fafb;
    color: #111827;
    padding: 8px 12px;
    border-radius: 9999px;
    cursor: pointer;
    font-weight: 700;
    font-size: 13px;
}

.chip.active {
    background: #111827;
    color: #fff;
    border-color: #111827;
}

/* Stats */
.stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 12px;
}

.stat {
    background: #fff;
    color: #111827;
    border-radius: 14px;
    padding: 12px 14px;
}

.stat-label {
    font-size: 12px;
    opacity: .8;
}

.stat-value {
    font-size: 20px;
    font-weight: 800;
}

@media (max-width: 720px) {
    .controls {
        grid-template-columns: 1fr;
    }

    .stats {
        grid-template-columns: 1fr 1fr;
    }
}

/* Orden */
.order {
    overflow: hidden;
}

.order-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
}

.order-id {
    margin: 0;
}

.left {
    display: flex;
    align-items: center;
    gap: 8px;
}

.right {
    text-align: right;
    color: #374151;
}

.date {
    font-size: 13px;
}

.total {
    margin-top: 4px;
}

.badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 9999px;
    font-weight: 700;
    font-size: 12px;
    white-space: nowrap;
}

/* Items */
.summary {
    cursor: pointer;
    user-select: none;
    padding: 8px 0;
    color: #2563eb;
    font-weight: 700;
}

.items {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 8px;
}

.item {
    display: grid;
    grid-template-columns: 56px 1fr auto;
    gap: 10px;
    border-bottom: 1px dashed #eee;
    padding-bottom: 10px;
}

.thumb {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: 8px;
}

.info {
    min-width: 0;
}

.name {
    margin: 0 0 2px;
    font-weight: 700;
}

.meta {
    margin: 0;
    color: #6b7280;
    font-size: 13px;
}

.line {
    font-weight: 700;
    white-space: nowrap;
}

/* Comprobante */
.proof {
    margin-top: 10px;
}

.proof h4 {
    margin: 0 0 8px;
}

.proof-grid {
    display: grid;
    grid-template-columns: 1fr 220px;
    gap: 12px;
    align-items: start;
}

@media (max-width: 720px) {
    .proof-grid {
        grid-template-columns: 1fr;
    }
}

.uploader {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.hidden-input {
    display: none;
}

.preview {
    border: 1px dashed #e5e7eb;
    border-radius: 12px;
    padding: 6px;
    background: #fafafa;
}

.proof-img {
    width: 100%;
    max-height: 260px;
    object-fit: contain;
    border-radius: 8px;
    background: #fff;
}

/* Botones */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid transparent;
    font-weight: 700;
    cursor: pointer;
    text-decoration: none;
    transition: all .2s ease;
}

.btn:active {
    transform: translateY(1px);
}

.btn-primary {
    background: #2563eb;
    color: #fff;
}

.btn-primary:hover {
    background: #1d4ed8;
}

.btn-outline {
    background: #fff;
    color: #111827;
    border-color: #e5e7eb;
}

.btn-outline:hover {
    background: #f3f4f6;
}

.btn-light {
    background: #f3f4f6;
    color: #111827;
}

.btn-light:hover {
    background: #e5e7eb;
}

.btn-text {
    background: transparent;
    color: #2563eb;
    border: none;
}

.btn-sm {
    padding: 7px 10px;
    font-size: 13px;
    border-radius: 8px;
}

.row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    flex-wrap: wrap;
}
</style>