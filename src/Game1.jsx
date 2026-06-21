import { useState, useEffect } from 'react';
import { ArrowLeft, User, PlusCircle, RotateCcw, Edit2, Save, X } from 'lucide-react';

export default function Game1({ onBack }) {
  const [players, setPlayers] = useState(() => {
    const saved = localStorage.getItem('game1_players');
    return saved ? JSON.parse(saved) : ['A', 'B', 'C', 'D'];
  });
  const [turns, setTurns] = useState(() => {
    const saved = localStorage.getItem('game1_turns');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Current turn inputs for first 3 players
  const [currentScores, setCurrentScores] = useState({ 0: '', 1: '', 2: '' });

  // Edit state
  const [editingTurnIdx, setEditingTurnIdx] = useState(null);
  const [editingScores, setEditingScores] = useState({ 0: '', 1: '', 2: '' });

  useEffect(() => {
    localStorage.setItem('game1_players', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('game1_turns', JSON.stringify(turns));
  }, [turns]);

  const handleNameChange = (index, value) => {
    const newPlayers = [...players];
    newPlayers[index] = value;
    setPlayers(newPlayers);
  };

  const handleScoreChange = (index, value) => {
    setCurrentScores(prev => ({
      ...prev,
      [index]: value
    }));
  };

  const addTurn = () => {
    const s0 = parseInt(currentScores[0]) || 0;
    const s1 = parseInt(currentScores[1]) || 0;
    const s2 = parseInt(currentScores[2]) || 0;
    
    // Calculate 4th player score so sum is 0
    const s3 = -(s0 + s1 + s2);
    
    setTurns([...turns, [s0, s1, s2, s3]]);
    setCurrentScores({ 0: '', 1: '', 2: '' });
  };

  const startEditTurn = (turnIdx) => {
    setEditingTurnIdx(turnIdx);
    const turn = turns[turnIdx];
    setEditingScores({ 0: turn[0], 1: turn[1], 2: turn[2] });
  };

  const cancelEdit = () => {
    setEditingTurnIdx(null);
  };

  const saveEditTurn = (turnIdx) => {
    const s0 = parseInt(editingScores[0]) || 0;
    const s1 = parseInt(editingScores[1]) || 0;
    const s2 = parseInt(editingScores[2]) || 0;
    const s3 = -(s0 + s1 + s2);

    const newTurns = [...turns];
    newTurns[turnIdx] = [s0, s1, s2, s3];
    setTurns(newTurns);
    setEditingTurnIdx(null);
  };

  const handleEditScoreChange = (index, value) => {
    setEditingScores(prev => ({
      ...prev,
      [index]: value
    }));
  };

  const resetGame = () => {
    if (confirm('Bạn có chắc muốn xóa hết dữ liệu và chơi lại từ đầu?')) {
      setTurns([]);
      setCurrentScores({ 0: '', 1: '', 2: '' });
      localStorage.removeItem('game1_players');
      localStorage.removeItem('game1_turns');
      setPlayers(['A', 'B', 'C', 'D']);
    }
  };

  const calculateTotals = () => {
    const totals = [0, 0, 0, 0];
    turns.forEach(turn => {
      turn.forEach((score, index) => {
        totals[index] += score;
      });
    });
    return totals;
  };

  const totals = calculateTotals();

  const getScoreClass = (score) => {
    if (score > 0) return 'positive-score';
    if (score < 0) return 'negative-score';
    return 'neutral-score';
  };

  // Calculate projected 4th player score based on current inputs
  const currentS0 = parseInt(currentScores[0]) || 0;
  const currentS1 = parseInt(currentScores[1]) || 0;
  const currentS2 = parseInt(currentScores[2]) || 0;
  const projectedS3 = -(currentS0 + currentS1 + currentS2);

  return (
    <div className="glass-panel fade-in">
      <div className="game-header">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={18} /> Quay lại
        </button>
        <h2 className="game-title title-gradient">
          <User size={24} /> Tính Điểm 4 Người
        </h2>
        <button className="btn btn-danger" onClick={resetGame}>
          <RotateCcw size={18} /> Làm mới
        </button>
      </div>

      <div className="player-setup-grid">
        {players.map((name, idx) => (
          <div key={idx} className="input-group">
            <label>Tên Người Chơi {idx + 1}</label>
            <input 
              type="text" 
              value={players[idx]} 
              onChange={(e) => handleNameChange(idx, e.target.value)}
              placeholder={`Người chơi ${idx + 1}`}
            />
          </div>
        ))}
      </div>

      <div className="turn-form">
        <h3 style={{ marginBottom: '1rem' }}>Nhập điểm lượt mới</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Nhập điểm cho 3 người đầu tiên. Điểm của <strong>{players[3] || 'Người chơi 4'}</strong> sẽ tự động tính để tổng bằng 0.
        </p>
        
        <div className="turn-grid">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="input-group">
              <label>{players[idx] || `Người chơi ${idx + 1}`}</label>
              <input 
                type="number" 
                value={currentScores[idx]} 
                onChange={(e) => handleScoreChange(idx, e.target.value)}
                placeholder="0"
              />
            </div>
          ))}
          
          <div className="input-group">
            <label>{players[3] || 'Người chơi 4'} (Tự động)</label>
            <input 
              type="text" 
              value={projectedS3} 
              disabled 
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: projectedS3 !== 0 ? 'var(--accent)' : 'inherit' }}
            />
          </div>

          <button className="btn btn-primary" onClick={addTurn}>
            <PlusCircle size={18} /> Thêm lượt
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Lượt</th>
              {players.map((name, idx) => (
                <th key={idx}>{name || `Người chơi ${idx + 1}`}</th>
              ))}
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {turns.length === 0 && (
              <tr>
                <td colSpan={6} style={{ color: 'var(--text-muted)' }}>Chưa có lượt chơi nào</td>
              </tr>
            )}
            {turns.map((turn, turnIdx) => {
              const isEditing = editingTurnIdx === turnIdx;
              
              if (isEditing) {
                const eS0 = parseInt(editingScores[0]) || 0;
                const eS1 = parseInt(editingScores[1]) || 0;
                const eS2 = parseInt(editingScores[2]) || 0;
                const eS3 = -(eS0 + eS1 + eS2);

                return (
                  <tr key={turnIdx}>
                    <td>{turnIdx + 1}</td>
                    {[0, 1, 2].map((idx) => (
                      <td key={idx}>
                        <input
                          type="number"
                          value={editingScores[idx]}
                          onChange={(e) => handleEditScoreChange(idx, e.target.value)}
                          style={{ width: '60px', padding: '0.25rem', textAlign: 'center' }}
                        />
                      </td>
                    ))}
                    <td className={getScoreClass(eS3)}>{eS3 > 0 ? `+${eS3}` : eS3}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button className="btn btn-primary" style={{ padding: '0.5rem' }} onClick={() => saveEditTurn(turnIdx)}>
                          <Save size={16} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={cancelEdit}>
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={turnIdx}>
                  <td>{turnIdx + 1}</td>
                  {turn.map((score, idx) => (
                    <td key={idx} className={getScoreClass(score)}>
                      {score > 0 ? `+${score}` : score}
                    </td>
                  ))}
                  <td>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem', margin: '0 auto' }} onClick={() => startEditTurn(turnIdx)}>
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {turns.length > 0 && (
              <tr className="total-row">
                <td>TỔNG</td>
                {totals.map((total, idx) => (
                  <td key={idx} className={getScoreClass(total)}>
                    {total > 0 ? `+${total}` : total}
                  </td>
                ))}
                <td></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
