import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, setRememberMe } from '../lib/supabase';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            setUser(session?.user ?? null);
            // Arrivée depuis le lien « mot de passe oublié » : on amène l'utilisateur
            // sur le formulaire de nouveau mot de passe.
            if (event === 'PASSWORD_RECOVERY') {
                navigate('/reset-password', { replace: true });
            }
        });

        return () => subscription.unsubscribe();
    }, [navigate]);

    const login = async (email, password, rememberMe = true) => {
        setRememberMe(rememberMe);
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    const register = async (name, email, password) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name } }
        });
        if (error) throw error;
        return data;
    };

    const logout = async () => {
        await supabase.auth.signOut();
    };

    // On redirige vers la racine de l'app (sans `#`) : Supabase y ajoute `?code=…`.
    // Cette URL doit figurer dans Authentication > URL Configuration > Redirect URLs.
    const requestPasswordReset = async (email) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`
        });
        if (error) throw error;
    };

    const updatePassword = async (newPassword) => {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
    };

    // Depuis « Mon compte » : on revérifie l'ancien mot de passe avant de le changer,
    // pour qu'une session laissée ouverte ne suffise pas à prendre le compte.
    const changePassword = async (currentPassword, newPassword) => {
        const { error: verifyError } = await supabase.auth.signInWithPassword({
            email: user.email,
            password: currentPassword
        });
        if (verifyError) throw verifyError;
        await updatePassword(newPassword);
    };

    // Nécessite la fonction SQL `delete_my_account` (voir supabase/delete_account.sql).
    const deleteAccount = async () => {
        const { error } = await supabase.rpc('delete_my_account');
        if (error) throw error;
        await supabase.auth.signOut({ scope: 'local' });
    };

    const value = {
        user,
        login,
        register,
        logout,
        requestPasswordReset,
        updatePassword,
        changePassword,
        deleteAccount,
        loading,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
