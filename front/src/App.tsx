import { useState } from 'react';
import type { FormEvent } from 'react';
import './App.css';
import { authService } from './services/authService';
import { customerService } from './services/customerService';
import type {
  AddCustomerDto,
  AuthState,
  CustomerDto,
  LoginDto,
  RegisterDto,
  Role,
  UpdateCustomerDto,
} from './types';
import { API_BASE_URL } from './services/apiClient';

const emptyRegister: RegisterDto = {
  name: '',
  email: '',
  password: '',
  phone: '',
  role: 'Customer',
};

const emptyLogin: LoginDto = {
  email: '',
  password: '',
};

const emptyAddCustomer: AddCustomerDto = {
  name: '',
  email: '',
  phone: '',
  password: '',
};

const emptyUpdateCustomer: UpdateCustomerDto = {
  name: '',
  phone: '',
};


function App() {
  const [registerForm, setRegisterForm] = useState<RegisterDto>(emptyRegister);
  const [loginForm, setLoginForm] = useState<LoginDto>(emptyLogin);
  const [newCustomerForm, setNewCustomerForm] = useState<AddCustomerDto>(emptyAddCustomer);
  const [updateCustomerForm, setUpdateCustomerForm] = useState<UpdateCustomerDto>(emptyUpdateCustomer);
  const [customerIdInput, setCustomerIdInput] = useState('');
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('Registrando usuario...');
    setError(null);
    try {
      const response = await authService.register(registerForm);
      setStatus('Registro exitoso. Ya puedes iniciar sesión.');
      setRegisterForm(emptyRegister);
      if (response.token) {
        setAuth({
          token: response.token,
          refreshToken: response.refreshToken ?? '',
          email: response.email ?? registerForm.email,
          role: response.role ?? registerForm.role,
        });
      }
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('Iniciando sesión...');
    setError(null);
    try {
      const response = await authService.login(loginForm);
      setAuth({
        token: response.token,
        refreshToken: response.refreshToken ?? '',
        email: response.email ?? loginForm.email,
        role: response.role ?? 'Customer',
      });
      setStatus(`Sesión iniciada como ${response.role}`);
      setLoginForm(emptyLogin);
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const handleRefreshToken = async () => {
    if (!auth) {
      setError('Inicia sesión primero para refrescar el token.');
      return;
    }
    setStatus('Actualizando token...');
    setError(null);
    try {
      const response = await authService.refresh({
        email: auth.email,
        refreshToken: auth.refreshToken,
      });
      setAuth({
        ...auth,
        token: response.token,
        refreshToken: response.refreshToken ?? auth.refreshToken,
      });
      setStatus('Token actualizado correctamente.');
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const fetchCustomers = async () => {
    if (!auth) {
      setError('Inicia sesión para obtener clientes.');
      return;
    }
    if (auth.role !== 'Admin') {
      setError('Solo los administradores pueden ver todos los clientes.');
      return;
    }
    setStatus('Consultando clientes...');
    setError(null);
    try {
      const response = await customerService.list(auth.token);
      setCustomers(response);
      setStatus(`Se encontraron ${response.length} clientes.`);
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const fetchCustomerById = async () => {
    if (!auth) {
      setError('Inicia sesión para consultar un cliente.');
      return;
    }
    if (!customerIdInput) {
      setError('Ingresa el ID del cliente.');
      return;
    }
    setStatus('Buscando cliente...');
    setError(null);
    try {
      const response = await customerService.getById(Number(customerIdInput), auth.token);
      setSelectedCustomer(response);
      setStatus('Cliente encontrado.');
    } catch (err) {
      setSelectedCustomer(null);
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const handleCreateCustomer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth) {
      setError('Inicia sesión para crear clientes.');
      return;
    }
    setStatus('Creando cliente...');
    setError(null);
    try {
      const response = await customerService.create(newCustomerForm, auth.token);
      setCustomers((prev) => [response, ...prev]);
      setStatus('Cliente creado correctamente.');
      setNewCustomerForm(emptyAddCustomer);
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const handleUpdateCustomer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth) {
      setError('Inicia sesión para actualizar clientes.');
      return;
    }
    if (!customerIdInput) {
      setError('Indica el ID del cliente a actualizar.');
      return;
    }
    setStatus('Actualizando cliente...');
    setError(null);
    try {
      const response = await customerService.update(Number(customerIdInput), updateCustomerForm, auth.token);
      setSelectedCustomer(response);
      setCustomers((prev) =>
        prev.map((customer) => (customer.id === response.id ? response : customer)),
      );
      setStatus('Cliente actualizado correctamente.');
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!auth) {
      setError('Inicia sesión para eliminar clientes.');
      return;
    }
    if (!customerIdInput) {
      setError('Indica el ID del cliente a eliminar.');
      return;
    }
    setStatus('Eliminando cliente...');
    setError(null);
    try {
      await customerService.remove(Number(customerIdInput), auth.token);
      setCustomers((prev) => prev.filter((customer) => customer.id !== Number(customerIdInput)));
      setSelectedCustomer(null);
      setStatus('Cliente eliminado.');
    } catch (err) {
      setError((err as Error).message);
      setStatus(null);
    }
  };

  const handleRoleChange = (value: Role) => {
    setRegisterForm((prev) => ({ ...prev, role: value }));
  };

  return (
    <div className="app">
      <header>
        <h1>Frontend HU4 – Gestión de Clientes</h1>
        <p>API base: {API_BASE_URL}</p>
      </header>

      <section className="card">
        <h2>Registro</h2>
        <form onSubmit={handleRegister} className="form-grid">
          <label>
            Nombre
            <input
              required
              value={registerForm.name}
              onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
            />
          </label>
          <label>
            Correo
            <input
              required
              type="email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
            />
          </label>
          <label>
            Teléfono
            <input
              required
              value={registerForm.phone}
              onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
            />
          </label>
          <label>
            Contraseña
            <input
              required
              type="password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
            />
          </label>
          <label>
            Rol
            <select value={registerForm.role} onChange={(e) => handleRoleChange(e.target.value as Role)}>
              <option value="Customer">Customer</option>
              <option value="Admin">Admin</option>
            </select>
          </label>
          <button type="submit">Registrar</button>
        </form>
      </section>

      <section className="card">
        <h2>Inicio de Sesión</h2>
        <form onSubmit={handleLogin} className="form-grid">
          <label>
            Correo
            <input
              required
              type="email"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
            />
          </label>
          <label>
            Contraseña
            <input
              required
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            />
          </label>
          <button type="submit">Entrar</button>
        </form>
        {auth && (
          <div className="token-panel">
            <p>
              Sesión activa: <strong>{auth.email}</strong> ({auth.role})
            </p>
            <p className="token">
              Token: <span>{auth.token}</span>
            </p>
            {auth.refreshToken && (
              <p className="token">
                Refresh Token: <span>{auth.refreshToken}</span>
              </p>
            )}
            <button onClick={handleRefreshToken}>Refrescar token</button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Operaciones con Clientes</h2>
        <div className="actions">
          <div>
            <button onClick={fetchCustomers}>Listar clientes (Admin)</button>
          </div>
          <div className="inline-inputs">
            <input
              type="number"
              min={1}
              placeholder="ID de cliente"
              value={customerIdInput}
              onChange={(e) => setCustomerIdInput(e.target.value)}
            />
            <button onClick={fetchCustomerById}>Buscar por ID</button>
            <button onClick={handleDeleteCustomer}>Eliminar</button>
          </div>
        </div>

        <div className="form-split">
          <form onSubmit={handleCreateCustomer}>
            <h3>Crear cliente (Admin)</h3>
            <label>
              Nombre
              <input
                required
                value={newCustomerForm.name}
                onChange={(e) => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })}
              />
            </label>
            <label>
              Correo
              <input
                required
                type="email"
                value={newCustomerForm.email}
                onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
              />
            </label>
            <label>
              Teléfono
              <input
                required
                value={newCustomerForm.phone}
                onChange={(e) => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })}
              />
            </label>
            <label>
              Contraseña
              <input
                required
                type="password"
                value={newCustomerForm.password}
                onChange={(e) => setNewCustomerForm({ ...newCustomerForm, password: e.target.value })}
              />
            </label>
            <button type="submit">Crear</button>
          </form>

          <form onSubmit={handleUpdateCustomer}>
            <h3>Actualizar cliente (propio o Admin)</h3>
            <label>
              Nombre
              <input
                required
                value={updateCustomerForm.name}
                onChange={(e) => setUpdateCustomerForm({ ...updateCustomerForm, name: e.target.value })}
              />
            </label>
            <label>
              Teléfono
              <input
                required
                value={updateCustomerForm.phone}
                onChange={(e) => setUpdateCustomerForm({ ...updateCustomerForm, phone: e.target.value })}
              />
            </label>
            <button type="submit">Actualizar</button>
          </form>
        </div>
      </section>

      {status && (
        <div className="status success">
          <strong>{status}</strong>
        </div>
      )}
      {error && (
        <div className="status error">
          <strong>{error}</strong>
        </div>
      )}

      <section className="card results">
        <div>
          <h3>Cliente seleccionado</h3>
          {selectedCustomer ? (
            <pre>{JSON.stringify(selectedCustomer, null, 2)}</pre>
          ) : (
            <p>Sin datos.</p>
          )}
        </div>
        <div>
          <h3>Listado de clientes</h3>
          {customers.length > 0 ? (
            <pre>{JSON.stringify(customers, null, 2)}</pre>
          ) : (
            <p>No se han consultado clientes.</p>
          )}
        </div>
      </section>
    </div>
  )
}

export default App
