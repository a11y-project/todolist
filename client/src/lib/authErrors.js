// Traduit les erreurs Supabase Auth en messages clairs pour l'utilisateur.
// On ne distingue volontairement pas « email inconnu » de « mauvais mot de passe »
// pour ne pas révéler quels comptes existent.
export const authErrorMessage = (err, fallback = 'Une erreur est survenue') => {
    const code = err?.code;
    const message = err?.message || '';

    switch (code) {
        case 'invalid_credentials':
            return 'Adresse email ou mot de passe incorrect';
        case 'email_not_confirmed':
            return 'Veuillez confirmer votre adresse email avant de vous connecter';
        case 'user_already_exists':
        case 'email_exists':
            return 'Impossible de créer le compte avec ces informations';
        case 'weak_password':
            return 'Ce mot de passe est trop faible ou a été compromis. Choisissez-en un autre';
        case 'over_request_rate_limit':
        case 'over_email_send_rate_limit':
            return 'Trop de tentatives. Réessayez dans quelques minutes';
        case 'same_password':
            return 'Le nouveau mot de passe doit être différent de l\'ancien';
        case 'session_not_found':
        case 'refresh_token_not_found':
            return 'Votre session a expiré. Veuillez recommencer';
        default:
            break;
    }

    if (/invalid login credentials/i.test(message)) {
        return 'Adresse email ou mot de passe incorrect';
    }
    if (/already registered/i.test(message)) {
        return 'Impossible de créer le compte avec ces informations';
    }
    if (/failed to fetch|network/i.test(message)) {
        return 'Connexion impossible. Vérifiez votre réseau et réessayez';
    }
    return fallback;
};
