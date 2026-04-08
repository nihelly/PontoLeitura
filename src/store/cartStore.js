export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (book, qty = 1) => {
        const items = get().items
        const exists = items.find(i => i.book.id === book.id)
        if (exists) {
          set({ items: items.map(i => 
            i.book.id === book.id 
              ? { ...i, quantity: i.quantity + qty } : i
          )})
        } else {
          set({ items: [...items, { book, quantity: qty }] })
        }
      },
      
      removeItem: (bookId) => set({
        items: get().items.filter(i => i.book.id !== bookId)
      }),
      
      updateQty: (bookId, qty) => set({
        items: get().items.map(i => 
          i.book.id === bookId ? { ...i, quantity: qty } : i
        )
      }),

       clear: () => set({ items: [] }),
      
      get total() {
        return get().items.reduce(
          (acc, i) => acc + i.book.price * i.quantity, 0
        )
      }
    }),
    { name: 'pontoLeitura-cart' }
  )
);