const twilio = require("twilio");

const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

const sendSMS = async (number, message) => {
  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE,
      to: "+91" + number
    });
  } catch (err) {
    console.log("SMS Error:", err.message);
  }
};

module.exports = sendSMS;