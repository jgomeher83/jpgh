<template>
  <div class="profile-page">
    <div class="container">
      <h1>Mi Perfil</h1>

      <!-- No logueado -->
      <div v-if="!user" class="card center">
        <p>Por favor inicia sesión para ver y editar tu perfil.</p>
        <router-link to="/login" class="btn btn-primary">Iniciar sesión</router-link>
      </div>

      <!-- Logueado -->
      <div v-else class="profile-wrap">
        <!-- Header -->
        <div class="card profile-header">
          <div class="avatar-col">
            <img
              :src="avatarPreview || user.photoURL || fallbackAvatar"
              :alt="user.displayName || 'Usuario'"
              class="avatar"
              @error="onAvatarError"
            />
          </div>

          <div class="info-col">
            <h2>{{ form.displayName || 'Usuario' }}</h2>
            <p class="muted">{{ user.email }}</p>
            <p v-if="user.metadata?.creationTime" class="muted">
              Miembro desde {{ formatDate(user.metadata.creationTime) }}
            </p>
          </div>

          <div class="header-actions">
            <button class="btn btn-outline" @click="logout">Cerrar sesión</button>
          </div>
        </div>

        <!-- Tab: Datos -->
        <div class="card">
          <h3>Datos personales</h3>
          <div class="grid-2">
            <label>
              Nombre completo
              <input
                v-model.trim="form.displayName"
                type="text"
                class="input"
                placeholder="Tu nombre"
              />
            </label>
          </div>

          <div class="row end">
            <button class="btn btn-light" @click="resetDatos" :disabled="isSaving">
              Cancelar
            </button>
            <button class="btn btn-primary" @click="saveDatos" :disabled="isSaving">
              {{ isSaving ? 'Guardando…' : 'Guardar cambios' }}
            </button>
          </div>
        </div>

        <!-- Tab: Direcciones -->
        <div class="card">
          <h3>Mis Direcciones</h3>

          <!-- Lista -->
          <div v-if="addresses.length > 0 && !addingNew">
            <ul class="address-list">
              <li v-for="addr in addresses" :key="addr.id" class="address-card">
                <div class="card-content">
                  <strong>{{ addr.address }}</strong>
                  <span>{{ addr.barrio }} – {{ addr.city }}</span>
                  <span>{{ addr.department }}</span>
                  <span>📞 {{ addr.phone }}</span>
                  <p v-if="addr.notes">{{ addr.notes }}</p>
                </div>
                <div class="address-actions">
                  <button class="btn-light btn-sm" @click="editAddress(addr)">
                    Editar
                  </button>
                  <button class="btn-danger btn-sm" @click="askDeleteAddress(addr.id)">
                    Eliminar
                  </button>
                </div>
              </li>
            </ul>

            <div class="add-address-wrapper">
              <button @click="addingNew = true" class="add-address-btn">
                + Añadir nueva dirección
              </button>
            </div>
          </div>

          <!-- Formulario -->
          <div v-else>
            <form @submit.prevent="saveNewAddress" class="address-form">
              <input v-model="shippingForm.address" placeholder="Dirección (calle, número)" required />
              <input v-model="shippingForm.barrio" placeholder="Barrio / Sector" required />
              <input v-model="shippingForm.city" placeholder="Ciudad" required />
              <input v-model="shippingForm.department" placeholder="Departamento / Provincia" required />
              <input v-model="shippingForm.phone" placeholder="Teléfono de contacto" required />
              <textarea v-model="shippingForm.notes" placeholder="Indicaciones adicionales"></textarea>

              <div class="modal-actions">
                <button type="button" @click="cancelAddressForm" class="btn-cancel">Cancelar</button>
                <button type="submit" class="btn-primary">
                  {{ editingId ? 'Actualizar dirección' : 'Guardar dirección' }}
                </button>
              </div>
            </form>

            <!-- Mensaje de éxito -->
            <p v-if="successMsg" class="success-msg">{{ successMsg }}</p>
          </div>
        </div>
      </div> <!-- /logueado -->
    </div>

    <!-- MODAL CONFIRMAR ELIMINAR DIRECCIÓN -->
    <div v-if="showDeleteConfirm" class="modal-overlay">
      <div class="modal small">
        <h2>¿Eliminar dirección?</h2>
        <p class="subtitle">Esta acción no se puede deshacer.</p>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" @click="cancelDeleteAddress">
            Cancelar
          </button>
          <button type="button" class="btn-danger" @click="confirmDeleteAddress">
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useStore } from '@/store'
import { useRouter } from 'vue-router'
import { logoutUser, updateUserProfile as updateUserProfileFirebase } from '@/services/firebase'
import { getUserProfile, updateUserProfile as updateUserProfileBackend } from '@/services/backend'

