const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:4000/api";

async function handleResponse(res) {
  if (!res.ok) {
    let errorMessage = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) errorMessage = body.error;
    } catch {
      // response had no JSON body; keep default message
    }
    throw new Error(errorMessage);
  }
  return res.json();
}

export async function getMenuItems(category) {
  const url = category
    ? `${API_BASE_URL}/menu?category=${encodeURIComponent(category)}`
    : `${API_BASE_URL}/menu`;
  const res = await fetch(url);
  return handleResponse(res);
}

export async function getMenuItem(id) {
  const res = await fetch(`${API_BASE_URL}/menu/${id}`);
  return handleResponse(res);
}

export async function submitContactMessage({ name, email, message }) {
  const res = await fetch(`${API_BASE_URL}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, message }),
  });
  return handleResponse(res);
}
