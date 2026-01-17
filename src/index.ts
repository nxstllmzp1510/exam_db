import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import db from './db'
import type { Payment } from './payment/payment.model'

console.log('SERVER STARTING...')

const app = new Hono()

// --------------------
// TEST ROOT
// --------------------
app.get('/', (c) => {
  return c.text('PaymentHotel API RUNNING')
})

// --------------------
// READ ALL
// --------------------
app.get('/payment', (c) => {
  const data = db
    .prepare('SELECT * FROM PaymentHotel')
    .all() as Payment[]

  return c.json(data)
})

// --------------------
// READ BY ID
// --------------------
app.get('/payment/:id', (c) => {
  const id = Number(c.req.param('id'))

  const payment = db
    .prepare('SELECT * FROM PaymentHotel WHERE PaymentID = ?')
    .get(id) as Payment | undefined

  if (!payment) {
    return c.json({ message: 'Payment not found' }, 404)
  }

  return c.json(payment)
})

// --------------------
// CREATE
// --------------------
app.post('/payment', async (c) => {
  const body = await c.req.json() as Payment

  const result = db.prepare(`
    INSERT INTO PaymentHotel (Date, Amount, Method, Status)
    VALUES (?, ?, ?, ?)
  `).run(body.Date, body.Amount, body.Method, body.Status)

  const newPayment = db.prepare(
    'SELECT * FROM PaymentHotel WHERE PaymentID = ?'
  ).get(result.lastInsertRowid)

  return c.json(newPayment, 201)
})

// --------------------
// UPDATE
// --------------------
app.put('/payment/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body = await c.req.json() as Payment

  db.prepare(`
    UPDATE PaymentHotel
    SET Date = ?, Amount = ?, Method = ?, Status = ?
    WHERE PaymentID = ?
  `).run(body.Date, body.Amount, body.Method, body.Status, id)

  return c.json({ message: 'Updated' })
})

// --------------------
// DELETE
// --------------------
app.delete('/payment/:id', (c) => {
  const id = Number(c.req.param('id'))

  db.prepare(
    'DELETE FROM PaymentHotel WHERE PaymentID = ?'
  ).run(id)

  return c.json({ message: 'Deleted' })
})

serve(app)

console.log('SERVER RUNNING ON http://localhost:3000')
