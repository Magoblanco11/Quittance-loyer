import { useEffect } from 'react';

/**
 * Hook pour afficher une alerte si l'utilisateur quitte la page avec des données non sauvegardées
 * Gère la fermeture de l'onglet et la navigation hors de l'app via beforeunload
 * @param hasUnsavedChanges - booléen indiquant si des modifications non sauvegardées existent
 * @param message - message personnalisé à afficher (optionnel)
 */
export function useUnsavedChangesWarning(
  hasUnsavedChanges: boolean,
  message: string = "Vous avez des données non sauvegardées. Êtes-vous sûr de vouloir quitter cette page ?"
) {
  // Gestion de la fermeture de l'onglet / navigation hors de l'app
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = message;
        return message;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, message]);
}
