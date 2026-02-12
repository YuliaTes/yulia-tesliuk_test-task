<script setup lang="ts">
</script>

<template>
  <div class="app flex flex-col">
    <header class="header bg-neutral-600"/>

    <main class="main bg-neutral-500">
      <RouterView/>
    </main>

    <footer class="footer bg-neutral-600"/>
  </div>
</template>

<style lang="scss">
.app {
  min-height: 100vh;
}

.header {
  height: 60px;
  flex: 0 0 auto;
}

.main {
  flex: 1 1 auto;
  display: block;
}

.footer {
  height: 270px;
  flex: 0 0 auto;
}
</style>