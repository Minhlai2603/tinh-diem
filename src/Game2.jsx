import { useState, useEffect } from 'react';
import { ArrowLeft, Users, PlusCircle, RotateCcw, UserPlus, Edit2, Save, X } from 'lucide-react';

export default function Game2({ onBack }) {
  const [dealerName, setDealerName] = useState(() => {
    return localStorage.getItem('game2_dealer') || 'Quản Trò';
  });
  const [players, setPlayers] = useState(() => {
    const saved = localStorage.getItem('game2_players');
    return saved ? JSON.parse(saved) : ['Người chơi 1', 'Người chơi 2', 'Người chơi 3'];
  });
  const [turns, setTurns] = useState(() => {
    const saved = localStorage.getItem('game2_turns');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Current turn scores for regular players
  const [currentScores, setCurrentScores] = useState({});

  // Edit state
  const [editingTurnIdx, setEditingTurnIdx] = useState(null);
  const [editingScores, setEditingScores] = useState({});

  useEffect(() => {
    localStorage.setItem('game2_dealer', dealerName);
  }, [dealerName]);

  useEffect(() => {
    localStorage.setItem('game2_players', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('game2_turns', JSON.stringify(turns));
  }, [turns]);

  const handlePlayerNameChange = (index, value) => {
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

  const addPlayer = () => {
    setPlayers([...players, `Người chơi ${players.length + 1}`]);
  };

  const addTurn = () => {
    const turnScores = [];
    let sumPlayers = 0;

    for (let i = 0; i < players.length; i++) {
      const score = parseInt(currentScores[i]) || 0;
      sumPlayers += score;
    }

    const dealerScore = -sumPlayers;
    turnScores.push(dealerScore);

    for (let i = 0; i < players.length; i++) {
      turnScores.push(parseInt(currentScores[i]) || 0);
    }
    
    setTurns([...turns, turnScores]);
    setCurrentScores({});
  };

  const startEditTurn = (turnIdx) => {
    setEditingTurnIdx(turnIdx);
    const turn = turns[turnIdx];
    const newEditScores = {};
    for (let i = 0; i < players.length; i++) {
      newEditScores[i] = turn[i + 1];
    }
    setEditingScores(newEditScores);
  };

  const cancelEdit = () => {
    setEditingTurnIdx(null);
  };

  const handleEditScoreChange = (index, value) => {
    setEditingScores(prev => ({
      ...prev,
      [index]: value
    }));
  };

  const saveEditTurn = (turnIdx) => {
    const turnScores = [];
    let sumPlayers = 0;

    for (let i = 0; i < players.length; i++) {
      const score = parseInt(editingScores[i]) || 0;
      sumPlayers += score;
    }

    const dealerScore = -sumPlayers;
    turnScores.push(dealerScore);

    for (let i = 0; i < players.length; i++) {
      turnScores.push(parseInt(editingScores[i]) || 0);
    }
    
    const newTurns = [...turns];
    newTurns[turnIdx] = turnScores;
    setTurns(newTurns);
    setEditingTurnIdx(null);
  };

  const resetGame = () => {
    if (confirm('Bạn có chắc muốn xóa hết dữ liệu và chơi lại từ đầu?')) {
      setTurns([]);
      setCurrentScores({});
      localStorage.removeItem('game2_players');
      localStorage.removeItem('game2_turns');
      localStorage.removeItem('game2_dealer');
      setPlayers(['Người chơi 1', 'Người chơi 2', 'Người chơi 3']);
      setDealerName('Quản Trò');
    }
  };

  const calculateTotals = () => {
    const totals = new Array(players.length + 1).fill(0);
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

  let currentSumPlayers = 0;
  for (let i = 0; i < players.length; i++) {
    currentSumPlayers += parseInt(currentScores[i]) || 0;
  }
  const projectedDealerScore = -currentSumPlayers;

  return (
    <div className="glass-panel fade-in">
      <div className="game-header">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={18} /> Quay lại
        </button>
        <h2 className="game-title title-gradient">
          <Users size={24} /> N Người Chơi & Quản Trò
        </h2>
        <button className="btn btn-danger" onClick={resetGame}>
          <RotateCcw size={18} /> Làm mới
        </button>
      </div>

      <div className="player-setup-grid" style={{ marginBottom: '2rem' }}>
        <div className="input-group" style={{ gridColumn: '1 / -1', maxWidth: '300px' }}>
          <label className="dealer-header">Tên Quản Trò</label>
          <input 
            type="text" 
            value={dealerName} 
            onChange={(e) => setDealerName(e.target.value)}
            style={{ borderColor: 'var(--accent)' }}
            placeholder="Quản Trò"
          />
        </div>
        
        {players.map((name, idx) => (
          <div key={idx} className="input-group">
            <label>Tên Người Chơi {idx + 1}</label>
            <input 
              type="text" 
              value={players[idx]} 
              onChange={(e) => handlePlayerNameChange(idx, e.target.value)}
              placeholder={`Người chơi ${idx + 1}`}
            />
          </div>
        ))}

        <div className="input-group" style={{ justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={addPlayer}>
            <UserPlus size={18} /> Thêm người chơi
          </button>
        </div>
      </div>

      <div className="turn-form">
        <h3 style={{ marginBottom: '1rem' }}>Nhập điểm lượt mới</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Nhập số điểm thắng/thua cho từng người chơi. Điểm của <strong>{dealerName || 'Quản trò'}</strong> sẽ được tự động tính toán ngược lại.
        </p>
        
        <div className="turn-grid">
          <div className="input-group dealer-col" style={{ padding: '0.5rem', borderRadius: '8px' }}>
            <label className="dealer-header">{dealerName || 'Quản trò'} (Quản trò)</label>
            <input 
              type="text" 
              value={projectedDealerScore} 
              disabled 
              style={{ backgroundColor: 'rgba(0,0,0,0.3)', color: projectedDealerScore !== 0 ? 'var(--accent)' : 'inherit', fontWeight: 'bold' }}
            />
          </div>

          {players.map((name, idx) => (
            <div key={idx} className="input-group">
              <label>{name || `Người chơi ${idx + 1}`}</label>
              <input 
                type="number" 
                value={currentScores[idx] || ''} 
                onChange={(e) => handleScoreChange(idx, e.target.value)}
                placeholder="0"
              />
            </div>
          ))}
          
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
              <th className="dealer-header dealer-col">{dealerName || 'Quản trò'}</th>
              {players.map((name, idx) => (
                <th key={idx}>{name || `Người chơi ${idx + 1}`}</th>
              ))}
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {turns.length === 0 && (
              <tr>
                <td colSpan={players.length + 3} style={{ color: 'var(--text-muted)' }}>Chưa có lượt chơi nào</td>
              </tr>
            )}
            {turns.map((turn, turnIdx) => {
              const isEditing = editingTurnIdx === turnIdx;

              if (isEditing) {
                let eSumPlayers = 0;
                for (let i = 0; i < players.length; i++) {
                  eSumPlayers += parseInt(editingScores[i]) || 0;
                }
                const eDealerScore = -eSumPlayers;

                return (
                  <tr key={turnIdx}>
                    <td>{turnIdx + 1}</td>
                    <td className={`dealer-col ${getScoreClass(eDealerScore)}`} style={{ fontWeight: 'bold' }}>
                      {eDealerScore > 0 ? `+${eDealerScore}` : eDealerScore}
                    </td>
                    {players.map((_, idx) => (
                      <td key={idx}>
                        <input
                          type="number"
                          value={editingScores[idx] || ''}
                          onChange={(e) => handleEditScoreChange(idx, e.target.value)}
                          style={{ width: '60px', padding: '0.25rem', textAlign: 'center' }}
                        />
                      </td>
                    ))}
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
                    <td key={idx} className={`${getScoreClass(score)} ${idx === 0 ? 'dealer-col' : ''}`} style={idx === 0 ? {fontWeight: 'bold'} : {}}>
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
                  <td key={idx} className={`${getScoreClass(total)} ${idx === 0 ? 'dealer-col' : ''}`}>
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