const store = useStore()
const router = useRouter()

/* Estado base */
const user = computed(() => store.user)
const fallbackAvatar = 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'

const TABS = [
  { id: 'datos', label: 'Datos' },
  { id: 'direcciones', label: 'Direcciones' },
  { id: 'preferencias', label: 'Preferencias' }
]
const activeTab = ref('datos')

/* Datos */
const form = reactive({ displayName: '', phone: '' })
const avatarPreview = ref('')
const isSaving = ref(false)

/* Direcciones */
const addresses = computed(() => store.addresses)
const addingNew = ref(false)
const editingId = ref(null)
const shippingForm = ref({
  address: '',
  barrio: '',
  city: '',
  department: '',
  phone: '',
  notes: ''
})

/* Preferencias */
const prefs = reactive({ emailNotifications: true, whatsappNotifications: true })
const isSavingPrefs = ref(false)

/* Métodos auxiliares */
const formatDate = (d) => new Date(d).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })
const showDeleteConfirm = ref(false)
const addressToDelete = ref(null) // o item a borrar
function askDeleteAddress(id) {
  addressToDelete.value = id
  showDeleteConfirm.value = true
}

async function confirmDeleteAddress() {
  if (addressToDelete.value) {
    await store.deleteAddress(addressToDelete.value)
    addressToDelete.value = null
  }
  showDeleteConfirm.value = false
}

function cancelDeleteAddress() {
  addressToDelete.value = null
  showDeleteConfirm.value = false
}


function editAddress(addr) {
  editingId.value = addr.id
  Object.assign(shippingForm.value, addr)
  addingNew.value = true
}
async function deleteAddress(id) {
  if (confirm('¿Eliminar esta dirección?')) {
    await store.deleteAddress(id)
  }
}


/* Preferencias */
async function savePreferencias() {
  isSavingPrefs.value = true
  await store.savePreferences({ ...prefs })
  isSavingPrefs.value = false
}

/* Sesión */
async function logout() {
  await logoutUser()
  store.user = null
  router.push('/login')
}

/* Hidratación */
function hydrateFromUser() {
  form.displayName = user.value?.displayName || ''
  form.phone = user.value?.phone || ''
}


const successMsg = ref('')

async function saveNewAddress() {
  try {
    if (editingId.value) {
      await store.updateAddress(editingId.value, shippingForm.value)
      successMsg.value = '✅ Dirección actualizada correctamente'
    } else {
      await store.saveAddress(shippingForm.value)
      successMsg.value = '✅ Dirección guardada correctamente'
    }

    setTimeout(() => { successMsg.value = '' }, 2500)
    cancelAddressForm()
  } catch (err) {
    console.error('❌ Error guardando dirección:', err)
    alert('No se pudo guardar la dirección')
  }
}

function cancelAddressForm() {
  editingId.value = null
  addingNew.value = false
  Object.keys(shippingForm.value).forEach(k => (shippingForm.value[k] = ''))
  successMsg.value = ''
}
/* Datos */
async function saveDatos() {
  try {
    isSaving.value = true

    // 1️⃣ Actualizar en Firebase
    // await updateUserProfileFirebase({ displayName: form.displayName })

    // 2️⃣ Actualizar en backend
    await updateUserProfileBackend({ name: form.displayName })

    // 3️⃣ Refrescar desde backend
    const refreshed = await getUserProfile()
    store.user = {
      ...store.user,
      displayName: refreshed.name
    }

    alert('✅ Nombre actualizado')
  } catch (e) {
    console.error('❌ saveDatos:', e)
    alert('No se pudo guardar los cambios')
  } finally {
    isSaving.value = false
  }
}





