
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://phiozdpxhdkspkfrlkra.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoaW96ZHB4aGRrc3BrZnJsa3JhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3MjcxNTcsImV4cCI6MjA3MDMwMzE1N30._no53xEGXlMkT9LjTD9TVpWU5SLBh9iH7MGxSiB7ZF0'

export const supabase = createClient(supabaseUrl, supabaseKey)
