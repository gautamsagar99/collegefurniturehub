import { createClient } from '@supabase/supabase-js';

// Credentials provided by user
const supabaseUrl = 'https://gotgzxqreacfhfhrmclv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvdGd6eHFyZWFjZmhmaHJtY2x2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3NzI4OTgsImV4cCI6MjA3OTM0ODg5OH0.X4ycFEEM1DhuVqXvcbkNlGgcDRdu7yKS4gpfrVtsa-E';

export const supabase = createClient(supabaseUrl, supabaseKey);