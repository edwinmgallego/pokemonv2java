import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScanLine, Layers } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8081/api/inventory', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setCards(data);
        }
      } catch (err) {
        console.error('Error fetching inventory:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, []);

  return (
    <div className="glass-card" style={{ width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 className="title-gradient" style={{ margin: 0 }}>Mi Colección</h1>
        <button className="btn btn-primary" style={{ width: 'auto', padding: '0.8rem 1.2rem' }} onClick={() => navigate('/scanner')}>
          <ScanLine size={20} /> Añadir Carta
        </button>
      </div>

      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Aquí tienes todas las cartas que has extraído y guardado con Inteligencia Artificial.
      </p>
      
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Cargando inventario...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {cards.length === 0 ? (
            <div style={{ padding: '2rem', border: '1px dashed var(--glass-border)', borderRadius: 'var(--border-radius-md)', textAlign: 'center', gridColumn: '1 / -1' }}>
               Aún no tienes cartas guardadas. ¡Ve al escáner para empezar!
            </div>
          ) : (
            cards.map(card => (
              <div key={card.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <Layers size={24} style={{ color: 'var(--primary-light)', marginBottom: '1rem' }} />
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: 'white', textTransform: 'capitalize' }}>{card.cardName}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Añadida: {new Date(card.addedAt).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
