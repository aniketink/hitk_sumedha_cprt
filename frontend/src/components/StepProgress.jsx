const STEPS = [
    { label: 'Upload', icon: '↑' },
    { label: 'Analyzing', icon: '⚡' },
    { label: 'Registering', icon: '⛓' },
    { label: 'Certificate', icon: '✦' },
];

const CheckIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

/**
 * 4-step wizard progress indicator.
 * @param {{ currentStep: number }} props - 0-indexed step
 */
export default function StepProgress({ currentStep = 0 }) {
    return (
        <div className="steps-container" id="step-progress">
            {STEPS.map((step, i) => {
                const isCompleted = i < currentStep;
                const isActive = i === currentStep;
                const className = `step${isActive ? ' active' : ''}${isCompleted ? ' completed' : ''}`;

                return (
                    <div key={step.label} style={{ display: 'flex', alignItems: 'flex-start' }}>
                        <div className={className}>
                            <div className="step-circle">
                                {isCompleted ? <CheckIcon /> : step.icon}
                            </div>
                            <span className="step-label">{step.label}</span>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div
                                className={`step-connector${isCompleted ? ' completed' : ''}${isActive ? ' active' : ''}`}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
