<template>
  <div class="layout">
    <header class="header">
      <div class="container">
        <!-- Logo -->
        <div class="logo">
          <router-link to="/">Apúntate al paseo </router-link>
        </div>

        <!-- Acciones a la derecha (carrito visible en mobile + hamburguesa) -->
        <div class="header-actions">
          <!-- Botón carrito visible solo en mobile -->
          <button class="cart-button" @click="toggleCart" aria-label="Abrir carrito">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path
                d="M7 18a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM3 2h2l.4 2M7 13h10a1 1 0 00.96-.73l2.4-8A1 1 0 0019.4 3H6.2l-.3-1.2A1 1 0 005 1H3a1 1 0 100 2h1l2.6 10.4A2 2 0 008.6 15H19a1 1 0 100-2H8.6l-.3-1z" />
            </svg>
            <span v-if="cartCount > 0" class="badge">{{ cartCount }}</span>
          </button>

          <!-- Botón menú móvil -->
          <button class="mobile-menu-button" @click="toggleMobileMenu" aria-label="Toggle menu">
            <span class="menu-icon" :class="{ 'open': isMobileMenuOpen }">
              <span></span><span></span><span></span>
            </span>
          </button>
        </div>

        <!-- Navigation -->
        <nav class="nav" :class="{ 'mobile-open': isMobileMenuOpen }">
          <router-link to="/" class="nav-link" @click="closeMenus">Inicio</router-link>
          <router-link to="/products" class="nav-link" @click="closeMenus">Productos</router-link>
          <router-link to="/about" class="nav-link" @click="closeMenus">Nosotros</router-link>

          <a href="#" class="nav-link cart-link" @click.prevent="toggleCart">
            Carrito <span v-if="cartCount > 0" class="cart-count">{{ cartCount }}</span>
          </a>

          <router-link to="/myorders" class="nav-link" @click="closeMenus">Mis Pedidos</router-link>
          <router-link to="/myprofile" class="nav-link" @click="closeMenus">Mi Perfil</router-link>

          <!-- Admin dropdown -->
          <div v-if="user && user.isAdmin" class="nav-item dropdown">
            <a href="#" class="nav-link" @click.prevent="toggleAdminMenu">
              Admin ▾
            </a>
            <div v-if="isAdminMenuOpen" class="dropdown-menu">
              <router-link to="/admin" class="dropdown-item" @click="closeMenus">Productos</router-link>
              <router-link to="/admin-orders" class="dropdown-item" @click="closeMenus">Órdenes</router-link>
            </div>
          </div>

          <router-link v-if="!user" to="/login" class="nav-link" @click="closeMenus">Iniciar sesión</router-link>
          <a v-else href="#" @click.prevent="logout" class="nav-link">Cerrar sesión</a>
        </nav>
      </div>
    </header>

    <main class="main">
      <slot></slot>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container footer-content">
        <div class="footer-brand">
          <h3>Apúntate al paseo</h3>
          <p>Turismo por Colombia y el Mundo - Seriedad, responsabilidad y cumplimiento.</p>
        </div>

        <div class="footer-contact">
          <h4>Contáctanos</h4>
          <ul>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V21a1 1 0 01-1 1C10.85 22 2 13.15 2 2a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.2 2.2z" />
              </svg>
              <a href="tel:+573206348744">+57 320 6348744</a>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4.236l-8 4.8-8-4.8V6l8 4.8L20 6v2.236z" />
              </svg>
              <a href="mailto:apuntatealpaseo@gmail.com" target="_blank"
                rel="noopener noreferrer">apuntatealpaseo@gmail.com</a>
            </li>
            <!-- <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  d="M12 2a7 7 0 00-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 119.5 9 2.5 2.5 0 0112 11.5z" />
              </svg>
              <a href="https://goo.gl/maps" target="_blank" rel="noopener noreferrer">Ubicación</a>
            </li> -->
          </ul>
        </div>

        <div class="footer-social">
          <h4>Síguenos</h4>
          <div class="social-links">
            <a href="https://wa.me/573206348744" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
              class="social">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path
                  d="M13.601 2.326A7.92 7.92 0 0 0 8.02 0C3.58 0 .058 3.522.058 7.86c0 1.385.36 2.737 1.044 3.93L0 16l4.316-1.088a7.86 7.86 0 0 0 3.704.945h.003c4.438 0 7.96-3.522 7.96-7.86 0-2.104-.82-4.083-2.382-5.611zM8.023 14.5a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.565.647.684-2.5-.156-.256a6.6 6.6 0 1 1 12.34-3.507 6.6 6.6 0 0 1-6.706 6.68zm3.676-4.937c-.2-.1-1.177-.58-1.36-.646-.182-.067-.315-.1-.447.1-.133.2-.512.646-.627.78-.115.133-.232.15-.431.05-.2-.1-.84-.31-1.6-.99-.59-.525-.986-1.175-1.102-1.375-.115-.2-.012-.307.088-.406.09-.09.2-.232.3-.347.1-.115.133-.2.2-.333.067-.133.034-.25-.017-.347-.05-.1-.447-1.08-.613-1.476-.16-.383-.324-.331-.447-.337h-.381a.73.73 0 0 0-.53.25c-.182.2-.695.68-.695 1.66s.712 1.927.812 2.06c.1.133 1.4 2.133 3.395 2.987.475.205.846.327 1.136.418.477.152.912.13 1.256.079.383-.057 1.177-.481 1.343-.946.166-.465.166-.86.116-.946-.05-.086-.182-.133-.381-.232z" />
              </svg>
            </a>
            <a href="https://www.facebook.com/people/Apuntate-al-Paseo/100063650706415/?locale=es_LA" target="_blank"
              rel="noopener noreferrer" aria-label="Facebook" class="social">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  d="M22 12a10 10 0 10-11.5 9.9v-7h-2v-2.9h2V9.5c0-2 1.2-3.1 3-3.1.9 0 1.8.1 1.8.1v2h-1c-1 0-1.3.6-1.3 1.2v1.5h2.3L14.9 15h-2v7A10 10 0 0022 12z" />
              </svg>
            </a>
            <a href="https://www.instagram.com/apuntatealpaseo/" target="_blank" rel="noopener noreferrer"
              aria-label="Instagram" class="social">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <circle cx="18.5" cy="5.5" r="1.5"></circle>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container">
          <p> Apúntate al paseo · Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>


    <!-- WhatsApp Button -->
    <a href="https://wa.me/573206348744?text=Hola%20quiero%20más%20información%20sobre%20su%20servicio"
      class="whatsapp-button" target="_blank" rel="noopener noreferrer" aria-label="Contactar por WhatsApp">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="50" height="50" fill="white"
        aria-hidden="true">
        <path
          d="M13.601 2.326A7.92 7.92 0 0 0 8.02 0C3.58 0 .058 3.522.058 7.86c0 1.385.36 2.737 1.044 3.93L0 16l4.316-1.088a7.86 7.86 0 0 0 3.704.945h.003c4.438 0 7.96-3.522 7.96-7.86 0-2.104-.82-4.083-2.382-5.611zM8.023 14.5a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.565.647.684-2.5-.156-.256a6.6 6.6 0 1 1 12.34-3.507 6.6 6.6 0 0 1-6.706 6.68zm3.676-4.937c-.2-.1-1.177-.58-1.36-.646-.182-.067-.315-.1-.447.1-.133.2-.512.646-.627.78-.115.133-.232.15-.431.05-.2-.1-.84-.31-1.6-.99-.59-.525-.986-1.175-1.102-1.375-.115-.2-.012-.307.088-.406.09-.09.2-.232.3-.347.1-.115.133-.2.2-.333.067-.133.034-.25-.017-.347-.05-.1-.447-1.08-.613-1.476-.16-.383-.324-.331-.447-.337h-.381a.73.73 0 0 0-.53.25c-.182.2-.695.68-.695 1.66s.712 1.927.812 2.06c.1.133 1.4 2.133 3.395 2.987.475.205.846.327 1.136.418.477.152.912.13 1.256.079.383-.057 1.177-.481 1.343-.946.166-.465.166-.86.116-.946-.05-.086-.182-.133-.381-.232z" />
      </svg>
    </a>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useStore } from '@/store'
