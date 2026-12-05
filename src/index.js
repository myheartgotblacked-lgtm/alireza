
export default {
  async fetch(request, env) {
    const allowedOrigin = "https://myheartgotblacked-lgtm.github.io";
    const origin = request.headers.get("Origin");

    const headers = {
      "Content-Type": "application/json; charset=UTF-8",
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers
      });

    // CORS protection
    if (origin && origin !== allowedOrigin) {
      return json({ ok: false, error: "Forbidden" }, 403);
    }

    // Browser preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers
      });
    }

    // Worker health check
    if (request.method === "GET") {
      return json({
        ok: true,
        message: "ALI PLAY Worker is running"
      });
    }

    if (request.method !== "POST") {
      return json({
        ok: false,
        error: "Method not allowed"
      }, 405);
    }

    if (origin !== allowedOrigin) {
      return json({
        ok: false,
        error: "Invalid website origin"
      }, 403);
    }

    try {
      // Check Cloudflare environment variables
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        console.error("Telegram environment variables are missing");

        return json({
          ok: false,
          error: "Server configuration missing"
        }, 500);
      }

      // Read request body
      let data;

      try {
        data = await request.json();
      } catch {
        return json({
          ok: false,
          error: "Invalid JSON"
        }, 400);
      }

      const name = String(data.name || "").trim();
      const contact = String(data.contact || "").trim();
      const service = String(data.service || "").trim();

      // Validate order fields
      if (
        !name ||
        !contact ||
        !service ||
        name.length > 100 ||
        contact.length > 150 ||
        service.length > 200
      ) {
        return json({
          ok: false,
          error: "Invalid order data"
        }, 400);
      }

      // Create Telegram message
      const message =
        "🎮 سفارش جدید ALI PLAY\n\n" +
        "👤 نام: " + name + "\n" +
        "📞 راه ارتباطی: " + contact + "\n" +
        "🛒 سرویس: " + service;

      // Send message to Telegram
      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: message
          })
        }
      );

      const telegramResult = await telegramResponse.json();

      if (!telegramResponse.ok || !telegramResult.ok) {
        console.error(
          "Telegram API error:",
          telegramResult.description || telegramResponse.status
        );

        return json({
          ok: false,
          error: "Telegram delivery failed",
          message: telegramResult.description || "Telegram API error"
        }, 502);
      }

      // Successful response for website
      return json({
        ok: true,
        message: "Order sent successfully"
      });

    } catch (error) {
      console.error("ALI PLAY Worker error:", error);

      return json({
        ok: false,
        error: "Internal server error"
      }, 500);
    }
  }
};
