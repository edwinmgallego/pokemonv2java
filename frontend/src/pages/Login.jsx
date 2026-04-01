import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn } from 'lucide-react';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('http://localhost:8081/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al iniciar sesión');
      
      login(data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="glass-card" style={{ width: '100%', maxWidth: '400px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>
        Acceso a <span className="title-gradient">TCG</span> TradeHub
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input 
            type="email" 
            className="glass-input" 
            placeholder="entrenador@pokemon.com"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Contraseña</label>
          <input 
            type="password" 
            className="glass-input" 
            placeholder="••••••••"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p style={{color: 'var(--ac-red)', fontSize: '0.9rem', marginBottom: '1rem'}}>{error}</p>}

        <button type="submit" className="btn btn-primary">
          <LogIn size={20} />
          Iniciar Sesión
        </button>
      </form>
    </div>
  );
}