import { useRouter } from 'vue-router'
import { logoutUser } from '@/services/firebase'

const store = useStore()
const router = useRouter()
const isMobileMenuOpen = ref(false)
const isMobileView = ref(false)
const isAdminMenuOpen = ref(false)

const cartCount = computed(() => store.cartCount)
const user = computed(() => store.user)

const toggleMobileMenu = () => { isMobileMenuOpen.value = !isMobileMenuOpen.value }
const toggleCart = () => { store.toggleCart() }

const toggleAdminMenu = () => {
  isAdminMenuOpen.value = !isAdminMenuOpen.value
}
const closeMenus = () => {
  isAdminMenuOpen.value = false
  if (isMobileView.value) isMobileMenuOpen.value = false
}

const checkScreenSize = () => {
  isMobileView.value = window.innerWidth < 768
  if (!isMobileView.value) isMobileMenuOpen.value = false
}
onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', checkScreenSize)
})

const logout = async () => {
  try {
    await logoutUser()
    store.clearCart()
    store.user = null
    router.push('/login')
  } catch (error) {
    console.error('Error al cerrar sesión:', error)
  }
}
</script>

<style scoped>
/* estilos dropdown */
.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 160px;
  z-index: 100;
}

.dropdown-item {
  display: block;
  padding: 0.5rem 1rem;
  color: #374151;
  text-decoration: none;
}

