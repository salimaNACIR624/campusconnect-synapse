export const PASSWORD_MIN_LENGTH = 8;

/**
 * Vérifie que le mot de passe respecte toutes les règles de sécurité :
 * - Au moins 8 caractères
 * - Au moins une majuscule (A-Z)
 * - Au moins une minuscule (a-z)
 * - Au moins un chiffre (0-9)
 * - Au moins un caractère spécial (!@#$%^&*...)
 *
 * Retourne "" si tout est valide, sinon le message d'erreur détaillé.
 */
export function validateStrongPassword(password) {
  if (!password) {
    return "Le mot de passe est obligatoire.";
  }

  const missing = [];

  if (password.length < PASSWORD_MIN_LENGTH) {
    missing.push(`au moins ${PASSWORD_MIN_LENGTH} caractères`);
  }
  if (!/[A-Z]/.test(password)) {
    missing.push("une lettre majuscule");
  }
  if (!/[a-z]/.test(password)) {
    missing.push("une lettre minuscule");
  }
  if (!/[0-9]/.test(password)) {
    missing.push("un chiffre");
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    missing.push("un caractère spécial (ex. @, #, !, $, %)");
  }

  if (missing.length > 0) {
    return `Le mot de passe doit contenir : ${missing.join(", ")}.`;
  }

  return "";
}