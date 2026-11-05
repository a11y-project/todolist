import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import PasswordInput from './PasswordInput';
import PasswordStrength from './PasswordStrength';
import { authErrorMessage } from '../../lib/authErrors';
import { PASSWORD_HINT, PASSWORD_MIN_LENGTH, validatePassword } from '../../lib/passwordPolicy';

const inputClasses = 'appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm';
const CONFIRM_WORD = 'SUPPRIMER';

const ChangePasswordForm = () => {
    const { changePassword } = useAuth();
    const [current, setCurrent] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        if (password !== confirm) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }
        const passwordError = validatePassword(password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        setLoading(true);
        try {
            await changePassword(current, password);
            setCurrent('');
            setPassword('');
            setConfirm('');
            setSuccess(true);
        } catch (err) {
            setError(authErrorMessage(err, 'Impossible de modifier le mot de passe'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <section aria-labelledby="change-password-title" className="bg-white shadow rounded-lg p-6">
            <h2 id="change-password-title" className="text-lg font-semibold text-gray-900">
                Changer de mot de passe
            </h2>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm" role="alert">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-md text-sm" role="status">
                        Votre mot de passe a été modifié.
                    </div>
                )}

                <div>
                    <label htmlFor="current-password" className="block text-sm font-medium text-gray-700">
                        Mot de passe actuel
                    </label>
                    <PasswordInput
                        id="current-password"
                        name="current-password"
                        autoComplete="current-password"
                        required
                        value={current}
                        onChange={(e) => setCurrent(e.target.value)}
                        className={inputClasses}
                    />
                </div>

                <div>
                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">
                        Nouveau mot de passe
                    </label>
                    <PasswordInput
                        id="new-password"
                        name="new-password"
                        autoComplete="new-password"
                        required
                        minLength={PASSWORD_MIN_LENGTH}
                        aria-describedby="new-password-hint"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={inputClasses}
                    />
                    <p id="new-password-hint" className="mt-1 text-sm text-gray-600">{PASSWORD_HINT}</p>
                    <PasswordStrength password={password} />
                </div>

                <div>
                    <label htmlFor="confirm-new-password" className="block text-sm font-medium text-gray-700">
                        Confirmer le nouveau mot de passe
                    </label>
                    <PasswordInput
                        id="confirm-new-password"
                        name="confirm-new-password"
                        autoComplete="new-password"
                        required
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        className={inputClasses}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Enregistrement...' : 'Modifier le mot de passe'}
                </button>
            </form>
        </section>
    );
};

const DeleteAccountSection = () => {
    const { deleteAccount } = useAuth();
    const [confirmText, setConfirmText] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await deleteAccount();
            // L'utilisateur est déconnecté : l'app le renvoie sur la page de connexion.
        } catch (err) {
            setError(authErrorMessage(err, 'Impossible de supprimer le compte pour le moment'));
            setLoading(false);
        }
    };

    return (
        <section aria-labelledby="delete-account-title" className="bg-white shadow rounded-lg p-6 border border-red-200">
            <h2 id="delete-account-title" className="text-lg font-semibold text-red-700">
                Supprimer mon compte
            </h2>
            <p className="mt-2 text-sm text-gray-700">
                Cette action est définitive : votre compte, votre profil et toutes vos tâches seront supprimés.
            </p>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm" role="alert">
                        {error}
                    </div>
                )}

                <div>
                    <label htmlFor="delete-confirm" className="block text-sm font-medium text-gray-700">
                        Pour confirmer, saisissez « {CONFIRM_WORD} »
                    </label>
                    <input
                        id="delete-confirm"
                        name="delete-confirm"
                        type="text"
                        autoComplete="off"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        className={`mt-1 ${inputClasses}`}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading || confirmText !== CONFIRM_WORD}
                    className="py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Suppression...' : 'Supprimer définitivement mon compte'}
                </button>
            </form>
        </section>
    );
};

const Account = () => {
    const { user } = useAuth();

    return (
        <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
            <h1 className="text-3xl font-extrabold text-gray-900">Mon compte</h1>

            <section aria-labelledby="profile-title" className="bg-white shadow rounded-lg p-6">
                <h2 id="profile-title" className="text-lg font-semibold text-gray-900">Informations</h2>
                <dl className="mt-4 text-sm space-y-2">
                    <div className="flex gap-2">
                        <dt className="font-medium text-gray-700">Nom :</dt>
                        <dd className="text-gray-900">{user?.user_metadata?.name || '—'}</dd>
                    </div>
                    <div className="flex gap-2">
                        <dt className="font-medium text-gray-700">Adresse email :</dt>
                        <dd className="text-gray-900">{user?.email}</dd>
                    </div>
                </dl>
            </section>

            <ChangePasswordForm />
            <DeleteAccountSection />
        </div>
    );
};

export default Account;
