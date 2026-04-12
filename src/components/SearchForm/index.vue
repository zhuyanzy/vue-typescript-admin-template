<template>
  <el-form
    :model="internalModel"
    :inline="true"
    class="search-form"
    label-position="left"
    label-width="90px"
  >
    <slot name="prepend" />

    <el-form-item
      v-for="field in fields"
      :key="field.key"
      :label="field.label"
    >
      <template v-if="field.type === 'select'">
        <el-select
          :value="(internalModel as any)[field.key]"
          :placeholder="field.placeholder || 'Please select'"
          style="width: 160px"
          clearable
          @change="(val: any) => handleFieldChange(field.key, val)"
        >
          <el-option
            v-for="opt in field.options"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </template>

      <template v-else-if="field.type === 'dateRange'">
        <el-date-picker
          :value="[
            (internalModel as any)[field.startKey],
            (internalModel as any)[field.endKey]
          ]"
          type="daterange"
          range-separator="To"
          start-placeholder="Start date"
          end-placeholder="End date"
          style="width: 240px"
          @input="handleDateRangeChange(field, $event)"
        />
      </template>

      <template v-else-if="field.type === 'input'">
        <el-input
          :value="(internalModel as any)[field.key]"
          :placeholder="field.placeholder || 'Please input'"
          style="width: 160px"
          clearable
          @input="(val: any) => handleFieldChange(field.key, val)"
        />
      </template>
    </el-form-item>

    <el-form-item>
      <el-button
        type="primary"
        icon="el-icon-search"
        @click="handleSearch"
      >
        Search
      </el-button>
      <el-button @click="handleReset">
        Reset
      </el-button>
    </el-form-item>

    <slot name="append" />
  </el-form>
</template>

<script lang="ts">
import { Component, Prop, Watch, Emit } from 'vue-property-decorator'
import { Vue } from 'vue-property-decorator'

export interface IFieldOption {
  label: string
  value: string | number
}

export interface ISearchField<T> {
  key: keyof T
  label: string
  type: 'select' | 'input' | 'dateRange'
  placeholder?: string
  options?: IFieldOption[]
  startKey?: keyof T
  endKey?: keyof T
}

@Component({
  name: 'SearchForm'
})
export default class SearchForm<T> extends Vue {
  @Prop({ required: true }) readonly value!: T
  @Prop({ required: true }) readonly fields!: Array<ISearchField<T>>

  private internalModel: T = { ...this.value }

  @Watch('value', { deep: true })
  private onValueChange(newVal: T) {
    this.internalModel = { ...newVal }
  }

  private handleFieldChange(key: keyof T, value: any) {
    (this.internalModel as any)[key] = value
    this.updateModel()
  }

  private handleDateRangeChange(field: ISearchField<T>, value: [Date, Date] | null) {
    if (value && value.length === 2) {
      (this.internalModel as any)[field.startKey!] = value[0]?.toISOString().split('T')[0] || ''
      (this.internalModel as any)[field.endKey!] = value[1]?.toISOString().split('T')[0] || ''
    } else {
      (this.internalModel as any)[field.startKey!] = ''
      (this.internalModel as any)[field.endKey!] = ''
    }
    this.updateModel()
  }

  private updateModel() {
    this.$emit('input', { ...this.internalModel })
  }

  @Emit('search')
  private handleSearch() {
    return { ...this.internalModel }
  }

  @Emit('reset')
  private handleReset() {
    const resetValue = {} as T
    for (const key of Object.keys(this.internalModel) as (keyof T)[]) {
      (resetValue as any)[key] = ''
    }
    this.$emit('input', resetValue)
    return resetValue
  }
}
</script>

<style lang="scss" scoped>
.search-form {
  padding: 16px;
  background: #fff;
  border-radius: 4px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

  ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 16px;
  }

  ::v-deep .el-form-item__label {
    font-weight: 500;
    color: #606266;
  }
}
</style>
