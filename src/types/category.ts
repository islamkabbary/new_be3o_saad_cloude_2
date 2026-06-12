export interface Category {
  id: number
  name: string
  parent_id: number | null
  icon?: string | null
  ad_count?: number
  children?: Category[]
}

export type AttributeType = 'text' | 'number' | 'boolean' | 'date' | 'select'

export interface CategoryAttribute {
  id: number
  key: string
  label: string
  type: AttributeType
  required: boolean
  options?: string[]
}
