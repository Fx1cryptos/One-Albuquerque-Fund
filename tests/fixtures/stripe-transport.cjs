// Loaded only by the isolated HTTP smoke process. Never import from application code.
const realFetch = globalThis.fetch;
globalThis.fetch = async function (input, init) {
  const url = new URL(
    typeof input === "string" || input instanceof URL ? input : input.url,
  );
  if (url.hostname !== "api.stripe.com") return realFetch(input, init);
  const req = new Request(input, init);
  if (url.pathname === "/v1/checkout/sessions" && req.method === "POST") {
    const params = new URLSearchParams(await req.text());
    if (
      params.get("mode") !== "subscription" ||
      params.get("line_items[0][price_data][unit_amount]") !== "1250" ||
      params.get("line_items[0][price_data][recurring][interval]") !== "week"
    )
      return Response.json(
        { error: { message: "Invalid synthetic checkout payload" } },
        { status: 400 },
      );
    return Response.json({
      id: "cs_synthetic",
      url:
        "https://checkout.example.invalid/" + params.get("client_reference_id"),
      livemode: false,
    });
  }
  return Response.json(
    { error: { message: "Unimplemented test operation" } },
    { status: 400 },
  );
};
