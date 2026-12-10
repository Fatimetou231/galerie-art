import { createClient } from '@supabase/supabase-js'

// Valeurs publiques (URL du projet + clé publishable) : elles sont faites pour le navigateur.
// Les variables VITE_* (fichier .env.local ou Vercel) restent prioritaires.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://gtaumyswmitgnjcfigkt.supabase.co'
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_p2yxqxBcowahuOiJ-Zg6bw_qpH9rZW8'

export const supabase = createClient(url, key)
