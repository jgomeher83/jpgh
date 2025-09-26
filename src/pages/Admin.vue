<template>
  <div class="admin-page">
    <div class="admin-container">
      <h1 class="admin-title">🛠️ Administración de Productos</h1>

      <!-- Filters -->
      <div class="filters">
        <input
          v-model="productSearch"
          type="text"
          placeholder="🔎 Buscar por nombre..."
          class="input"
        />
        <select v-model="selectedCategory" class="input">
          <option value="">📂 Todas las categorías</option>
          <option v-for="cat in uniqueCategories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <!-- Products Grid -->
      <div v-if="filteredProducts.length > 0" class="product-grid">
        <div v-for="product in filteredProducts" :key="product.id" class="product-card">
          <img
            :src="product.image || 'https://via.placeholder.com/250x180?text=No+Image'"
            alt="Imagen"
            class="product-img"
          />
          <h5 class="product-name">{{ product.name }}</h5>
          <p class="product-desc">{{ product.description }}</p>
          <p class="product-price">${{ formatPrice(product.price) }}</p>
          <p class="product-meta">Stock: {{ product.stock }}</p>
          <p class="product-meta">Categoría: {{ product.category }}</p>
          <p class="product-meta">Código: {{ product.codigo }}</p>
          <div class="actions">
            <button @click="editProduct(product)" class="btn primary">✏️ Editar</button>
          </div>
        </div>
      </div>
      <div v-else class="empty">⚠️ No se encontraron productos</div>

<!-- Edit Modal -->
<div v-if="isEditing" class="modal-overlay">
  <div class="modal">
    <button class="modal-close" @click="isEditing = false">✖</button>
    <h2 class="modal-title">Editar Producto</h2>
    <form @submit.prevent="saveEdit" class="modal-form">
      <input v-model="editForm.codigo" type="text" placeholder="Código" class="input" />
      <input v-model="editForm.name" type="text" placeholder="Nombre" class="input" />
      <textarea v-model="editForm.description" placeholder="Descripción" class="input"></textarea>
      <input v-model.number="editForm.price" type="number" placeholder="Precio" class="input" />
      <input v-model.number="editForm.stock" type="number" placeholder="Stock" class="input" />
      <input v-model="editForm.category" type="text" placeholder="Categoría" class="input" />

      <!-- Campo URL manual -->
      <input v-model="editForm.image" type="text" placeholder="URL de Imagen" class="input" />

      <!-- Upload bonito -->
      <div class="upload-wrapper">
        <input
          type="file"
          id="fileInput"
          class="hidden-input"
          accept="image/png, image/jpeg, image/jpg, image/gif, image/webp"
          @change="handleFileUpload"
        />
        <label for="fileInput" class="upload-btn">📷 Seleccionar Imagen</label>

        <div v-if="editForm.image" class="preview">
          <img :src="editForm.image" alt="Preview" />
        </div>
      </div>

      <div class="actions end">
        <button type="button" class="btn" @click="isEditing = false">Cancelar</button>
        <button type="submit" class="btn primary">💾 Guardar</button>
      </div>
    </form>
  </div>
</div>


      <!-- Delete Confirm -->
      <div v-if="toDelete" class="modal-overlay">
        <div class="modal">
          <h2 class="modal-title">¿Eliminar producto?</h2>
          <p>{{ toDelete.name }}</p>
          <div class="actions end">
            <button class="btn" @click="toDelete = null">Cancelar</button>
            <button class="btn danger" @click="deleteProduct">Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { useStore } from "@/store"
import { storeToRefs } from "pinia"

const store = useStore()
const { products } = storeToRefs(store)

const productSearch = ref("")
const selectedCategory = ref("")
const isEditing = ref(false)
const currentProductId = ref(null)
const editForm = ref({})
const toDelete = ref(null)

const API_BASE_URL = "https://api.apuntatealpaseo.com.co"

const formatPrice = (p) =>
  Number(p).toLocaleString("es-CO", { minimumFractionDigits: 2 })

const uniqueCategories = computed(() =>
  [...new Set(products.value.map((p) => p.category))].filter(Boolean)
)

const filteredProducts = computed(() =>
  products.value.filter((p) => {
    const matchesName =
      !productSearch.value ||
      p.name.toLowerCase().includes(productSearch.value.toLowerCase())
    const matchesCategory =
      !selectedCategory.value || p.category === selectedCategory.value
    return matchesName && matchesCategory
  })
)

const editProduct = (product) => {
  isEditing.value = true
  currentProductId.value = product.id
  editForm.value = { ...product }
}

