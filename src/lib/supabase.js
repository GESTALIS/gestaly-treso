import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://gmotytcipyqllxvfwcds.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdtb3R5dGNpcHlxbGx4dmZ3Y2RzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MzY4NTAsImV4cCI6MjA4NTIxMjg1MH0.f3-rktvVAtbpkqrwKIEJSha2GR76R8onPTcVn8XWGCs'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
