<template>
  <div class="products-page">
    <!-- Hero compacto -->
    <section class="hero">
      <h1>Nuestros Productos</h1>
      <p>Encuentra lo que buscas con los mejores precios</p>
    </section>

    <div class="container">
      <!-- Header -->
      <div class="products-header">
        <h2>Catálogo</h2>
        <div class="products-count">
          {{ filteredProducts.length }} productos encontrados
        </div>
      </div>

      <div class="products-container">
        <!-- Filtros -->
        <aside class="filters">
          <!-- Categorías -->
          <div class="filter-section">
            <h3>Categorías</h3>
            <div class="filter-options">
              <label v-for="(count, category) in categoryCounts" :key="category" class="filter-option">
                <input type="checkbox" :value="category" v-model="selectedCategories">
                {{ formatCategory(category) }} ({{ count }})
              </label>
            </div>
          </div>

          <!-- Calificación -->
          <div class="filter-section">
            <h3>Calificación</h3>
            <div class="filter-options">
              <label v-for="rating in [4, 3, 2, 1]" :key="rating" class="filter-option">
                <input type="radio" :value="rating" v-model="minRating" name="rating">
                <span class="rating-stars">
                  <span v-for="i in 5" :key="i" :class="{ 'active-star': i <= rating }">★</span>
                </span>
                <span class="ml-1">y más</span>
              </label>
            </div>
          </div>

          <button @click="resetFilters" class="reset-filters">
            Limpiar filtros
          </button>
        </aside>

        <!-- Lista de productos -->
        <div class="products-grid" ref="productsTop">
          <!-- Opciones de orden -->
          <div class="sort-options">
            <div class="sort-by">
              <label for="sort">Ordenar por:</label>
              <select id="sort" v-model="sortBy" class="sort-select">
                <option value="featured">Destacados</option>
                <option value="price-asc">Precio: Menor a mayor</option>
                <option value="price-desc">Precio: Mayor a menor</option>
                <option value="rating">Mejor valorados</option>
                <option value="newest">Más recientes</option>
              </select>
            </div>
          </div>

          <!-- Sin resultados -->
          <div v-if="filteredProducts.length === 0" class="no-results">
            <p>No se encontraron productos.</p>
            <button @click="resetFilters" class="btn-primary mt-4">
              Limpiar filtros
            </button>
          </div>

          <!-- Resultados -->
          <div v-else class="products-list grid-view">
            <div v-for="product in paginatedProducts" :key="product.id" class="product-card">
              <router-link :to="{ name: 'product', params: { id: product.id } }" class="product-link">
                <div class="product-image">
                  <img :src="product.image" :alt="product.name" />
                  <span v-if="product.discount" class="discount-badge">-{{ product.discount }}%</span>
                </div>
                <div class="product-info">
                  <h3>{{ product.name }}</h3>
                  <p class="category">{{ product.category || 'General' }}</p>
                  <div class="price-container">
                    <span class="price">${{ formatPrice(product.price) }}</span>
                    <span v-if="product.originalPrice" class="original-price">
                      ${{ formatPrice(product.originalPrice) }}
                    </span>
                  </div>
                  <div class="rating">
                    <i v-for="i in 5" :key="i"
                      :class="i <= Math.round(product.rating) ? 'fas fa-star' : 'far fa-star'"></i>
                  </div>
                </div>
              </router-link>
              <button @click.stop="addToCart(product)" class="add-to-cart">
                <i class="fas fa-shopping-cart"></i> Añadir al carrito
              </button>
            </div>
          </div>

          <!-- Paginación -->
          <div v-if="filteredProducts.length > itemsPerPage" class="pagination">
            <button @click="() => { currentPage--; scrollToProducts() }" :disabled="currentPage === 1">
              Anterior
            </button>

            <button v-for="page in totalPages" :key="page" @click="() => { currentPage = page; scrollToProducts() }"
              :class="{ active: currentPage === page }">
              {{ page }}
            </button>

            <button @click="() => { currentPage++; scrollToProducts() }" :disabled="currentPage === totalPages">
              Siguiente
            </button>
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
const { products, priceRange, sortBy } = storeToRefs(store)

const selectedCategories = ref([])
const minRating = ref(0)
const currentPage = ref(1)
const itemsPerPage = 12

const productsTop = ref(null)
const scrollToProducts = () => {
  if (productsTop.value) {
    productsTop.value.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

// Filtrados
const filteredProducts = computed(() =>
  products.value.filter((p) => {
    if (!p.image) return false
    if (selectedCategories.value.length && !selectedCategories.value.includes(p.category)) return false
    if (p.price < priceRange.value[0] || p.price > priceRange.value[1]) return false
    if (p.rating && p.rating < minRating.value) return false
    return true
  })
)

// Ordenado
const sortedProducts = computed(() => {
  const sorted = [...filteredProducts.value]
  switch (sortBy.value) {
    case "price-asc": return sorted.sort((a, b) => a.price - b.price)
    case "price-desc": return sorted.sort((a, b) => b.price - a.price)
    case "rating": return sorted.sort((a, b) => b.rating - a.rating)
    case "newest": return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    default: return sorted
  }
})

// Paginación
const totalPages = computed(() => Math.ceil(sortedProducts.value.length / itemsPerPage))
const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return sortedProducts.value.slice(start, start + itemsPerPage)
})

