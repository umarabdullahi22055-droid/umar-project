const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    },
    body: JSON.stringify(body)
  };
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Allow": "POST, OPTIONS"
      },
      body: ""
    };
  }

  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { message: "Method not allowed." });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return jsonResponse(400, { message: "Invalid JSON payload." });
  }

  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim();
  const message = String(payload.message || "").trim();

  if (!name || !EMAIL_REGEX.test(email) || !message) {
    return jsonResponse(400, {
      message: "Please provide a valid name, email, and message."
    });
  }

  if (name.length > 120 || email.length > 180 || message.length > 5000) {
    return jsonResponse(400, { message: "Input exceeds maximum length." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return jsonResponse(500, {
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
      return jsonResponse(502, { message: "Failed to send message." });
    }

    return jsonResponse(200, {
      message: "Message sent! I'll get back to you soon."
    });
  } catch (error) {
    console.error("Function error:", error);
    return jsonResponse(500, { message: "Unexpected server error." });
  }
}