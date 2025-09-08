import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function Login({ onOk }) {
  const [email, setEmail] = useState("admin@demo.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!email || !password) {
      setErr("Completa correo y contraseña");
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data?.access_token) {
        localStorage.setItem("token", data.access_token);
        onOk(data.access_token);
      } else {
        setErr(data?.message ?? "Credenciales inválidas");
      }
    } catch (e) {
      setErr("No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page-center">
      <div className="card login-card">
        <h1 className="title">Panel</h1>
        <p className="subtitle">Inicia sesión para continuar</p>
        <form onSubmit={submit} className="form">
          <label>Correo</label>
          <input
            type="email"
            placeholder="tucorreo@demo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label>Contraseña</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {err && <div className="alert">{err}</div>}
          <button className="btn" disabled={loading}>
            {loading ? "Ingresando..." : "Entrar"}
          </button>
        </form>
        <div className="hint">
          Demo: <code>admin@demo.com</code> / <code>admin123</code>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ token, onLogout }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const load = async () => {
    setLoading(true);
    const res = await fetch(`${API}/products?q=${encodeURIComponent(q)}`, {
      headers,
    });
    const data = await res.json();
    setItems(data?.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">Tienda Admin</div>
        <div className="spacer" />
        <button
          className="btn btn-ghost"
          onClick={() => {
            localStorage.removeItem("token");
            onLogout();
          }}
        >
          Salir
        </button>
      </header>

      <main className="container">
        <section className="toolbar">
          <input
            className="input"
            placeholder="Buscar productos..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn" onClick={load}>
            Buscar
          </button>
        </section>

        <section className="card">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>SKU</th>
                  <th className="right">Precio</th>
                  <th className="right">Stock</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="center">
                      Cargando...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="center">
                      Sin resultados
                    </td>
                  </tr>
                ) : (
                  items.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td className="right">${Number(p.price).toFixed(2)}</td>
                      <td className="right">{p.stock}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  return token ? (
    <Dashboard token={token} onLogout={() => setToken("")} />
  ) : (
    <Login onOk={setToken} />
  );
}

createRoot(document.getElementById("root")).render(<App />);
