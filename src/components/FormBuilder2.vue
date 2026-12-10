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
const FORM_ITEM_PROPS = ['field', 'label', 'help', 'extra', 'tooltip', 'required', 'rules']
const OPERATE_PROPS = ['type', 'hidden', 'itemProps']
// 不透传给动态组件的字段（插槽相关字段也排除）
const COMPONENT_PROPS = [...FORM_ITEM_PROPS, ...OPERATE_PROPS, 'itemSlots', 'content', 'slots']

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
const visibleItems = computed(() => props.formItems.filter((item) => !item.hidden))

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
  const compProps = getComponentProps(item)

  // 动态组件插槽：content(默认) + slots(具名)
  const compSlots: Record<string, any> = {}
  if (item.content !== undefined) {
    compSlots.default = typeof item.content === 'function' ? item.content : () => item.content
  }
  if (item.slots) Object.assign(compSlots, item.slots)

  // 有 field 则双向绑定；无 field（纯展示）则不绑定
  const renderComp = item.field ? (
    <Comp
      v-bind={compProps}
      v-model={[model.value[item.field], 'modelValue']}
      v-slots={compSlots}
    />
  ) : (
    <Comp v-bind={compProps} v-slots={compSlots} />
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
