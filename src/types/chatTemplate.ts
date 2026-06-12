export type ChatTemplateRole = 'seller' | 'buyer_initial'

export interface ChatTemplatesResponse {
  role: ChatTemplateRole
  templates: string[]
}
