<script setup lang="ts">
import type { Component } from 'vue'
import { h, useTemplateRef } from 'vue'
import {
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
import type { FormInstance } from '@arco-design/web-vue'
import { omit } from '@arco-design/web-vue/es/_utils/omit'
import pick from '@arco-design/web-vue/es/_utils/pick'

type IFormBuilder = {
  formProps: any
  formItems: any
}
const model = defineModel<any>({ required: true })
const props = withDefaults(defineProps<IFormBuilder>(), {
  formProps: {},
  formItems: [],
})
// type 动态组件类型映射表
const componentMap: Record<string, Component> = {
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
// 需要从透传中排除、由 form-item/递归 消费的字段
const FORM_ITEM_PROPS = ['field', 'label', 'help', 'extra', 'tooltip', 'required', 'rules']
const OPERATE_PROPS = ['type', 'hidden', 'itemProps']
const COMPONENT_PROPS = [...FORM_ITEM_PROPS, ...OPERATE_PROPS] // 合并FORM_ITEM_PROPS和OPERATE_PROPS

const formInstance = useTemplateRef<FormInstance>('formRef')

function getFormItemProps(item: any) {
  const { itemProps = {}, ...rest } = item
  return {
    ...pick(rest, FORM_ITEM_PROPS),
    ...itemProps,
  }
}

function getFormItemSlots(item: any) {
  const { itemSlots = {} } = item
  return itemSlots
}

function getComponentProps(item: any) {
  return omit(item, COMPONENT_PROPS)
}

function getComponent(item: any) {
  const { type = 'input' } = item
  return typeof type === 'string' ? componentMap[type] || Input : type
}

// 整个 FormItem 通过 render function 构建：
// 默认插槽渲染输入组件，与 itemSlots 中用户自定义的插槽（label/help 等）合并
function renderFormItem(item: any) {
  const slots = {
    default: () =>
      h(getComponent(item), {
        ...getComponentProps(item),
        modelValue: model.value[item.field],
        'onUpdate:modelValue': (value: any) => {
          model.value[item.field] = value
        },
      }),
    ...getFormItemSlots(item),
  }
  return h(FormItem, getFormItemProps(item), slots)
}
// 懒代理暴露表单实例方法：setup 阶段 formInstance 尚未挂载，直接展开会是空对象
defineExpose(
  new Proxy({} as FormInstance, {
    get(_target, key) {
      return formInstance.value?.[key as keyof FormInstance]
    },
  }),
)
defineOptions({ name: 'FormBuilder', inheritAttrs: false }) // 关闭自动继承，改为手动精准分发
</script>

<template>
  <a-form ref="formRef" v-bind="props.formProps">
    <component
      v-for="item in props.formItems"
      :key="item.field"
      :is="renderFormItem(item)"
      v-show="!item.hidden"
    />
  </a-form>
</template>
