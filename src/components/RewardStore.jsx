import { useState } from 'react';
import { ShoppingBag, Gift, Plus, Trash2, Edit3, Check, X, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { mysteryBoxRewards } from '../data/defaults';
import { playRewardSound, playPenaltySound } from '../utils/sounds';

const MYSTERY_BOX_COST = 40;

export default function RewardStore({
  students,
  storeItems,
  onSpendPoints,
  onAddStoreItem,
  onEditStoreItem,
  onRemoveStoreItem,
}) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [spinningBox, setSpinningBox] = useState(false);
  const [boxResult, setBoxResult] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formName, setFormName] = useState('');
  const [formCost, setFormCost] = useState(50);
  const [formIcon, setFormIcon] = useState('🎁');
  const [formDesc, setFormDesc] = useState('');
  const [purchaseToast, setPurchaseToast] = useState('');

  const activeStudent = students.find(s => s.id === selectedStudentId) || students[0];

  const showToast = (msg) => {
    setPurchaseToast(msg);
    setTimeout(() => setPurchaseToast(''), 3500);
  };

  const handleBuyItem = (item) => {
    if (!activeStudent) return;
    if (activeStudent.points < item.cost) {
      playPenaltySound();
      showToast(`${activeStudent.name} needs ${item.cost - activeStudent.points} more pts for "${item.name}"!`);
      return;
    }
    onSpendPoints(activeStudent.id, item.cost, `Redeemed: ${item.name}`);
    playRewardSound();
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    showToast(`🎉 ${activeStudent.name} redeemed "${item.name}"!`);
  };

  const handleOpenMysteryBox = () => {
    if (!activeStudent || spinningBox) return;
    if (activeStudent.points < MYSTERY_BOX_COST) {
      playPenaltySound();
      showToast(`${activeStudent.name} needs ${MYSTERY_BOX_COST} pts to open the Mystery Box!`);
      return;
    }

    setSpinningBox(true);
    setBoxResult(null);

    setTimeout(() => {
      const prize = mysteryBoxRewards[Math.floor(Math.random() * mysteryBoxRewards.length)];
      onSpendPoints(
        activeStudent.id,
        MYSTERY_BOX_COST - (prize.bonusPoints || 0),
        `Mystery Box: ${prize.name}`
      );
      setSpinningBox(false);
      setBoxResult(prize);
      playRewardSound();
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#fbbf24', '#6366f1', '#10b981', '#f43f5e'],
      });
    }, 1200);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setFormName(item.name);
    setFormCost(item.cost);
    setFormIcon(item.icon);
    setFormDesc(item.description || '');
    setShowAddForm(false);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;
    if (editingId) {
      onEditStoreItem(editingId, {
        name: formName.trim(),
        cost: Number(formCost) || 25,
        icon: formIcon || '🎁',
        description: formDesc.trim() || 'Awesome classroom perk!',
      });
      setEditingId(null);
    } else {
      onAddStoreItem({
        name: formName.trim(),
        cost: Number(formCost) || 25,
        icon: formIcon || '🎁',
        description: formDesc.trim() || 'Awesome classroom perk!',
      });
      setShowAddForm(false);
    }
    setFormName('');
    setFormCost(50);
    setFormIcon('🎁');
    setFormDesc('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <ShoppingBag className="w-6 h-6 text-primary-500" />
          Reward Store &amp; Mystery Box
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Students can spend their hard-earned points on perks or try their luck!
        </p>
      </div>

      {/* Toast Notification */}
      {purchaseToast && (
        <div className="p-3 rounded-2xl bg-primary-600 text-white text-sm font-semibold text-center shadow-lg animate-bounce-in">
          {purchaseToast}
        </div>
      )}

      {/* Student Selector */}
      <div className="glass-card p-4">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
          Shopping As:
        </label>
        {students.length === 0 ? (
          <p className="text-sm text-slate-400">Add students on the Home tab first!</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {students.map(s => {
              const isSelected = activeStudent?.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedStudentId(s.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-primary-600 text-white shadow-md scale-105'
                      : 'bg-slate-100 text-slate-700 hover:bg-primary-50'
                  }`}
                >
                  <span className="text-base">{s.avatar}</span>
                  <span>{s.name}</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-white text-primary-600'
                  }`}>
                    {s.points} pts
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mystery Box Spotlight */}
      <div className="glass-card p-6 bg-gradient-to-br from-amber-50 via-white to-purple-50 border-amber-200 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-left">
            <div className={`text-6xl ${spinningBox ? 'animate-spin' : 'animate-bounce'}`}>
              🎁
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200 text-amber-800">
                Surprise Perk
              </span>
              <h3 className="text-xl font-extrabold text-slate-800 mt-1">Mystery Box</h3>
              <p className="text-xs text-slate-500">
                Spin to win bonus points, stickers, homework passes &amp; more!
              </p>
            </div>
          </div>
          <button
            onClick={handleOpenMysteryBox}
            disabled={!activeStudent || spinningBox}
            className="btn-warning px-6 py-3 text-sm font-bold flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
          >
            <Gift className="w-4 h-4" />
            {spinningBox ? 'Spinning...' : `Open Box (${MYSTERY_BOX_COST} pts)`}
          </button>
        </div>

        {boxResult && (
          <div className="mt-4 p-4 rounded-2xl bg-white border-2 border-amber-300 shadow-md animate-bounce-in">
            <div className="text-4xl mb-1">{boxResult.icon}</div>
            <p className="text-base font-extrabold text-primary-700 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {boxResult.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{boxResult.description}</p>
          </div>
        )}
      </div>

      {/* Store Items */}
      <div className="glass-card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-700">Classroom Perks</h3>
          <button
            onClick={() => {
              setEditingId(null);
              setFormName('');
              setFormCost(50);
              setFormIcon('🎁');
              setFormDesc('');
              setShowAddForm(!showAddForm);
            }}
            className="flex items-center gap-1 text-xs font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Reward
          </button>
        </div>

        {/* Add / Edit Form */}
        {(showAddForm || editingId) && (
          <form onSubmit={handleSaveForm} className="mb-4 p-4 rounded-2xl bg-primary-50/60 border border-primary-100 space-y-2.5 animate-slide-up">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary-700">
                {editingId ? 'Edit Reward Item' : 'New Reward Item'}
              </span>
              <button
                type="button"
                onClick={() => { setShowAddForm(false); setEditingId(null); }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={formIcon}
                onChange={(e) => setFormIcon(e.target.value)}
                placeholder="Emoji"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-center"
              />
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Reward title..."
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                min="5"
                max="500"
                value={formCost}
                onChange={(e) => setFormCost(e.target.value)}
                placeholder="Cost (pts)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-center"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Short description..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="btn-primary text-sm flex items-center gap-1">
                <Check className="w-4 h-4" />
                Save
              </button>
            </div>
          </form>
        )}

        {/* Store Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {storeItems.map(item => {
            const canAfford = activeStudent && activeStudent.points >= item.cost;
            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-gradient-to-br from-white to-slate-50 border border-slate-100 hover:border-primary-200 transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slate-800 truncate">{item.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => startEdit(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onRemoveStoreItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-coral-600 hover:bg-coral-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-sm font-extrabold text-primary-600">{item.cost} pts</span>
                  <button
                    onClick={() => handleBuyItem(item)}
                    disabled={!activeStudent}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                      canAfford
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                    }`}
                  >
                    Redeem
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
