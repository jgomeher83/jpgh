<template>
  <div class="about-us">
    <main class="container">
      <!-- Hero Section -->
      <section class="hero">
        <h1>Sobre Nosotros</h1>
        <p class="subtitle">Conoce más sobre Apúntate al paseo</p>
      </section>

      <!-- About Section -->
      <section class="about-section">
        <div class="about-content">
          <div class="about-text">
            <h2>Nuestra Historia</h2>
            <p>En Apúntate al paseo, nos enorgullece ofrecer productos de la más alta calidad desde nuestros inicios. Fundada con la visión de proporcionar soluciones confiables en materiales eléctricos, nos hemos convertido en un referente de confianza en el sector.</p>
            <p>Nuestro compromiso con la excelencia y la satisfacción del cliente nos ha permitido crecer y mantener relaciones duraderas con nuestros clientes.</p>
          </div>
          <div class="about-image">
            <img src="https://images.unsplash.com/photo-1581093057306-e0bde3a5d0c6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80" alt="Nuestro equipo de trabajo" loading="lazy">
          </div>
        </div>
      </section>

      <!-- Mission & Vision -->
      <section class="mission-vision">
        <div class="mission">
          <div class="icon">
            <i class="fas fa-bullseye"></i>
          </div>
          <h3>Misión</h3>
          <p>Proporcionar soluciones integrales en materiales eléctricos de la más alta calidad, ofreciendo un servicio personalizado y asesoramiento experto para satisfacer las necesidades de nuestros clientes.</p>
        </div>
        <div class="vision">
          <div class="icon">
            <i class="fas fa-eye"></i>
          </div>
          <h3>Visión</h3>
          <p>Ser reconocidos como la ferretería líder en el sector eléctrico, destacando por nuestra excelencia en servicio, variedad de productos y compromiso con la satisfacción total del cliente.</p>
        </div>
      </section>

      <!-- Values -->
      <section class="values">
        <h2>Nuestros Valores</h2>
        <div class="values-grid">
          <div class="value-card">
            <i class="fas fa-shield-alt"></i>
            <h3>Calidad</h3>
            <p>Trabajamos con los mejores proveedores para ofrecerte productos duraderos y confiables.</p>
          </div>
          <div class="value-card">
            <i class="fas fa-hands-helping"></i>
            <h3>Servicio</h3>
            <p>Nuestro equipo está siempre dispuesto a asesorarte y resolver tus dudas.</p>
          </div>
          <div class="value-card">
            <i class="fas fa-hand-holding-heart"></i>
            <h3>Compromiso</h3>
            <p>Nos esforzamos por superar las expectativas de nuestros clientes en cada interacción.</p>
          </div>
        </div>
      </section>

      <!-- Team --UPDATE!!!!!!!!!!> 
      <!-- <section class="team">
        <h2>Nuestro Equipo</h2>
        <p class="team-subtitle">Conoce al equipo que hace posible Apúntate al paseo</p>
        <div class="team-grid">
          <div class="team-member">
            <div class="member-image">
              <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80" alt="Miembro del equipo" loading="lazy">
            </div>
            <h3>Juan Pérez</h3>
            <p class="position">Gerente General</p>
            <div class="social-links">
              <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin"></i></a>
              <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
            </div>
          </div>
          <div class="team-member">
            <div class="member-image">
              <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=688&q=80" alt="Miembro del equipo" loading="lazy">
            </div>
            <h3>María González</h3>
            <p class="position">Jefa de Ventas</p>
            <div class="social-links">
              <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin"></i></a>
              <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
            </div>
          </div>
        </div>
      </section> -->

      <!-- CTA Section -->
      <section class="cta-section">
        <h2>¿Tienes alguna pregunta?</h2>
        <p>Nuestro equipo está listo para ayudarte con cualquier consulta que tengas sobre nuestros productos o servicios.</p>
        <div class="cta-buttons">
          <a href="https://wa.me/573206348744?text=Hola%20quiero%20más%20información%20sobre%20sus%20productos" class="cta-button whatsapp" target="_blank">
            <i class="fab fa-whatsapp"></i> Escríbenos por WhatsApp
          </a>
          <router-link to="/products" class="cta-button products">
            Ver Productos
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
// No se requiere lógica adicional por ahora
</script>

