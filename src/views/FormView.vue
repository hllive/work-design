<script setup lang="ts">
import FormBuilder from '@/components/FormBuilder.vue'
import { h, reactive, render } from 'vue'
import { Spin, Rate, Link, Divider } from '@arco-design/web-vue'

const formModel = reactive<Record<string, unknown>>({ sex: 1 })
const formRules = { name: [{ required: true, message: '请输入姓名' }] }
const formItems = [
  {
    label: '姓名',
    field: 'name',
    placeholder: '请输入姓名',
    itemProps: {
      contentClass: 'land-space',
    },
    children: [
      {
        field: 'name1',
        placeholder: '请输入姓名1',
        hideLabel: true,
        itemProps: { noStyle: false, style: { marginBottom: 0 } },
      },
      { render: () => h('div', { class: 'dfs' }, '自定义项') },
      /* {
        field: 'reduceLimit',
        type: 'inputNumber',
        hideLabel: true,
        itemProps: { noStyle: true },
      }, */
    ],
  },
  {
    label: '库存预警',
    field: 'stockWarncheck',
    validateTrigger: 'blur',
    type: 'checkbox',
    defaultSlot: '剩余',
    class: 'dfs',
    itemProps: {
      contentClass: 'land-space',
    },
    children: [
      {
        field: 'stockWarn',
        type: 'inputNumber',
        disabled: (form: any) => !form.stockWarncheck,
        noStyle: true,
        placeholder: '库存预警值',
        style: { width: '120px' },
      },
      { render: () => h('div', { class: 'dfs' }, () => '时，发送预警通知') },
    ],
  },
  {
    // 自定义渲染RenderFunction
    render: () => h(Divider, { orientation: 'left' }, () => '工作信息'),
  },
  // 普通input表单项
  {
    label: '编号',
    field: 'code',
    placeholder: '请输入编号',
    onChange() {}, // 事件透传给动态表单组件<a-input>
    // 定义<a-form-item>组件的插槽函数，透传给<a-form-item>组件
    itemSlots: {
      label: () => h(Link, {}, () => '标签'),
      help: () => h(Rate),
      extra: () => h(Spin),
    },
    itemProps: {
      // 透传给<a-form-item>组件的Props
      validateStatus: 'warning',
      feedback: true,
    },
  },
  {
    label: '自定义组件',
    field: 'name',
    placeholder: '透传给自定义组件的Props',
  },
  { label: '可隐藏的', field: 'hide', hidden: true, placeholder: '可隐藏的表单项' },
  {
    label: '性别',
    type: 'select',
    field: 'sex',
    placeholder: '请选择性别',
    options: [
      { label: '男', value: 1 },
      { label: '女', value: 0 },
    ],
  },
  { label: '证件号', field: 'idCard', hidden: () => formModel.sex === 0 },
  {
    label: '启用状态',
    type: 'checkbox',
    field: 'enabled',
    defaultSlot: '启用服务12', // 透传给<a-checkbox>组件的默认插槽
    // defaultSlot: () => h(Tag, {}, () => '启用服务'), // 透传给<a-checkbox>组件的默认插槽(另一种写法)
  },
  {
    label: '地址',
    field: 'address',
    placeholder: '请输入地址',
    error: true, // 透传给<a-input>组件的disabled属性
    slots: {
      /*    append: () => h('span', {}, '导入'), // 透传给<a-input>组件的#append插槽
      prepend: () => h('span', {}, '前置'), // 透传给<a-input>组件的#prepend插槽 */
      // suffix: '后缀元素',
    },
  },
]
const formProps = {
  style: { width: '500px' },
  autoLabelWidth: true,
  scrollToFirstError: true,
  onSubmit(data: unknown, ev: unknown) {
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
      min-height: 80vh;
    "
  >
    <FormBuilder
      v-model="formModel"
      :form-props="formProps"
      :form-rules="formRules"
      :form-items="formItems"
    ></FormBuilder>
  </main>
  <div class="result">{{ JSON.stringify(formModel) }}</div>
</template>
<style>
.land-space {
  gap: 8px;
}
.dfs {
  flex-shrink: 0;
}
</style>
