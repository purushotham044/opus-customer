const API_BASE = process.env.EXPO_PUBLIC_API_BASE || 'http://localhost:3000'

export type SendOtpResponse = { success: boolean; requestId?: string; error?: string }
export type VerifyOtpResponse = { success: boolean; token?: string; error?: string }

export const otpService = {
  async sendOtp(params: { phone: string }): Promise<SendOtpResponse> {
    try {
      const res = await fetch(`${API_BASE}/auth/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        return { success: false, error: text || `HTTP ${res.status}` }
      }
      const data = await res.json().catch(() => ({} as any))
      return { success: !!data?.success, requestId: data?.requestId, error: data?.error }
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' }
    }
  },

  async verifyOtp(params: { phone: string; code: string }): Promise<VerifyOtpResponse> {
    try {
      const res = await fetch(`${API_BASE}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        return { success: false, error: text || `HTTP ${res.status}` }
      }
      const data = await res.json().catch(() => ({} as any))
      return { success: !!data?.success, token: data?.token, error: data?.error }
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' }
    }
  },
}

export default otpService


