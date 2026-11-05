// Politique de mot de passe, partagée par l'inscription et la réinitialisation.
// À garder alignée avec Supabase : Authentication > Policies > Minimum password length.
export const PASSWORD_MIN_LENGTH = 12;

export const PASSWORD_HINT = `Au moins ${PASSWORD_MIN_LENGTH} caractères. Une phrase de passe fonctionne très bien.`;

// Retourne un message d'erreur, ou null si le mot de passe est valide.
export const validatePassword = (password) => {
    if (password.length < PASSWORD_MIN_LENGTH) {
        return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`;
    }
    return null;
};
