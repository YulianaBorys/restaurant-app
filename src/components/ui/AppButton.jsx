export default function AppButton({
    type = 'button',
    variant = 'primary',
    className = '',
    disabled = false,
    children,
    onClick,
    'aria-pressed': ariaPressed,
    'aria-expanded': ariaExpanded,
    'aria-controls': ariaControls,
    'aria-label': ariaLabel
}) {
    return (
        <button
            type={type}
            className={`app-button app-button-${variant} ${className}`.trim()}
            disabled={disabled}
            onClick={onClick}
            aria-pressed={ariaPressed}
            aria-expanded={ariaExpanded}
            aria-controls={ariaControls}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    );
}