import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.use(express.json({ limit: "100kb" }));

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/messages", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const message = String(req.body?.message || "").trim();

  if (!name || !EMAIL_REGEX.test(email) || !message) {
    return res.status(400).json({
      message: "Please provide a valid name, email, and message."
    });
  }

  if (name.length > 120 || email.length > 180 || message.length > 5000) {
    return res.status(400).json({ message: "Input exceeds maximum length." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      message: "Email service is not configured yet."
    });
  }

  const fromAddress = process.env.FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";
  const toAddress = process.env.TO_EMAIL || "umarabdullahi22055@gmail.com";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toAddress],
        reply_to: email,
        subject: `Portfolio inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `
          <h2>New Portfolio Inquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Message:</strong></p>
          <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(message)}</pre>
        `
      })
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Resend API error:", response.status, details);
      return res.status(502).json({ message: "Failed to send message." });
    }

    return res.json({ message: "Message sent! I'll get back to you soon." });
  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({ message: "Unexpected server error." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});