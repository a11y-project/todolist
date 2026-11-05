-- Permet à un utilisateur connecté de supprimer SON propre compte (page « Mon compte »).
-- À exécuter une fois dans Supabase : SQL Editor.
--
-- Les tables `tasks` et `profiles` référencent auth.users avec ON DELETE CASCADE :
-- ses tâches et son profil sont supprimés avec lui.
--
-- ATTENTION : le projet Supabase est partagé entre toutes les applications qui
-- l'utilisent. Supprimer le compte le supprime pour toutes.

CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

-- Seuls les utilisateurs connectés peuvent l'appeler (pas anon, pas public).
REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;
