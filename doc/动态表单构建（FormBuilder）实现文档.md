# 动态表单构建（FormBuilder）实现文档

> 用于给 ClaudeCode 复用的技术总结。技术栈：**Vue 3.5.42 + @arco-design/web-vue**，使用 **TSX** 实现动态组件渲染。

---

## 1. 需求概述

实现 `<FormBuilder>` 组件，根据 `formItems` 配置数组动态渲染表单：

```vue
<FormBuilder
  v-model="formModel"
  :form-props="formProps"
  :form-rules="formRules"
  :form-items="formItems"
/>
```

### 输入约束

| Prop                     | 说明                   |
| ------------------------ | ---------------------- |
| `v-model` (`modelValue`) | 表单数据对象，**必填** |
| `formProps`              | `<a-form>` 的 Props    |
| `formRules`              | 校验规则               |
| `formItems`              | 动态表单项定义数组     |

### formItems 单项结构（约定）

```typescript
const formItems = [
  // 普通 input
  {
    label: '编号',
    field: 'code',
    placeholder: '请输入编号',
    onChange() {},                    // 事件透传给 <a-input>
    itemSlots: {                      // <a-form-item> 插槽
      label: () => h('span', {}, '标签'),
      help:  () => h('span', {}, '帮助信息'),
      extra: () => h('span', {}, '额外内容'),
    },
  },
  // 自定义组件（type 为函数）
  {
    label: '自定义组件',
    type: () => h('div', {}, '自定义渲染组件'),
    field: 'custom',
    placeholder: '透传给自定义组件的 Props',
  },
  // 隐藏项（hidden=true 需过滤）
  { label: '可隐藏的', field: 'hide', hidden: true },
  // select
  {
    label: '性别',
    type: 'select',
    field: 'sex',
    placeholder: '请选择性别',
    options: [{ label: '男', value: 1 }, { label: '女', value: 0 }],
  },
  // checkbox（content 为默认插槽）
  {
    label: '启用状态',
    type: 'checkbox',
    field: 'enabled',
    content: '启用服务',                       // 字符串写法
    // content: () => h('span', {}, '启用服务'), // 函数写法也支持
  },
  // 具名插槽 slots
  {
    label: '地址',
    field: 'address',
    placeholder: '请输入地址',
    slots: {
      append: () => h('span', {}, '导入'),     // → <a-input> #append
      // prepend: () => h('span', {}, '前置') // → <a-input> #prepend
    },
  },
]
```

### 行为约定

1. **`type` 缺省为 `input`**；`type` 支持字符串映射或函数（自定义组件）。
2. **`itemSlots`** → 透传给 `<a-form-item>` 的插槽。
3. **`hidden: true`** → 过滤不渲染。
4. **`content`** → 动态组件的**默认插槽**（支持字符串或函数）。
5. **`slots`** → 动态组件的**具名插槽**。
6. **其余未识别字段**（`placeholder` / `options` / `onChange` / 自定义 props 等）→ 全部透传给动态组件。

### Props 分流规则

```typescript
const FORM_ITEM_PROPS = ['field', 'label', 'help', 'extra', 'tooltip', 'required', 'rules']
const OPERATE_PROPS = ['type', 'hidden', 'itemProps']
// 不透传给动态组件的字段（插槽相关字段也排除）
const COMPONENT_PROPS = [
  ...FORM_ITEM_PROPS,
  ...OPERATE_PROPS,
  'itemSlots',
  'content',
  'slots',
]
```

- `FORM_ITEM_PROPS` → 传给 `<a-form-item>`
- `OPERATE_PROPS` + 插槽字段 → **丢弃**
- 其余 → **透传给动态组件**

---

## 2. 最终实现（FormBuilder.vue）

