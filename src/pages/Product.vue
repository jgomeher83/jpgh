<template>
  <div class="product-page">
    <div class="container">
      <!-- Botón de volver -->
      <button @click="$router.go(-1)" class="back-button">
        <i class="fas fa-arrow-left"></i> Volver
      </button>

      <!-- Contenido principal -->
      <div class="product-content">
        <!-- Imagen -->
        <!-- Imagen con zoom -->
        <div class="product-image zoom-container" @mousemove="moveZoom" @mouseleave="resetZoom" @click="toggleZoom">
          <img ref="zoomImg" :src="product?.image || 'https://via.placeholder.com/400x400?text=Sin+imagen'"
            :alt="product?.name" loading="lazy" class="zoom-img" />
          <span v-if="product?.discount" class="badge discount">-{{ product.discount }}%</span>
          <span v-else class="badge new">Nuevo</span>

          <!-- Botón en mobile dentro de la imagen -->
          <button class="add-to-cart mobile-add" @click.stop="addToCart(product)">
            <i class="fas fa-shopping-cart"></i> Añadir
          </button>
        </div>


        <!-- Info -->
        <div class="product-info">
          <!-- Dos columnas (en mobile también) -->
          <div class="info-columns">
            <!-- Columna izquierda -->
            <div class="col-left">
              <h2 class="product-title">{{ product?.name }}</h2>
              <div class="price-container">
                <span class="price">${{ formatPrice(product?.price) }}</span>
                <span v-if="product?.originalPrice" class="original-price">
                  ${{ formatPrice(product.originalPrice) }}
                </span>
              </div>
            </div>

            <!-- Columna derecha -->
            <div class="col-right">
              <div class="meta-item">
                <span class="label">Categoría: </span>
                <span class="value">{{ product?.category || "General" }}</span>
              </div>
              <div class="meta-item">
                <span class="label">Disponibilidad: </span>
                <span class="value in-stock">En stock</span>
              </div>
            </div>
          </div>

          <!-- Descripción -->
          <p class="description">
            {{ product?.description || "No hay descripción disponible para este producto." }}
          </p>

          <!-- Botón en desktop -->
          <div class="product-actions">
            <button @click="addToCart(product)" class="add-to-cart desktop-add">
              <i class="fas fa-shopping-cart"></i> Añadir al carrito
            </button>
          </div>
        </div>
      </div>

      <!-- Carrusel de productos relacionados -->
      <section class="related-products">
        <h2>También te puede interesar</h2>

        <swiper v-if="productsWithImage.length" :modules="[Navigation, Pagination, Autoplay]" :loop="true"
          :autoplay="{ delay: 2500, disableOnInteraction: false }" :space-between="12" :speed="700" :navigation="true"
          :pagination="{ clickable: true }" :breakpoints="{
            320: { slidesPerView: 1 },
            480: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 }
          }" class="related-carousel">
          <swiper-slide v-for="p in productsWithImage" :key="p.id" class="related-card">
            <router-link :to="'/products/' + p.id" class="product-link">
              <div class="image-wrapper">
                <img :src="p.image" :alt="p.name" class="related-image" loading="lazy" />
                <span v-if="p.badge" class="badge">{{ p.badge }}</span>
              </div>
              <div class="product-info">
                <h3>{{ p.name }}</h3>
                <p class="price">${{ formatPrice(p.price) }}</p>
              </div>
            </router-link>
          </swiper-slide>
        </swiper>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from "vue"
import { useRoute } from "vue-router"
import { useStore } from "@/store"
import { storeToRefs } from "pinia"
import { memoize } from "lodash-es"

// Swiper imports
import { Swiper, SwiperSlide } from "swiper/vue"
import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"
import "swiper/css/autoplay"
import { Navigation, Pagination, Autoplay } from "swiper/modules"

const route = useRoute()
const store = useStore()
const { productsById, products } = storeToRefs(store)

const productId = computed(() => route.params.id)
const product = computed(() => productsById.value[productId.value])

// Productos con imagen para carrusel
const productsWithImage = computed(() =>
  products.value
    .filter((p) => p.image && p.image.trim() !== "")
    .map((p, i) => ({ ...p, badge: i % 4 === 0 ? "Recomendado" : null }))
)

