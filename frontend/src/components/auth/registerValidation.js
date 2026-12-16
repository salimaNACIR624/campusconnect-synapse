import { validateStrictEmail } from "./emailValidation";
import { PASSWORD_MIN_LENGTH, validateStrongPassword } from "./passwordValidation";

/**
 * Validation côté client des formulaires d'inscription (US01),
 * espace étudiant et espace organisateur.
 * Elle évite un aller-retour inutile ; l'API reste la référence
 * (règles complètes du mot de passe, unicité de l'e-mail).
 */

/** Ordre des champs de l'espace étudiant (sert aussi à placer le focus). */
export const REGISTER_FIELDS = [
  "last_name",
  "first_name",
  "email",
  "password",
  "password_confirm",
];

/** Ordre des champs de l'espace organisateur. */
export const ORGANIZER_REGISTER_FIELDS = [
  "last_name",
  "first_name",
  "email",
  "organisation",
  "password",
  "password_confirm",
];

export { PASSWORD_MIN_LENGTH };

/**
 * @param {Record<string, string>} values le champ `organisation` n'est
 *   vérifié que s'il fait partie des valeurs (espace organisateur).
 * @returns {Record<string, string>} message d'erreur par champ (vide si valide)
 */
export function validateRegister(values) {
  const errors = {};

  if (!values.last_name.trim()) {
    errors.last_name = "Le nom est obligatoire.";
  }
  if (!values.first_name.trim()) {
    errors.first_name = "Le prénom est obligatoire.";
  }

  if ("organisation" in values && !values.organisation.trim()) {
    errors.organisation =
      "Le nom de l'organisation ou de l'université est obligatoire.";
  }

  const emailError = validateStrictEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validateStrongPassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (!values.password_confirm) {
    errors.password_confirm = "Confirmez le mot de passe.";
  } else if (values.password && values.password_confirm !== values.password) {
    errors.password_confirm = "Les mots de passe ne correspondent pas.";
  }

  return errors;
}

/**
 * Transforme le corps d'une réponse 400 de l'API en erreurs par champ.
 * Les clés inconnues (role, non_field_errors, detail…) sont regroupées dans `form`.
 *
 * @param {unknown} data ex. { email: ["Un compte existe déjà…"] }
 * @param {string[]} fieldNames champs affichés par le formulaire
 * @returns {{ fields: Record<string, string>, form: string }}
 */
export function parseApiErrors(data, fieldNames = REGISTER_FIELDS) {
  const fields = {};
  const general = [];

  if (data && typeof data === "object") {
    for (const [key, value] of Object.entries(data)) {
      const message = toMessage(value);
      if (!message) continue;
      if (fieldNames.includes(key)) {
        fields[key] = message;
      } else {
        general.push(message);
      }
    }
  }

  return { fields, form: general.join(" ") };
}

function toMessage(value) {
  if (Array.isArray(value)) return value.map(toMessage).filter(Boolean).join(" ");
  if (typeof value === "string") return value;
  return "";
}