```vue
<script setup lang="tsx">
import { computed } from 'vue'
import {
  Form, FormItem,
  AutoComplete, Cascader, Checkbox, CheckboxGroup, ColorPicker,
  DatePicker, Input, InputNumber, InputTag, Mention, Radio, RadioGroup,
  Rate, Select, Slider, Switch, Textarea, TimePicker, TreeSelect, Upload,
} from '@arco-design/web-vue'
import { pick, omit } from './utils' // 已存在，直接引用

/* ---------------- v-model ---------------- */
const model = defineModel<Record<string, any>>({ required: true })

/* ---------------- props ---------------- */
const props = withDefaults(defineProps<{
  formProps?: Record<string, any>
  formRules?: Record<string, any>
  formItems?: any[]
}>(), {
  formProps: () => ({}),
  formRules: () => ({}),
  formItems: () => [],
})

/* ---------------- 常量 ---------------- */
const FORM_ITEM_PROPS = ['field', 'label', 'help', 'extra', 'tooltip', 'required', 'rules']
const OPERATE_PROPS = ['type', 'hidden', 'itemProps']
const COMPONENT_PROPS = [
  ...FORM_ITEM_PROPS,
  ...OPERATE_PROPS,
  'itemSlots',
  'content',
  'slots',
]

const componentMap: Record<string, any> = {
  autoComplete: AutoComplete,
  cascader: Cascader,
  checkbox: Checkbox,
  checkboxGroup: CheckboxGroup,
  colorPicker: ColorPicker,
  datePicker: DatePicker,
  input: Input,
  inputNumber: InputNumber,
  inputTag: InputTag,
  mention: Mention,
  radio: Radio,
  radioGroup: RadioGroup,
  rate: Rate,
  select: Select,
  slider: Slider,
  switch: Switch,
  textarea: Textarea,
  timePicker: TimePicker,
  treeSelect: TreeSelect,
  upload: Upload,
}

/* ---------------- 计算 & 工具 ---------------- */
const visibleItems = computed(() =>
  props.formItems.filter((item) => !item.hidden),
)

const getFormItemProps = (item: any) => {
  const { itemProps = {}, ...rest } = item
  return { ...pick(rest, FORM_ITEM_PROPS), ...itemProps }
}
const getComponentProps = (item: any) => omit(item, COMPONENT_PROPS)
const getComponent = (item: any) => {
  const { type = 'input' } = item
  return typeof type === 'string' ? componentMap[type] || Input : type
}

/* ---------------- 渲染单个表单项 ---------------- */
const renderItem = (item: any, index: number) => {
  const Comp = getComponent(item)
  const itemProps = getFormItemProps(item)
  const compProps = getComponentProps(item) // { placeholder, options, onChange, ... }

  // 动态组件插槽：content(默认) + slots(具名)
  const compSlots: Record<string, any> = {}
  if (item.content !== undefined) {
    compSlots.default = typeof item.content === 'function'
      ? item.content
      : () => item.content
  }
  if (item.slots) Object.assign(compSlots, item.slots)

  // ✅ 用展开符 {..compProps}，不要用 v-bind={compProps}（见第 3 节坑 1）
  const renderComp = item.field ? (
    <Comp
      {...compProps}
      v-model={[model.value[item.field], 'modelValue']}
      v-slots={compSlots}
    />
  ) : (
    <Comp {...compProps} v-slots={compSlots} />
  )

  return (
    <FormItem
      key={item.field ?? index}
      {...itemProps}
      v-slots={{ ...item.itemSlots, default: () => renderComp }}
    />
  )
}

/* ---------------- 根渲染 ---------------- */
const render = () => (
  <Form {...props.formProps} model={model.value} rules={props.formRules}>
    {visibleItems.value.map((item, index) => renderItem(item, index))}
  </Form>
)
</script>

<template>
  <component :is="render" />
</template>
```

---

## 3. 三个必须知道的坑（重要！）

### 坑 1：`v-bind={obj}` 不可靠，用 `{...obj}` 展开符

| 写法                 | 可靠性                                                       |
| -------------------- | ------------------------------------------------------------ |
| `v-bind={compProps}` | ❌ 依赖 `@vitejs/plugin-vue-jsx` 版本，某些版本会把它当成名为 `v-bind` 的普通 prop，导致 `placeholder`/`options`/`onChange` **全部丢失** |
| `{...compProps}`     | ✅ JSX 原生展开符，任何版本行为一致                           |

**必须**在透传 props 处使用 `{...compProps}`。

---

### 坑 2：动态字段上的 `v-model` 不触发 emit

```tsx
v-model={[model.value[item.field], 'modelValue']}
```

编译结果为：

```js
modelValue={model.value[item.field]}
onUpdate:modelValue={(v) => { model.value[item.field] = v }}  // ⚠️ 直接改属性
```

**只修改 `model.value` 对象内部属性，不触发 `update:modelValue` emit**。

| 场景                                                         | 后果                                      |
| ------------------------------------------------------------ | ----------------------------------------- |
| 父组件 `v-model="formModel"`，`formModel` 为 `ref({})` / `reactive({})` | ✅ 值正常更新（同一对象引用），**功能 OK** |
| 父组件监听 `@update:modelValue`（脏值追踪、格式化、联动等）  | ⚠️ **不会触发**                            |

**如需要 emit，改用显式绑定：**

