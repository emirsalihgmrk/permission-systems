export interface ResourceCard {
  id: string
  title: string
}

export const DOCUMENT_CARDS: ResourceCard[] = [
  { id: 'doc-1', title: 'Q3 Yol Haritası.md' },
  { id: 'doc-2', title: 'Onboarding Notları.md' },
]

export const PROJECT_CARDS: ResourceCard[] = [
  { id: 'prj-1', title: 'design-system' },
  { id: 'prj-2', title: 'billing-service' },
]
