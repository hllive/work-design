<script setup lang="ts">
import { h, ref } from 'vue'
import { Modal } from '@arco-design/web-vue'
import TestForm from './components/TestForm.vue'

const msg = ref('Welcome to Your Vue.js + TypeScript App')
const onSubmit = () => {
  Modal.open({
    title: '提示',
    draggable: true,
    content: () => h(TestForm),
  })
}
</script>

<template>
  <main>
    <h1>{{ msg }}</h1>
    <a-button type="primary" @click="onSubmit">提交按钮</a-button>
  </main>
</template>
