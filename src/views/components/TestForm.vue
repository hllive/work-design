<script setup lang="ts">
import { ref } from 'vue'

const form = ref({
  name: '',
  post: '',
})
</script>
<template>
  <a-form :model="form">
    <a-form-item field="name" label="Name">
      <a-input v-model="form.name" />
    </a-form-item>
    <a-form-item field="post" label="Post">
      <a-select v-model="form.post">
        <a-option value="post1">Post1</a-option>
        <a-option value="post2">Post2</a-option>
        <a-option value="post3">Post3</a-option>
        <a-option value="post4">Post4</a-option>
      </a-select>
    </a-form-item>
  </a-form>
</template>
