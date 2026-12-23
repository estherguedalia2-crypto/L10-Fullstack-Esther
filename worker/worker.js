const dishes = new Map([
  ["1", { name: "קציצות עדשים ופקאן", nuts: true }],
  ["2", { name: "אורז לימוני עם עשבי תיבול", nuts: false }],
  ["3", { name: "קינוח תפוחים ואגוזי מלך", nuts: true }],
]);

const headers = { "Access-Control-Allow-Origin": "*" };

export default {
  fetch(request) {
    if (request.method !== "GET") {
      return Response.json({ error: "יש לשלוח בקשת GET." }, {
        status: 405,
        headers: { ...headers, Allow: "GET" },
      });
    }

    const id = new URL(request.url).searchParams.get("dish");
    if (!id) {
      return Response.json({ error: "יש לציין מספר מנה (1, 2 או 3)." }, {
        status: 400,
        headers,
      });
    }

    const dish = dishes.get(id);
    if (!dish) {
      return Response.json({ error: "המנה המבוקשת לא נמצאה." }, {
        status: 404,
        headers,
      });
    }

    return Response.json({
      dish: Number(id),
      name: dish.name,
      nuts: dish.nuts,
      answer: dish.nuts ? "כן, המנה מכילה אגוזים." : "לא, המנה אינה מכילה אגוזים.",
    }, { headers });
  },
};
