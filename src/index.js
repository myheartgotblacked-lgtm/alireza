
export default {
  async fetch(request, env) {
    const allowedOrigin = "https://myheartgotblacked-lgtm.github.io";
    const origin = request.headers.get("Origin");

    const headers = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };

    if (origin !== allowedOrigin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers
      });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers
      });
    }

    try {
      const data = await request.json();
      const name = String(data.name || "").trim();
      const contact = String(data.contact || "").trim();
      const service = String(data.service || "").trim();

      if (!name || !contact || !service ||
          name.length > 100 || contact.length > 150 || service.length > 200) {
        return new Response(JSON.stringify({ error: "Invalid order data" }), {
          status: 400,
          headers
        });
      }

      const message =
        "🎮 سفارش جدید ALI PLAY\n\n" +
        "👤 نام: " + name + "\n" +
        "📞 راه ارتباطی: " + contact + "\n" +
        "🛒 سرویس: " + service;

      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: message
          })
        }
      );

      if (!telegramResponse.ok) {
        return new Response(JSON.stringify({ error: "Telegram delivery failed" }), {
          status: 502,
          headers
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers
      });
    } catch {
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 400,
        headers
      });
    }
  }
};
