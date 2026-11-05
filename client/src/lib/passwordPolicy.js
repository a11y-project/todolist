// Politique de mot de passe, partagée par l'inscription et la réinitialisation.
// À garder alignée avec Supabase : Authentication > Policies > Minimum password length.
export const PASSWORD_MIN_LENGTH = 12;

export const PASSWORD_HINT = `Au moins ${PASSWORD_MIN_LENGTH} caractères. Une phrase de passe fonctionne très bien.`;

// Estimation simple de la force : la longueur compte le plus, puis la variété.
// Ce n'est qu'une aide visuelle, pas une garantie (voir « mots de passe compromis »
// dans les réglages Supabase pour un vrai contrôle).
// Retourne { level: 0..3, label }.
export const passwordStrength = (password) => {
    if (password.length === 0) return { level: 0, label: '' };
    if (password.length < PASSWORD_MIN_LENGTH) return { level: 0, label: 'Trop court' };

    // Un seul caractère répété, ou uniquement des chiffres : faible malgré la longueur.
    if (/^(.)\1+$/.test(password) || /^\d+$/.test(password)) {
        return { level: 1, label: 'Faible' };
    }

    const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
    const hasSpaces = /\s/.test(password); // phrase de passe

    if (password.length >= 20 || (password.length >= 16 && (classes >= 3 || hasSpaces))) {
        return { level: 3, label: 'Fort' };
    }
    if (classes >= 2 || password.length >= 16) {
        return { level: 2, label: 'Correct' };
    }
    return { level: 1, label: 'Faible' };
};

// Retourne un message d'erreur, ou null si le mot de passe est valide.
export const validatePassword = (password) => {
    if (password.length < PASSWORD_MIN_LENGTH) {
        return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`;
    }
    return null;
};
