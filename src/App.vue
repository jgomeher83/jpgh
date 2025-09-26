<template>
  <DefaultLayout>
    <router-view />
  </DefaultLayout>
  <CartSidebar />
</template>

<script setup>
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import CartSidebar from "@/components/CartSidebar.vue"
// Main app component
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
</style>
