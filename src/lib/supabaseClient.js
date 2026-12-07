import { createClient } from '@supabase/supabase-js'

// 读取环境变量
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// 初始化并导出 Supabase 客户端
export const supabase = createClient(supabaseUrl, supabaseKey)