.dropdown-item:hover {
  background: #f3f4f6;
}

.header .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

/* Grupo de acciones a la derecha (carrito + hamburguesa) */
.header-actions {
  display: flex;
  align-items: center;
  gap: .5rem;
}

/* Botón carrito pegado al logo: por defecto oculto (desktop); visible en mobile */
.cart-button {
  position: relative;
  display: none;
  /* desktop: oculto */
  background: none;
  border: none;
  padding: .5rem;
  cursor: pointer;
}

.cart-button svg {
  width: 24px;
  height: 24px;
  color: var(--dark-color);
}

.cart-button .badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  border-radius: 9999px;
  background: var(--primary-color);
  color: #fff;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  padding: 0 4px;
}

/* En mobile: muestra el botón carrito y oculta el link "Carrito" del menú */
@media (max-width:768px) {
  .cart-button {
    display: flex;
  }

  .nav-link.cart-link {
    display: none;
  }
}


.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding: 0 1rem;
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
}

.logo a {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary-color);
  text-decoration: none;
  z-index: 1001;
}

/* Mobile menu button */
.mobile-menu-button {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  z-index: 1001;
}

.menu-icon {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 24px;
  height: 20px;
  position: relative;
}

.menu-icon span {
  display: block;
  width: 100%;
  height: 2px;
  background-color: var(--dark-color);
  transition: all 0.3s ease;
}

.menu-icon.open span:nth-child(1) {
  transform: translateY(9px) rotate(45deg);
}

.menu-icon.open span:nth-child(2) {
  opacity: 0;
}

.menu-icon.open span:nth-child(3) {
  transform: translateY(-9px) rotate(-45deg);
}

.nav {
  display: flex;
  gap: 1.5rem;
  transition: all 0.3s ease;
}

.nav-link {
  color: var(--dark-color);
  text-decoration: none;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: color 0.2s ease;
  white-space: nowrap;
}

.nav-link:hover,
.router-link-active {
  color: var(--primary-color);
}

.cart-count {
  background-color: var(--primary-color);
  color: white;
  border-radius: 50%;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .mobile-menu-button {
    display: block;
  }

  .nav {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: white;
    flex-direction: column;
    gap: 0;
    max-height: 0;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    width: 100%;
  }

  .nav.mobile-open {
    max-height: 400px;
    padding: 1rem 0;
  }

  .nav-link {
    padding: 0.75rem 1.5rem;
    border-bottom: 1px solid #f0f0f0;
    width: 100%;
    box-sizing: border-box;
  }

  .nav-link:last-child {
    border-bottom: none;
  }
}

.main {
  flex: 1;
  padding: 2rem 0;
}

.footer {
  background-color: var(--dark-color);
  color: white;
  padding: 2rem 0 0;
  margin-top: auto;
}

.footer p {
  text-align: left;
  margin: 0;
}

.footer-content {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr;
  gap: 2rem;
  align-items: start;
}

.footer-brand h3 {
  margin: 0 0 .5rem 0;
}

.footer-contact ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: .5rem;
}

.footer-contact li {
  display: flex;
  align-items: center;
  gap: .5rem;
  color: #e6e6e6;
}

.footer-contact a,
.footer-contact span {
  color: #e6e6e6;
  text-decoration: none;
}

.footer-contact a:hover {
  color: var(--primary-color);
}

.footer-social .social-links {
  display: flex;
  gap: .75rem;
}

.social {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, .12);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform .2s ease, background .2s ease, color .2s ease;
}

.social:hover {
  transform: translateY(-2px);
  background: white;
  color: var(--primary-color);
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, .15);
  margin-top: 2rem;
  padding: 1rem 0;
}

@media (max-width: 900px) {
  .footer-content {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .footer-content {
    grid-template-columns: 1fr;
  }

  .footer p {
    text-align: center;
  }
}

/* Botón fijo de WhatsApp */
.whatsapp-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background-color: #25D366;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;
  z-index: 1000;
}

.whatsapp-button:hover {
  transform: scale(1.1);
}
</style>