watch(user, async (u) => {
  if (u) {
    hydrateFromUser()
    await store.fetchAddresses()   // 🔑 así sí carga siempre al entrar
  }
}, { immediate: true })


onMounted(() => { hydrateFromUser() })


</script>

<style scoped>

/* === OVERLAY Y MODAL === */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

.modal {
  background: #fff;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  max-width: 420px;
  width: 100%;
  text-align: center;
  animation: fadeIn 0.25s ease-out;
}

.modal.small {
  max-width: 360px;
  padding: 18px;
}

.modal h2 {
  margin-bottom: 10px;
  font-size: 1.3rem;
  font-weight: 700;
  color: #111827;
}

.modal .subtitle {
  color: #6b7280;
  font-size: 0.95rem;
  margin-bottom: 1.2rem;
}

/* === ACCIONES MODAL === */
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-secondary {
  background: #f3f4f6;
  color: #111827;
  border: 1px solid #e5e7eb;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.25s ease;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #ef4444;
  color: #fff;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.25s ease;
}

.btn-danger:hover {
  background: #dc2626;
}

/* === ANIMACIÓN === */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.btn-cancel {
  background: #fef2f2;
  color: #ef4444;
  padding: .6rem 1.2rem;
  border-radius: 8px;
  border: 1px solid #ef4444;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.btn-cancel:hover {
  background: #fee2e2;
}

.success-msg {
  margin-top: 1rem;
  color: #16a34a;
  font-weight: 600;
  font-size: .9rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Reuso del estilo de cart.vue */
.address-list {
  list-style: none;
  padding: 0;
  margin: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.address-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  background: #f9fafb;
}

.address-actions {
  display: flex;
  gap: .5rem;
}

.add-address-btn {
  width: 100%;
  border: 2px dashed #6366f1;
  background: #f9fafb;
  border-radius: 10px;
  padding: 1rem;
  font-weight: 600;
  color: #6366f1;
  text-align: center;
  cursor: pointer;
}

.address-form input,
.address-form textarea {
  width: 100%;
  margin-bottom: .75rem;
  padding: .6rem .8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn-primary {
  background: #6366f1;
  color: white;
  padding: .6rem 1.2rem;
  border-radius: 8px;
}

.btn-secondary {
  background: #f3f4f6;
}

.btn-danger {
  background: #ef4444;
  color: white;
  padding: .4rem .8rem;
  border-radius: 6px;
}

.btn-sm {
  font-size: .85rem;
  padding: .3rem .6rem;
}

/* Layout base */
.profile-page {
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

h3 {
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

/* Header perfil */
.profile-header {
  display: grid;
  grid-template-columns: 220px 1fr auto;
  gap: 16px;
  align-items: center;
}

.avatar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid #f3f4f6;
  box-shadow: 0 6px 22px rgba(0, 0, 0, .08);
}

.avatar-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 10px;
}

.info-col h2 {
  margin: 0 0 4px;
}

.muted {
  color: #6b7280;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

/* Tabs */
.tabs {
  display: flex;
  gap: 8px;
  margin: 8px 0 16px;
  flex-wrap: wrap;
}

.tab {
  padding: 8px 12px;
  border-radius: 9999px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
}

.tab.active {
  background: #111827;
  color: #fff;
  border-color: #111827;
}

/* Formulario */
.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

@media (max-width: 720px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}

label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-weight: 600;
}

.input {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  outline: none;
}

.input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, .12);
}

.input-sm {
  padding: 8px 10px;
  font-size: 13px;
  border-radius: 8px;
}

.mt-6 {
  margin-top: 6px;
}

/* Switch simple */
.switch {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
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

.hidden-input {
  display: none;
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.end {
  justify-content: flex-end;
}

/* Varios */
.profile-wrap {
  margin-bottom: 40px;
}
</style>
