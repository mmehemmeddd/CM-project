import { useState } from 'react';
import QuickBar from './QuickBar';
import RulesRoutines from './RulesRoutines';
import StudentGrid from './StudentGrid';

export default function Dashboard({
  students, rules, routines, lastNegativeId,
  onStudentClick, onAddStudent, onRemoveStudent,
  onAddRule, onRemoveRule, onToggleRoutine, onResetRoutines,
}) {
  const [homeTab, setHomeTab] = useState('all');

  return (
    <div className="space-y-4">
      {/* Quick Bar Widgets: Noise Meter & Countdown Timer */}
      <QuickBar />

      {/* Mobile tab switcher */}
      <div className="flex gap-2 md:hidden">
        {[
          { id: 'all', label: 'All' },
          { id: 'rules', label: 'Rules & Routines' },
          { id: 'students', label: 'Students' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setHomeTab(tab.id)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
              homeTab === tab.id
                ? 'bg-primary-100 text-primary-700'
                : 'bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Desktop: side-by-side | Mobile: tabbed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(homeTab === 'all' || homeTab === 'rules') && (
          <div className={homeTab === 'students' ? 'hidden md:block' : ''}>
            <RulesRoutines
              rules={rules}
              routines={routines}
              onAddRule={onAddRule}
              onRemoveRule={onRemoveRule}
              onToggleRoutine={onToggleRoutine}
              onResetRoutines={onResetRoutines}
            />
          </div>
        )}
        {(homeTab === 'all' || homeTab === 'students') && (
          <div className={homeTab === 'rules' ? 'hidden md:block' : ''}>
            <StudentGrid
              students={students}
              lastNegativeId={lastNegativeId}
              onStudentClick={onStudentClick}
              onAddStudent={onAddStudent}
              onRemoveStudent={onRemoveStudent}
            />
          </div>
        )}
      </div>
    </div>
  );
}
