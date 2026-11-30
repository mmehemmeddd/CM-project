import RulesRoutines from './RulesRoutines';

/**
 * Clean, smartboard-ready Home Screen displaying ONLY Class Rules & Daily Routines.
 * Student points, Noise Meter, Boss Battle, Store, and Tools live in dedicated nav tabs.
 */
export default function Dashboard({
  rules,
  routines,
  onAddRule,
  onEditRule,
  onRemoveRule,
  onToggleRoutine,
  onResetRoutines,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            Classroom Board
          </h2>
          <p className="text-sm text-slate-500">
            Today&apos;s Class Rules &amp; Daily Routines
          </p>
        </div>
      </div>

      <RulesRoutines
        rules={rules}
        routines={routines}
        onAddRule={onAddRule}
        onEditRule={onEditRule}
        onRemoveRule={onRemoveRule}
        onToggleRoutine={onToggleRoutine}
        onResetRoutines={onResetRoutines}
      />
    </div>
  );
}
