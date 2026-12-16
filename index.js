const express = require('express');
const path = require('path');
const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/styles.css', (req, res) => {
  res.sendFile(path.join(__dirname, 'styles.css'));
});

const client = new MercadoPagoConfig({
  accessToken: 'APP_USR-8247738156953305-121503-8741db748c3d7cc54531dd55841410c7-3937473600',
});

// Crear preferencia y devolver el link de pago
app.get('/pagar', async (req, res) => {
  try {
    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: [
          {
            title: 'Producto de prueba',
            quantity: 1,
            unit_price: 100,
            currency_id: 'MXN',
          },
        ],
        back_urls: {
          success: 'http://localhost:3000/exito',
          failure: 'http://localhost:3000/error',
          pending: 'http://localhost:3000/pendiente',
        },
      },
    });
    res.redirect(result.init_point);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al crear la preferencia');
  }
});

app.get('/exito', (req, res) => res.send('Pago aprobado'));
app.get('/error', (req, res) => res.send('Pago rechazado'));
app.get('/pendiente', (req, res) => res.send('Pago pendiente'));

// Webhook (se activa después con ngrok)
app.post('/webhook', async (req, res) => {
  if (req.body.type === 'payment') {
    const pago = await new Payment(client).get({ id: req.body.data.id });
    console.log('Estado del pago:', pago.status);
  }
  res.sendStatus(200);
});

app.listen(3000, () => console.log('Servidor en http://localhost:3000'));