export async function apiRequest(endpoint, method = "GET", body) {
  const url = `http://localhost:3000/api/${endpoint}`;
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(url, options);
  const data = await res.json(); // siempre leer JSON

  if (!res.ok) {
    // lanzar Error con el mensaje real que envió el backend
    throw new Error(data.message || `Error ${res.status}: ${res.statusText}`);
  }

  return data;
}
