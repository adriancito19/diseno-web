import emailjs from '@emailjs/browser';

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const formatCurrency = (value, currency) => new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency,
  minimumFractionDigits: 2,
}).format(Number(value) || 0);

const formatOrderDateTime = (value) => new Intl.DateTimeFormat('es-DO', {
  dateStyle: 'long',
  timeStyle: 'short',
}).format(value ? new Date(value) : new Date());

const formatOrderItems = (items, currency) => items
  .map((item, index) => {
    const quantity = Math.max(1, Number.parseInt(item.quantity, 10) || 1);
    const unitPrice = Number(item.price) || 0;
    const itemSubtotal = unitPrice * quantity;

    return [
      `${index + 1}. ${item.name ?? 'Producto'}`,
      `Cantidad: ${quantity}`,
      `Precio unitario: ${formatCurrency(unitPrice, currency)}`,
      `Subtotal: ${formatCurrency(itemSubtotal, currency)}`,
    ].join(' | ');
  })
  .join('\n');

export const buildOrderConfirmationTemplateParams = ({
  orderId,
  orderDate,
  customerName,
  customerEmail,
  shippingAddress = '',
  customerPhone = '',
  items = [],
  subtotal = 0,
  shippingCost = 0,
  taxItbis = 0,
  total = 0,
  paymentMethod = '',
  cardLast4 = '',
  orderStatus = 'Pendiente',
  estimatedDelivery = '',
  currency = 'USD',
}) => ({
  order_id: String(orderId ?? ''),
  order_datetime: formatOrderDateTime(orderDate),
  customer_name: customerName ?? '',
  customer_email: customerEmail ?? '',
  to_name: customerName ?? '',
  to_email: customerEmail ?? '',
  shipping_address: shippingAddress,
  customer_phone: customerPhone,
  order_items: formatOrderItems(items, currency),
  subtotal: formatCurrency(subtotal, currency),
  shipping_cost: formatCurrency(shippingCost, currency),
  tax_itbis: formatCurrency(taxItbis, currency),
  total: formatCurrency(total, currency),
  payment_method: paymentMethod,
  card_last4: cardLast4,
  order_status: orderStatus,
  estimated_delivery: estimatedDelivery,
  currency,
});

export const sendOrderConfirmationEmail = async (orderData) => {
  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
    throw new Error('Faltan variables de entorno de EmailJS.');
  }

  const templateParams = buildOrderConfirmationTemplateParams(orderData);

  return emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    templateParams,
    { publicKey: EMAILJS_PUBLIC_KEY },
  );
};
