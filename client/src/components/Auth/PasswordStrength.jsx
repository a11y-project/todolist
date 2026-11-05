import { passwordStrength } from '../../lib/passwordPolicy';

const COLORS = ['bg-red-600', 'bg-orange-500', 'bg-yellow-500', 'bg-green-600'];

// Le niveau est annoncé en texte (jamais par la couleur seule). La zone aria-live
// ne change que lorsque le niveau change, pas à chaque frappe.
const PasswordStrength = ({ password }) => {
    const { level, label } = passwordStrength(password);

    return (
        <div className="mt-2">
            <div className="flex gap-1" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`h-1.5 flex-1 rounded ${label && i <= level ? COLORS[level] : 'bg-gray-200'}`}
                    />
                ))}
            </div>
            <p className="mt-1 text-sm text-gray-700" aria-live="polite">
                {label && <>Force du mot de passe : <strong>{label}</strong></>}
            </p>
        </div>
    );
};

export default PasswordStrength;
