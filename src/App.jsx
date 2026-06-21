import { useState } from 'react'
import { Calculator, Users, ShieldAlert } from 'lucide-react'
import Game1 from './Game1'
import Game2 from './Game2'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('home'); // 'home', 'game1', 'game2'

  return (
    <div className="app-container">
      {currentView === 'home' && (
        <div className="home-menu fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', marginBottom: '1rem' }}>
            <Calculator size={48} color="var(--primary)" />
            <h1 className="home-title title-gradient">Tính Điểm</h1>
          </div>
          <p className="home-subtitle">Công cụ hỗ trợ tự động tính điểm người chơi</p>

          <div className="menu-cards">
            <div className="menu-card glass-panel" onClick={() => setCurrentView('game1')}>
              <div className="menu-card-icon">
                <Users size={32} />
              </div>
              <h3>Tiến Lên</h3>
              <p>Chơi 4 người, nhập điểm 3 người đầu, người cuối tự động bù trừ điểm sao cho tổng bằng 0.</p>
            </div>

            <div className="menu-card glass-panel" onClick={() => setCurrentView('game2')}>
              <div className="menu-card-icon">
                <ShieldAlert size={32} />
              </div>
              <h3>Xì Lác</h3>
              <p>Nhiều người chơi đánh với một quản trò. Quản trò tự động nhận điểm trái ngược với tổng những người khác.</p>
            </div>
          </div>
        </div>
      )}

      {currentView === 'game1' && (
        <Game1 onBack={() => setCurrentView('home')} />
      )}

      {currentView === 'game2' && (
        <Game2 onBack={() => setCurrentView('home')} />
      )}
    </div>
  )
}

export default App
