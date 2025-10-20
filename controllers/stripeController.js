const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Booking = require("../models/Booking");

exports.createPaymentIntent = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking || booking.status !== "confirmed") {
      return res.status(400).json({ error: "Invalid booking" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: booking.totalPrice * 100,
      currency: "lkr",
      metadata: { bookingId: booking._id.toString() },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      bookingId: booking._id,
    });
  } catch (err) {
    console.error("Stripe error:", err.message);
    res.status(500).json({ error: "Payment setup failed" });
  }
};

exports.webhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  // In production, use STRIPE_WEBHOOK_SECRET
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "whsec_test";

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const bookingId = event.data.object.metadata.bookingId;
    await Booking.findByIdAndUpdate(bookingId, {
      status: "paid",
      paidAt: new Date(),
    });
  }

  res.json({ received: true });
};
