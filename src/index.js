
export default {
  async fetch(request, env) {
    const allowedOrigin = "https://myheartgotblacked-lgtm.github.io";
    const origin = request.headers.get("Origin");

    const headers = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=UTF-8"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers
      });

    if (origin !== allowedOrigin) {
      return json({ ok: false, error: "Forbidden" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers
      });
    }

    if (request.method !== "POST") {
      return json({
        ok: false,
        error: "Method not allowed"
      }, 405);
    }

    try {
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        return json({
          ok: false,
          error: "Server configuration missing"
        }, 500);
      }

      const data = await request.json();

      const name = String(data.name || "").trim();
      const contact = String(data.contact || "").trim();
      const service = String(data.service || "").trim();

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

      const message =
        "🎮 سفارش جدید ALI PLAY\n\n" +
        "👤 نام: " + name + "\n" +
        "📞 راه ارتباطی: " + contact + "\n" +
        "🛒 سرویس: " + service;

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
        return json({
          ok: false,
          error: "Telegram delivery failed"
        }, 502);
      }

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