// Formato de precios
const formatPrice = memoize((price) => {
  const number = Number(price || 0)
  return number.toLocaleString("es-CO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
})

// SEO título dinámico
const updatePageTitle = () => {
  if (product.value) {
    document.title = `${product.value.name} | ${import.meta.env.VITE_APP_NAME || "Tienda"}`
  }
}
onMounted(() => updatePageTitle())
watch(product, updatePageTitle)

// Añadir al carrito
const addToCart = (p = product.value) => {
  if (p) {
    store.addToCart({ ...p, quantity: 1 })
  }
}
// import { ref } from "vue"

const zoomActive = ref(false)
const zoomImg = ref(null)

const toggleZoom = () => {
  zoomActive.value = !zoomActive.value
  if (!zoomActive.value && zoomImg.value) {
    zoomImg.value.style.transform = "scale(1)"
    zoomImg.value.style.transformOrigin = "center center"
  }
}

const moveZoom = (e) => {
  if (!zoomActive.value || !zoomImg.value) return

  const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
  const x = ((e.pageX - left) / width) * 100
  const y = ((e.pageY - top) / height) * 100

  zoomImg.value.style.transformOrigin = `${x}% ${y}%`
  zoomImg.value.style.transform = "scale(2)" // 🔑 zoom x2
}

const resetZoom = () => {
  if (zoomImg.value) {
    zoomImg.value.style.transform = "scale(1)"
    zoomImg.value.style.transformOrigin = "center center"
  }
  zoomActive.value = false
}
</script>

<style scoped>
.zoom-container {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: transparent;
  width: 100%;
  height: 350px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-in;
}

.zoom-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.2s ease, transform-origin 0.2s ease;
}

.zoom-container.active {
  cursor: zoom-out;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.back-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  background: none;
  border: none;
  color: #4b5563;
  cursor: pointer;
}

.back-button:hover {
  color: #1821cf;
}

.product-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.product-image {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: transparent;
  width: 100%;
  height: 350px;
  /* o el alto que quieras controlar */
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  /* 🔑 se ajusta sin recortar */
}

.badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 4px;
  color: white;
}

.badge.discount {
  background: #ef4444;
}

.badge.new {
  background: #10b981;
}

/* Botones */
.add-to-cart {
  background: #1821cf;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background 0.2s;
}

.add-to-cart:hover {
  background: #1821cf;
}

.desktop-add {
  padding: 0.8rem;
  width: 100%;
}

.mobile-add {
  display: none;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: #1821cf;
  color: white;
  padding: 0.6rem;
  font-weight: 600;
  border: none;
  border-radius: 0;
  text-align: center;
}

.related-add {
  margin-top: auto;
  width: 100%;
  padding: 0.6rem;
  font-size: 0.85rem;
  border-radius: 0 0 10px 10px;
}

/* Info */
.product-info {
  padding: 0.5rem;
}

.info-columns {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.col-left {
  flex: 1;
}

.col-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.product-title {
  font-size: 1.4rem;
  margin-bottom: 0.5rem;
}

.price-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.price {
  font-size: 1.3rem;
  font-weight: 700;
  color: #1821cf;
}

.original-price {
  text-decoration: line-through;
  color: #9ca3af;
}

.description {
  font-size: 0.9rem;
  color: #374151;
  margin: 1rem 0;
}

/* Meta */
.meta-item {
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.label {
  font-weight: 500;
  color: #4b5563;
}

.in-stock {
  color: #10b981;
}

/* Carrusel */
.related-products {
  margin-top: 2rem;
}

.related-products h2 {
  text-align: center;
  font-size: 1.3rem;
  margin-bottom: 1rem;
  color: #111827;
  font-weight: 600;
}

.related-carousel {
  padding: 1rem 0 2.5rem;
  /* espacio extra abajo para las bolitas */
}

/* Estilo de cada tarjeta del carrusel */
.related-card {
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.related-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
}

.related-image {
  width: 100%;
  height: 160px;
  object-fit: contain;
  
}

.related-card .product-info {
  padding: 0.5rem;
}

.related-card .product-info h3 {
  color: #1821cf;
  font-size: 0.9rem;
  margin: 0;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.related-card .price {
  font-weight: bold;
  color: #1821cf;
  font-size: 0.9rem;
  margin-top: 0.2rem;
}

/* 🔽 Estilos de la paginación (bolitas) */
:deep(.related-carousel .swiper-pagination) {
  position: relative;
  margin-top: 15px;
  /* bajamos un poco más */
  text-align: center;
}

:deep(.related-carousel .swiper-pagination-bullet) {
  background: #1821cf;
  opacity: 0.5;
  width: 10px;
  height: 10px;
  margin: 0 4px !important;
  transition: transform 0.2s ease, opacity 0.2s ease, background 0.2s ease;
}

:deep(.related-carousel .swiper-pagination-bullet-active) {
  background: #1821cf;
  opacity: 1;
  transform: scale(1.3);
}


/* Responsive */
@media (max-width: 768px) {
  .product-content {
    grid-template-columns: 1fr;
  }

  .info-columns {
    flex-direction: row;
    gap: 1rem;
  }

  .product-title {
    font-size: 1.1rem;
  }

  .price {
    font-size: 1rem;
  }

  .mobile-add {
    display: block;
  }

  .desktop-add {
    display: none;
  }
}
/* Quitar subrayado en links de productos */
.product-link {
  text-decoration: none;  /* elimina subrayado */
  color: inherit;         /* usa el color del padre */
}

/* Si quieres reforzar en el texto */
.product-link h3,
.product-link .price {
  text-decoration: none;
}

</style>
