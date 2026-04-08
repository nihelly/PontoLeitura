import { useQuery } from '@tanstack/react-query'
import { supabase } from '../supabase'

export function useBooks({ search, category, page = 1, limit = 20 }) {
  return useQuery({
    queryKey: ['books', search, category, page],
    queryFn: async () => {
      let query = supabase
        .from('books')
        .select(`*, categories(*), publishers(*), 
          book_authors(authors(*))`)
        .range((page - 1) * limit, page * limit - 1)
      
      if (search) {
        query = query.ilike('title', `%${search}%`)
      }
      if (category) {
        query = query.eq('categories.slug', category)
      }
      
      const { data, error, count } = await query
      if (error) throw error
      return { data, count }
    }
  })
}

export function useBook(slug) {
  return useQuery({
    queryKey: ['book', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*, categories(*), publishers(*), book_authors(authors(*))')
        .eq('slug', slug)
        .single()
        if (error) throw error
      return data
    }
  })
}