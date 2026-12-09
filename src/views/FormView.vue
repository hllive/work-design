<script setup lang="ts">
import FormBuilder from '@/components/FormBuilder.vue'
import { h, reactive } from 'vue'

const formModel = reactive<any>({})
const formRules = { name: [{ required: true, message: '请输入姓名' }] }
const formItems: any = [
  // 普通表单项
  {
    label: '编号',
    field: 'code',
    placeholder: '请输入编号',
    onChange(value: string) {
      console.log(value)
    },
    itemSlots: {
      help: () => h('span', {}, '编号帮助信息'),
      extra: () => h('span', {}, '编号额外内容'),
    },
  }, // placeholder属性和onChange事件透传给动态表单组件<a-input>
  {
    label: '自定义组件',
    type: () => h('div', null, '自定义表达组件'),
    field: 'cost',
    placeholder: '自定义组件能接受',
  }, // placeholder会透传给函数组件props
  { label: '可隐藏的', hidden: true },
  {
    label: '性别',
    type: 'select',
    field: 'sex',
    placeholder: '请选择性别',
    options: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
    ],
  },
  {
    label: '姓名',
    field: 'name',
    placeholder: '请输入姓名',
    help: '姓名帮助信息', // <form-item> Props
    extra: '姓名额外内容' // <form-item> Props
  },
  // help和extra的表单项属性+插槽
  {
    field: 'address',
    placeholder: '请输入地址',
    tooltip: '请输入家庭地址',
    // form-item插槽函数形式
    // label: () => h('span', {}, '地址'),
    // help: () => h('span', {}, '帮助信息'),
    // extra: () => h('span', {}, '显示额外内容')
  },
  {
    label: '手机号码',
    field: 'phone',
    placeholder: '请输入手机号码',
    // 如对象中包含extra字段(对象)，在form-item的#extra插槽中递归渲染form-item
    // extra: { label: '区号', field: 'areaCode', placeholder: '请输入区号' }
  },
  {
    label: '银行卡号',
    field: 'bankCard',
    placeholder: '请输入银行卡号',
    // 如对象中包含extra字段(数组)，在form-item的#extra插槽中递归渲染form-item
    // extra: [
    //   { label: '开发银行', field: 'bank', placeholder: '请输入开发银行' },
    //   { label: '银行地址', field: 'bankAddress', placeholder: '请输入银行地址' }
    // ]
  },
]
const formProps: any = {
  style: { width: '500px' },
  model: formModel,
  rules: formRules,
  autoLabelWidth: true,
  scrollToFirstError: true,
  onSubmit(data: any, ev: any) {
    console.log(data, ev)
  },
}
</script>

<script setup lang="ts"></script>
<template>
  <main
    style="
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    "
  >
    <FormBuilder v-model="formModel" :form-props="formProps" :form-items="formItems"></FormBuilder>
  </main>
</template>
