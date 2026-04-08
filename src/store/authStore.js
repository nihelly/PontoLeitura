import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useAuthStore = create((set) => ({
  user: null,
  session: null,
  setUser: (user) => set({ user }),
  
  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword(
      { email, password }
    )
    if (!error) set({ user: data.user, session: data.session })
    return { data, error }
  },
  
  register: async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name } }
    })
    return { data, error }
  },
  
  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null, session: null })
  },
  
  resetPassword: async (email) => {
    return await supabase.auth.resetPasswordForEmail(email)
  }
}))