```tsx
const renderComp = item.field ? (
  <Comp
    {...compProps}
    modelValue={model.value[item.field]}
    onUpdate:modelValue={(val: any) => {
      model.value = { ...model.value, [item.field]: val } // ✅ 触发 emit
    }}
    v-slots={compSlots}
  />
) : (
  <Comp {...compProps} v-slots={compSlots} />
)
```

**默认选用简洁的 `v-model` 写法即可**，仅在需要 emit 副作用时切换。

---

### 坑 3：`<script setup>` 无法 return 渲染函数

`defineModel` 是编译宏，只能在 `<script setup>` 内使用；而 `<script setup>` **不允许 `return () => VNode`**。

**解决**：把渲染函数赋给变量 `render`，模板中通过 `<component :is="render" />` 渲染。

```vue
<script setup lang="tsx">
const render = () => <div>...</div>
</script>

<template>
  <component :is="render" />
</template>
```

> 备选方案：用 `defineComponent` + `useModel(props, 'modelValue')`（Vue 3.4+）在 `setup` 里直接返回渲染函数，但会失去 `defineModel` 的简洁性。

---

## 4. 使用示例（父组件）

```vue
<script setup lang="tsx">
import { h, ref } from 'vue'
import FormBuilder from './FormBuilder.vue'

const formModel = ref<any>({})
const formProps = { layout: 'horizontal' }
const formRules = {
  code: [{ required: true, message: '请输入编号' }],
}
const formItems = [
  {
    label: '编号',
    field: 'code',
    placeholder: '请输入编号',
    onChange(v: string) { console.log('onChange', v) },
    itemSlots: {
      label: () => h('span', {}, '标签'),
      help:  () => h('span', {}, '帮助信息'),
      extra: () => h('span', {}, '额外内容'),
    },
  },
  {
    label: '自定义组件',
    type: () => h('div', {}, '自定义渲染组件'),
    field: 'custom',
    placeholder: '透传给自定义组件的 Props',
  },
  { label: '可隐藏的', field: 'hide', hidden: true },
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
  {
    label: '启用状态',
    type: 'checkbox',
    field: 'enabled',
    content: '启用服务',
  },
  {
    label: '地址',
    field: 'address',
    placeholder: '请输入地址',
    slots: {
      append: () => h('span', {}, '导入'),
    },
  },
]
</script>

<template>
  <FormBuilder
    v-model="formModel"
    :form-props="formProps"
    :form-rules="formRules"
    :form-items="formItems"
  />
</template>
```

---

## 5. 编译结果参考（便于验证）

### `formItems[0]`（编号，input）

```js
h(Input, {
  placeholder: '请输入编号',
  onChange: () => {},
  modelValue: model.value.code,
  'onUpdate:modelValue': (v) => { model.value.code = v },
}, { /* v-slots: itemSlots + content + slots */ })
```

### `formItems[3]`（性别，select）

```js
h(Select, {
  placeholder: '请选择性别',
  options: [{ label: '男', value: 1 }, { label: '女', value: 0 }],
  modelValue: model.value.sex,
  'onUpdate:modelValue': (v) => { model.value.sex = v },
})
```

---

## 6. 复用速查表

| 需求点                                     | 实现方式                                                     |
| ------------------------------------------ | ------------------------------------------------------------ |
| 双向绑定表单对象                           | `defineModel<Record<string, any>>({ required: true })`       |
| `<script setup>` + 渲染函数                | `const render = () => ...` + `<component :is="render" />`    |
| 过滤隐藏项                                 | `props.formItems.filter(i => !i.hidden)`                     |
| `type` 缺省 `input` / 支持函数             | `typeof type === 'string' ? componentMap[type] \|\| Input : type` |
| 组件 props 透传                            | **`{...compProps}`（JSX 展开符）**，禁止 `v-bind={compProps}` |
| 动态字段双向绑定                           | `v-model={[model.value[field], 'modelValue']}`（简洁）/ `modelValue + onUpdate:modelValue`（需 emit） |
| `<a-form-item>` 插槽（`label/help/extra`） | `v-slots={{ ...item.itemSlots, default: () => comp }}`       |
| 动态组件具名插槽                           | `v-slots={{ ...content→default, ...item.slots }}`            |
| `content` 默认插槽（字符串/函数）          | 非函数包装为 `() => content`                                 |
| `itemProps` 手动覆盖                       | `{ ...pick(rest, FORM_ITEM_PROPS), ...itemProps }`           |
| pick/omit                                  | **从 `./utils` 引入，不要重复实现**                          |