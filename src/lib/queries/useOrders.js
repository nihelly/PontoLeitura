export async function createOrder({ userId, cartItems, addressId, 
  paymentMethod, total }) {
  
  // 1. criar endereço se novo
  // 2. criar pedido
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ user_id: userId, address_id: addressId,
      payment_method: paymentMethod, total, status: 'pending' })
    .select().single()
  
  if (orderError) throw orderError

  // 3. criar itens do pedido
  const items = cartItems.map(item => ({
    order_id: order.id,
    book_id: item.book.id,
    quantity: item.quantity,
    unit_price: item.book.price
  }))
  
  await supabase.from('order_items').insert(items)

  // 4. criar pagamento
  await supabase.from('payments').insert({
    order_id: order.id,
    method: paymentMethod,
    amount: total,
    status: paymentMethod === 'pix' ? 'pending' : 'approved',
    pix_code: paymentMethod === 'pix' 
      ? generatePixCode(total) : null
  })

  return order
}