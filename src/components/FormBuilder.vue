<script setup lang="tsx">
import { computed } from 'vue'
import {
  Form,
  FormItem,
  AutoComplete,
  Cascader,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  DatePicker,
  Input,
  InputNumber,
  InputTag,
  Mention,
  Radio,
  RadioGroup,
  Rate,
  Select,
  Slider,
  Switch,
  Textarea,
  TimePicker,
  TreeSelect,
  Upload,
} from '@arco-design/web-vue'
import { omit } from '@arco-design/web-vue/es/_utils/omit'
import pick from '@arco-design/web-vue/es/_utils/pick'

/* ---------------- v-model ---------------- */
const model = defineModel<Record<string, any>>({ required: true })

/* ---------------- props ---------------- */
const props = withDefaults(
  defineProps<{
    formProps?: Record<string, any>
    formRules?: Record<string, any>
    formItems?: any[]
  }>(),
  {
    formProps: () => ({}),
    formRules: () => ({}),
    formItems: () => [],
  },
)

/* ---------------- 常量 ---------------- */
// <form-item>的Props
const FORM_ITEM_PROPS = [
  'field',
  'label',
  'tooltip',
  'help',
  'extra',
  'required',
  'rules',
  'validateTrigger',
  'hideLabel',
  'noStyle',
]
// 不透传给动态组件的字段（插槽相关字段也排除）
const EXCLUDE_PROPS = [
  'type',
  'hidden',
  'itemProps',
  'itemSlots',
  'defaultSlot',
  'slots',
  'children',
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
// hidden 支持：boolean | (() => boolean)
const isHidden = (hidden?: boolean | (() => boolean)) =>
  typeof hidden === 'function' ? hidden() : hidden

const visibleItems = computed(() => props.formItems.filter((item) => !isHidden(item?.hidden)))

const getFormItemProps = (item: any) => {
  const { itemProps = {}, ...rest } = item
  return { ...pick(rest, FORM_ITEM_PROPS), ...itemProps }
}
const getComponentProps = (item: any) => omit(item, [...FORM_ITEM_PROPS, ...EXCLUDE_PROPS])
// 组件 props 支持取值函数：disabled: () => boolean；onXxx 事件回调原样透传，不调用
const resolveCompProps = (compProps: Record<string, any>, form: Record<string, any>) => {
  for (const key in compProps) {
    const value = compProps[key]
    if (typeof value === 'function' && !key.startsWith('on')) {
      compProps[key] = value(form)
    }
  }
  return compProps
}
const getComponent = (item: any) => {
  const { type = 'input' } = item
  return typeof type === 'string' ? componentMap[type] || Input : type
}

/* ---------------- 渲染单个表单项 ---------------- */
const renderItem = (item: any, index: number) => {
  // 自定义渲染：配置了 render 则直接返回，不走 FormItem 包装
  if (typeof item.render === 'function') {
    return item.render({ item, index, model: model.value })
  }

  const Comp = getComponent(item)
  const itemProps = getFormItemProps(item)
  const compProps = resolveCompProps(getComponentProps(item), model.value)

  // 动态组件插槽：defaultSlot(默认) + slots(具名)
  const compSlots: Record<string, any> = {}
  if (item.defaultSlot !== undefined) {
    compSlots.default =
      typeof item.defaultSlot === 'function' ? item.defaultSlot : () => item.defaultSlot
  }
  if (item.slots) Object.assign(compSlots, item.slots)

  // ✅ 用展开符透传 placeholder / options / onChange 等所有自定义 props
  const renderComp = item.field ? (
    <Comp {...compProps} v-model={[model.value[item.field], 'modelValue']} v-slots={compSlots} />
  ) : (
    <Comp {...compProps} v-slots={compSlots} />
  )

  // children：动态组件渲染之后，再次渲染嵌套的 FormItem（支持递归）
  const renderChildren = (item.children || [])
    .filter((child: any) => !isHidden(child?.hidden))
    .map((child: any, childIndex: number) => renderItem(child, childIndex))

  return (
    <FormItem
      key={item.field ?? index}
      {...itemProps}
      v-slots={{
        ...item.itemSlots,
        default: () => (renderChildren.length ? [renderComp, ...renderChildren] : renderComp),
      }}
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
