<template>
  <div class="home">
    <main class="container">
      <!-- Hero -->
      <section class="hero">
        <h1> Apúntate al paseo</h1>
        <p class="subtitle">Turismo por Colombia y el Mundo - Seriedad, responsabilidad y cumplimiento.</p>
      </section>

      <!-- Productos -->
      <section class="featured-products">
        <h2>Productos</h2>

        <!-- Carrusel -->
        <swiper
          v-if="productsWithImage.length"
          :modules="[Navigation, Pagination, Autoplay]"
          :loop="true"
          :autoplay="{ delay: 3000, disableOnInteraction: false }"
          :space-between="16"
          :speed="800"
          :navigation="true"
          :pagination="{ clickable: true }"
          :breakpoints="{
            320: { slidesPerView: 1 },
            480: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 }
          }"
          class="product-carousel"
        >
          <swiper-slide
            v-for="product in productsWithImage"
            :key="product.id"
            class="product-card"
          >
            <router-link :to="'/products/' + product.id" class="product-link">
              <div class="image-wrapper">
                <img
                  :src="product.image"
                  :alt="product.name"
                  class="product-image"
                  loading="lazy"
                />
                <span v-if="product.badge" class="badge">{{ product.badge }}</span>
              </div>
              <div class="product-info">
                <h3>{{ product.name }}</h3>
                <p class="price">${{ formatPrice(product.price) }}</p>
              </div>
            </router-link>
            <button @click.stop="addToCart(product)" class="add-to-cart">
              <i class="fas fa-shopping-cart"></i> Añadir
            </button>
          </swiper-slide>
        </swiper>
      </section>
    </main>
  </div>
</template>

<script setup>
import { onMounted, onServerPrefetch, ref, computed } from "vue"
import { useStore } from "@/store"
import { storeToRefs } from "pinia"

// Swiper imports
import { Swiper, SwiperSlide } from "swiper/vue"
import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"
import "swiper/css/autoplay"
import { Navigation, Pagination, Autoplay } from "swiper/modules"

const store = useStore()
const { products, sortBy } = storeToRefs(store)
const initialLoad = ref(true)

sortBy.value = "newest"

// Formatear precio
const formatPrice = (price) =>
  Number(price).toLocaleString("es-CO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })

// Prefetch y fetch
onServerPrefetch(async () => {
  await store.fetchProducts()
  initialLoad.value = false
})

onMounted(async () => {
  if (initialLoad.value) {
    await store.fetchProducts()
    initialLoad.value = false
  }
})

// Productos con badge
const productsWithImage = computed(() =>
  products.value
    .filter((p) => p.image && p.image.trim() !== "")
    // .map((p, i) => ({ ...p, badge: i % 3 === 0 ? "Nuevo" : null }))
)

const addToCart = (product) => {
  store.addToCart({ ...product, quantity: 1 })
}
</script>

<style scoped>
/* Contenedor */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* Hero compacto */
.hero {
  text-align: center;
  padding: 1rem 0;
  margin: 0.5rem 0 1rem;
  background: none; /* limpio, sin bloque azul */
}
.hero h1 {
  font-size: 1.8rem;
  margin-bottom: 0.25rem;
}
.subtitle {
  font-size: 1rem;
  color: #6b7280;
  margin: 0;
}

/* Productos */
.featured-products h2 {
  font-size: 1.6rem;
  text-align: center;
  margin-bottom: 1.5rem;
  color: #111827;
}

/* Carrusel */
.product-carousel {
  padding: 1rem 0 2rem; /* más espacio para las bolitas */
}
.swiper-slide {
  display: flex;
  height: auto;
}

/* 🔽 Estilo y posición de las bolitas */
:deep(.swiper-pagination) {
  position: relative;
  margin-top: 20px; /* baja las bolitas */
  text-align: center;
}

:deep(.swiper-pagination-bullet) {
  background: #1821cf;
  opacity: 0.5;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

:deep(.swiper-pagination-bullet-active) {
  background: #3d04f7;
  opacity: 1;
  transform: scale(1.2);
}

/* Tarjeta */
.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  flex-direction: column;
}
.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}
.product-link {
  color: inherit;
  text-decoration: none;
  flex: 1;
}
.image-wrapper {
  position: relative;
}
.product-image {
  width: 100%;
  height: 200px;
  object-fit: contain;   /* 👈 se ajusta completa */
  background: #f9fafb;   /* 👈 fondo gris claro para el espacio vacío */
}

.badge {
  position: absolute;
  top: 8px;
  left: 8px;
  background: #f97316;
  color: white;
  font-size: 0.75rem;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  font-weight: 600;
}
.product-info {
  padding: 0.75rem;
}
.product-info h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.price {
  font-weight: bold;
  color: #1821cf;
  margin-top: 0.25rem;
}

/* Botón */
.add-to-cart {
  background: #1821cf;
  color: white;
  border: none;
  border-radius: 0 0 12px 12px;
  padding: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}
.add-to-cart:hover {
  background: #3d04f7;
}

</style>
