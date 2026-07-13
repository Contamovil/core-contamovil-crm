export interface ActionState {
  ok: boolean
  error: string | null
}

export const initialActionState: ActionState = { ok: false, error: null }
