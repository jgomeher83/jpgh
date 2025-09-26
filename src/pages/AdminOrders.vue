<template>
    <div class="admin-orders-page">
      <div class="container">
        <h1>📦 Órdenes (Admin)</h1>
  
        <!-- Filtros -->
        <div class="card controls">
          <div class="filters">
            <input
              v-model.trim="q"
              class="input"
              type="search"
              placeholder="🔍 Buscar por ID, cliente o email…"
            />
            <select v-model="statusFilter" class="input">
              <option value="">📂 Todos los estados</option>
              <option v-for="s in uniqueStatuses" :key="s" :value="s">
                {{ s }}
              </option>
            </select>
          </div>
        </div>
  
        <!-- Lista -->
        <div v-if="filteredOrders.length === 0" class="card center muted">
          ⚠️ No se encontraron órdenes.
        </div>
  
        <div v-else class="orders">
          <article v-for="o in filteredOrders" :key="o.id" class="card order">
            <!-- Encabezado -->
            <header class="order-header">
              <div class="left">
                <h3 class="user">
                  {{ o.user_name }} <small>({{ o.user_email }})</small>
                </h3>
                <div class="date">{{ formatDate(o.createdAt) }}</div>
                <div class="total">
                  Total:
                  <strong>{{ formatPrice(o.grand_total) }}</strong>
                </div>
              </div>
              <div class="right">
                <h3 class="order-id">#{{ o.id }}</h3>
                <span class="badge" :style="badgeStyle(o.status)">
                  {{ o.status }}
                </span>
              </div>
            </header>
  
            <!-- Ítems abiertos por defecto -->
            <!-- <details open> -->
            <details>

              <summary class="summary">🛒 Detalle de productos</summary>
              <div class="items">
                <div v-for="it in o.items" :key="it.id" class="item">
                  <img
                    :src="it.image || placeholder"
                    class="thumb"
                    :alt="it.name"
                    @error="onImgError"
                  />
                  <div class="info">
                    <p class="name">{{ it.name }}</p>
                    <p class="meta">
                      {{ formatPrice(it.price) }} x {{ it.quantity }}
                    </p>
                  </div>
                  <div class="line">
                    {{ formatPrice((it.price || 0) * (it.quantity || 1)) }}
                  </div>
                </div>
              </div>
            </details>
          </article>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from "vue"
  import { useStore } from "@/store"
  import { storeToRefs } from "pinia"
  
  const store = useStore()
  const { adminOrders } = storeToRefs(store)
  
  const q = ref("")
  const statusFilter = ref("")
  const placeholder = "https://placehold.co/80x80/png?text=Producto"
  
  onMounted(async () => {
    await store.fetchAdminOrders()
  })
  
  const uniqueStatuses = computed(() =>
    [...new Set(adminOrders.value.map((o) => o.status))].filter(Boolean)
  )
  
  const filteredOrders = computed(() =>
    adminOrders.value.filter((o) => {
      const term = q.value.toLowerCase()
      const matchesSearch =
        !term ||
        o.id.toString().includes(term) ||
        o.user_name?.toLowerCase().includes(term) ||
        o.user_email?.toLowerCase().includes(term)
      const matchesStatus = !statusFilter.value || o.status === statusFilter.value
      return matchesSearch && matchesStatus
    })
  )
  
  const formatDate = (d) =>
    new Date(d).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  
  const formatPrice = (n) =>
    Number(n || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    })
  
  function onImgError(ev) {
    ev.target.src = placeholder
  }
  
  function badgeStyle(status) {
    switch (status) {
      case "pending":
        return { background: "#fff7ed", color: "#9a3412", border: "1px solid #fed7aa" }
      case "paid":
        return { background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" }
      case "shipped":
        return { background: "#eef2ff", color: "#3730a3", border: "1px solid #c7d2fe" }
      case "completed":
        return { background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0" }
      case "cancelled":
        return { background: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca" }
      default:
        return { background: "#f3f4f6", color: "#111827", border: "1px solid #e5e7eb" }
    }
  }
  </script>
  
  <style scoped>
  .admin-orders-page {
    padding: 24px 0;
  }
  .container {
    max-width: 1000px;
    margin: 0 auto;
    padding: 0 16px;
  }
  .card {
    background: #fff;
    border: 1px solid #eee;
    border-radius: 14px;
    padding: 16px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
    margin-bottom: 16px;
  }
  .controls {
    margin-bottom: 12px;
    display: flex;
    gap: 12px;
  }
  .input {
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 8px 10px;
    font-size: 14px;
    outline: none;
  }
  .input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
  }
  .order-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }
  .left {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .right {
    text-align: right;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
  }
  .order-id {
    margin: 0;
  }
  .badge {
    padding: 4px 10px;
    border-radius: 9999px;
    font-size: 12px;
    font-weight: 700;
  }
  .summary {
    cursor: pointer;
    font-weight: 700;
    color: #2563eb;
    margin-top: 6px;
  }
  .items {
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .item {
    display: grid;
    grid-template-columns: 56px 1fr auto;
    gap: 10px;
    border-bottom: 1px dashed #eee;
    padding-bottom: 8px;
  }
  .thumb {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: 8px;
  }
  .name {
    font-weight: 600;
  }
  .meta {
    font-size: 13px;
    color: #6b7280;
  }
  .line {
    font-weight: 700;
    white-space: nowrap;
  }
  </style>
  