<style scoped>
.about-us {
  padding: 2rem 0;
  min-height: calc(100vh - 200px);
}

.hero {
  text-align: center;
  padding: 3rem 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
  border-radius: 10px;
  margin-bottom: 3rem;
}

.hero h1 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.subtitle {
  font-size: 1.2rem;
  color: #6c757d;
  margin-bottom: 0;
}

.about-section {
  margin-bottom: 4rem;
}

.about-content {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-items: center;
}

.about-text {
  flex: 1;
  min-width: 300px;
}

.about-text h2 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  font-size: 2rem;
}

.about-text p {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  color: #495057;
}

.about-image {
  flex: 1;
  min-width: 300px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.about-image img {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.3s ease;
}

.about-image img:hover {
  transform: scale(1.03);
}

.mission-vision {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-bottom: 4rem;
}

.mission, .vision {
  flex: 1;
  min-width: 300px;
  background: #fff;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.mission:hover, .vision:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.mission-vision .icon {
  font-size: 2.5rem;
  color: #3498db;
  margin-bottom: 1rem;
}

.mission-vision h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.mission-vision p {
  color: #6c757d;
  line-height: 1.6;
}

.values {
  margin-bottom: 4rem;
  text-align: center;
}

.values h2 {
  color: #2c3e50;
  margin-bottom: 3rem;
  font-size: 2rem;
}

.values-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  justify-content: center;
}

.value-card {
  flex: 1;
  min-width: 250px;
  max-width: 350px;
  background: #fff;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.value-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.value-card i {
  font-size: 2.5rem;
  color: #3498db;
  margin-bottom: 1rem;
  display: block;
}

.value-card h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.value-card p {
  color: #6c757d;
  line-height: 1.6;
}

.team {
  margin-bottom: 4rem;
  text-align: center;
}

.team h2 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 2rem;
}

.team-subtitle {
  color: #6c757d;
  margin-bottom: 3rem;
  font-size: 1.1rem;
}

.team-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  justify-content: center;
}

.team-member {
  flex: 1;
  min-width: 250px;
  max-width: 300px;
  background: #fff;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.team-member:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.member-image {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto 1.5rem;
  border: 5px solid #f8f9fa;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.member-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.team-member h3 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.position {
  color: #6c757d;
  margin-bottom: 1.5rem;
  font-style: italic;
}

.social-links {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.social-links a {
  color: #6c757d;
  font-size: 1.2rem;
  transition: color 0.3s ease;
}

.social-links a:hover {
  color: #3498db;
}

.cta-section {
  text-align: center;
  padding: 4rem 2rem;
  background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
  border-radius: 10px;
  margin-bottom: 2rem;
}

.cta-section h2 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 2rem;
}

.cta-section p {
  color: #6c757d;
  max-width: 700px;
  margin: 0 auto 2rem;
  line-height: 1.6;
}

.cta-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.cta-button {
  display: inline-flex;
  align-items: center;
  padding: 0.8rem 1.5rem;
  border-radius: 5px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.cta-button i {
  margin-right: 0.5rem;
  font-size: 1.2rem;
}

.whatsapp {
  background-color: #25D366;
  color: white;
}

.whatsapp:hover {
  background-color: #128C7E;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(37, 211, 102, 0.3);
}

.products {
  background-color: #3498db;
  color: white;
}

.products:hover {
  background-color: #2980b9;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(52, 152, 219, 0.3);
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero h1 {
    font-size: 2rem;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .about-content, .mission-vision, .values-grid, .team-grid {
    flex-direction: column;
    align-items: center;
  }
  
  .about-text, .about-image, .mission, .vision, .value-card, .team-member {
    min-width: 100%;
  }
  
  .cta-buttons {
    flex-direction: column;
    gap: 1rem;
  }
  
  .cta-button {
    width: 100%;
    justify-content: center;
  }
}
</style>
