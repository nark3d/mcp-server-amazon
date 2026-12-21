export interface SavedAddress {
  readonly id: string
  readonly text: string
}

export interface DeliveryLine {
  readonly lineId: string
  readonly title: string
  readonly address: string | null
  readonly saved: readonly SavedAddress[]
}