// Categorías
const categoryCounts = computed(() => {
  const counts = {}
  products.value.forEach((p) => {
    if (p.category) counts[p.category] = (counts[p.category] || 0) + 1
  })
  return counts
})

onMounted(() => store.fetchProducts())

// Utils
const formatCategory = (c) => c ? c.charAt(0).toUpperCase() + c.slice(1) : "General"
const formatPrice = (price) => Number(price).toLocaleString("es-CO")
const resetFilters = () => {
  selectedCategories.value = []
  priceRange.value = [0, 1000000]
  minRating.value = 0
  sortBy.value = "featured"
  currentPage.value = 1
  scrollToProducts()
}
const addToCart = (p) => store.addToCart({ ...p, quantity: 1 })
</script>




<style scoped>
/* Hero compacto */
/* Hero compacto */
.hero {
  text-align: center;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #eef2ff, #f9fafb);
  border-radius: 6px;
}

.hero h1 {
  font-size: 1.2rem;
  margin: 0;
  color: #1f2937;
}

.hero p {
  font-size: 0.8rem;
  color: #4b5563;
  margin: 0.2rem 0 0;
}

/* Header */
.products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding: 0.75rem 1rem;
  background: #f9fafb;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.products-header h2 {
  margin: 0;
  font-size: 1.4rem;
  color: #111827;
}

.products-count {
  font-size: 0.95rem;
  color: #6b7280;
  background: #eef2ff;
  padding: 0.25rem 0.6rem;
  border-radius: 12px;
}

/* Layout */
.products-container {
  display: flex;
  gap: 1.5rem;
}

.filters {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Estilo filtros */
.filter-section {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.filter-section h3 {
  font-size: 1rem;
  margin-bottom: 0.75rem;
  color: #111827;
  border-bottom: 1px solid #f3f4f6;
  padding-bottom: 0.3rem;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-option {
  display: flex;
  align-items: center;
  font-size: 0.85rem;
  color: #374151;
  cursor: pointer;
}

.filter-option input {
  margin-right: 0.5rem;
  accent-color: #1821cf;
}

.rating-stars {
  color: #d1d5db;
  font-size: 0.9rem;
}

.rating-stars .active-star {
  color: #f59e0b;
}

.reset-filters {
  margin-top: 0.5rem;
  background: #f3f4f6;
  border: none;
  padding: 0.6rem;
  font-size: 0.85rem;
  border-radius: 6px;
  cursor: pointer;
  color: #374151;
  transition: background 0.2s;
}

.reset-filters:hover {
  background: #e5e7eb;
}

/* Productos */
.products-grid {
  flex: 1;
}

.products-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

.product-card {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  display: flex;
  flex-direction: column;
}

.product-link {
  text-decoration: none;
  color: inherit;
  display: block;
  position: relative;
}

/* Contenedor de imagen fijo */
.product-image {
  width: 100%;
  aspect-ratio: 4 / 3;   /* 👈 en desktop rectangular */
  background: #f9fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;    /* Para badge */
  overflow: hidden;
}

.product-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;   /* 👈 se ajusta sin recortar */
  transition: transform 0.3s ease;
}

.product-link:hover .product-image img {
  transform: scale(1.05);
}

/* Badge */
.discount-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ef4444;
  color: white;
  padding: 0.2rem 0.4rem;
  font-size: 0.75rem;
  border-radius: 4px;
}

/* Info */
.product-info {
  padding: 0.5rem;
}

.product-info h3 {
  font-size: 1rem;
  margin: 0;
}

.price {
  color: #1821cf;
  font-weight: bold;
}

.original-price {
  text-decoration: line-through;
  font-size: 0.85rem;
  color: #999;
}

/* Botón carrito */
.add-to-cart {
  width: 100%;
  padding: 0.6rem;
  background: #1821cf;
  color: white;
  font-weight: 600;
  border: none;
  border-radius: 0 0 8px 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  transition: background-color 0.2s ease, transform 0.1s ease;
}

.add-to-cart:hover {
  background: #1821cf;
}

.add-to-cart:active {
  transform: scale(0.97);
}

/* Paginación */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.pagination button {
  padding: 0.3rem 0.7rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  min-width: 40px;
}

.pagination button.active {
  background: #1821cf;
  color: white;
}

/* Responsive */
@media (max-width: 768px) {
  .products-container {
    flex-direction: column;
  }

  .filters {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .filter-section {
    flex: 1;
    min-width: 45%;
  }

  .product-image {
    aspect-ratio: 1 / 1;  /* 👈 cuadrado en tablet/móvil */
  }

  .product-info h3 {
    font-size: 0.9rem;
  }
  .price {
    font-size: 0.95rem;
  }
}

@media (max-width: 480px) {
  .hero h1 { font-size: 1rem; }
  .hero p { font-size: 0.7rem; }

  .product-info h3 {
    font-size: 0.85rem;
  }
  .price {
    font-size: 0.9rem;
  }
}

</style>
