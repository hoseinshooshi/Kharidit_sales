import { Check } from 'lucide-react';
import { toPersianDigits } from '../utils/formatters';

export interface StepDefinition {
  id: number;
  label: string;
}

export const WORKFLOW_STEPS: StepDefinition[] = [
  { id: 1, label: 'انتخاب نوع مشتری' },
  { id: 2, label: 'انتخاب تجهیزات' },
  { id: 3, label: 'اطلاعات پروژه' },
  { id: 4, label: 'اطلاعات مشتری' },
  { id: 5, label: 'بررسی درخواست' },
  { id: 6, label: 'خروجی و ارسال' },
];

interface StepperProps {
  currentStep: number;
  maxVisitedStep: number;
  onStepSelect: (stepId: number) => void;
}

export function Stepper({ currentStep, maxVisitedStep, onStepSelect }: StepperProps) {
  return (
    <nav aria-label="مراحل ثبت درخواست پیش‌فاکتور" className="mb-8">
      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {WORKFLOW_STEPS.map((step) => {
          const isCurrent = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isReachable = step.id <= maxVisitedStep;

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!isReachable}
                onClick={() => isReachable && onStepSelect(step.id)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex min-h-[48px] w-full items-center gap-2 rounded-xl border px-2.5 py-2.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005A8D] ${
                  isCurrent
                    ? 'border-[#005A8D] bg-[#005A8D] text-white'
                    : isCompleted
                      ? 'cursor-pointer border-[#005A8D]/30 bg-white text-slate-900 hover:border-[#005A8D]'
                      : isReachable
                        ? 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100/70 text-slate-400'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums ${
                    isCurrent
                      ? 'bg-white text-[#005A8D]'
                      : isCompleted
                        ? 'bg-[#005A8D]/10 text-[#005A8D]'
                        : 'bg-slate-200/70 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    toPersianDigits(step.id)
                  )}
                </span>
                <span className="truncate text-base font-medium">{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