const saveEdit = async () => {
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/products/${currentProductId.value}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm.value),
      }
    )
    if (!res.ok) throw new Error("Error actualizando producto")
    alert("✅ Producto actualizado")
    isEditing.value = false
    await store.fetchProducts()
  } catch (e) {
    alert("❌ Error al actualizar")
    console.error(e)
  }
}

const confirmDelete = (product) => {
  toDelete.value = product
}

const deleteProduct = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/products/${toDelete.value.id}`, {
      method: "DELETE",
    })
    if (!res.ok) throw new Error("Error eliminando producto")
    alert("🗑️ Producto eliminado")
    toDelete.value = null
    await store.fetchProducts()
  } catch (e) {
    alert("❌ Error al eliminar")
    console.error(e)
  }
}
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  const formData = new FormData()
  formData.append("file", file)

  const res = await fetch(`${API_BASE_URL}/api/upload-image`, {
    method: "POST",
    body: formData,
  })
  if (!res.ok) {
    alert("❌ Error subiendo imagen")
    return
  }
  const data = await res.json()
  // ✅ Aquí te llega { url: "https://api.apuntatealpaseo.com.co/uploads/nombre.jpg" }
  editForm.value.image = data.url
}

onMounted(async () => {
  await store.fetchProducts()
})
</script>

<style scoped>
/* Layout */
.admin-page {
  background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
  min-height: 100vh;
  padding: 2rem;
}
.admin-container {
  background: #fff;
  max-width: 1100px;
  margin: auto;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
}
.admin-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 2rem;
}

/* Inputs */
.input {
  width: 100%;
  border: 1px solid #d1d5db;
  padding: 0.6rem 1rem;
  border-radius: 0.75rem;
  outline: none;
  font-size: 0.95rem;
  transition: 0.2s;
}
.input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
}

/* Filters */
.filters {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}
@media (min-width: 640px) {
  .filters {
    flex-direction: row;
  }
}

/* Grid */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
}
.product-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1rem;
  transition: 0.2s;
  display: flex;
  flex-direction: column;
}
.product-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.1);
}
.product-img {
  width: 100%;
  height: 160px;
  object-fit: cover;
  border-radius: 0.5rem;
  margin-bottom: 0.75rem;
}
.product-name {
  font-size: 1rem;
  font-weight: 600;
}
.product-desc {
  font-size: 0.85rem;
  color: #6b7280;
  flex: 1;
  margin: 0.5rem 0;
}
.product-price {
  font-size: 1.1rem;
  font-weight: bold;
  color: #2563eb;
  margin: 0.5rem 0;
}
.product-meta {
  font-size: 0.8rem;
  color: #6b7280;
}

/* Buttons */
.actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}
.actions.end {
  justify-content: flex-end;
}
.btn {
  padding: 0.5rem 1rem;
  border-radius: 0.6rem;
  font-size: 0.9rem;
  cursor: pointer;
  border: none;
  transition: 0.2s;
}
.btn:hover {
  opacity: 0.9;
}
.btn.primary {
  background: #3b82f6;
  color: white;
}
.btn.danger {
  background: #ef4444;
  color: white;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-start;   /* 👈 ya no fuerza al centro exacto */
  justify-content: center;
  padding: 2rem 1rem;        /* espacio alrededor */
  overflow-y: auto;          /* permite hacer scroll si el modal es muy alto */
  z-index: 50;
}

.modal {
  background: #fff;
  padding: 2rem;
  border-radius: 1rem;
  max-width: 500px;
  width: 100%;

  /* 👇 Nuevo */
  max-height: 90vh;     /* nunca más grande que 90% de la pantalla */
  overflow-y: auto;     /* scroll interno si hay mucho contenido */
  position: relative;
}
.modal-title {
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
}
.modal-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: #6b7280;
}
.modal-form .input {
  margin-bottom: 1rem;
}
.empty {
  text-align: center;
  color: #6b7280;
  padding: 2rem;
}
/* Upload bonito */
.upload-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.hidden-input {
  display: none;
}

.upload-btn {
  background: linear-gradient(135deg, #4f46e5, #3b82f6);
  color: white;
  padding: 0.75rem 1.25rem;
  font-weight: 600;
  border-radius: 0.75rem;
  cursor: pointer;
  text-align: center;
  transition: all 0.25s ease;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.upload-btn:hover {
  background: linear-gradient(135deg, #4338ca, #2563eb);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.2);
}

.preview img {
  max-width: 180px;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
}

</style>
