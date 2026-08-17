<script setup lang="ts">
import PostList from '@/components/PostList.vue'
</script>

<template>
  <div id="app">
    <header>
      <h1>Blog</h1>
    </header>

    <main>
      <PostList />
    </main>
  </div>
</template>

<style scoped>
#app {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--space-8) var(--space-4) var(--space-12);
}

header {
  margin-bottom: var(--space-8);
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--color-foreground);
}
</style>