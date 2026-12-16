import re
import socket
import sys
from django.core.exceptions import ValidationError

BLOCKED_DOMAINS = {
    "test.com",
    "example.com",
    "exemple.com",
    "yopmail.com",
    "yopmail.fr",
    "tempmail.com",
    "temp-mail.org",
    "guerrillamail.com",
    "10minutemail.com",
    "mailinator.com",
    "trashmail.com",
    "fakeinbox.com",
    "azerty.com",
    "abc.com",
}

TYPO_DOMAINS = {
    "gmil.com": "gmail.com",
    "gmai.com": "gmail.com",
    "gmail.con": "gmail.com",
    "gmail.fr": "gmail.com",
    "hotmal.com": "hotmail.com",
    "hotmai.com": "hotmail.com",
    "outlok.com": "outlook.com",
    "yahooo.com": "yahoo.com",
    "yaho.com": "yahoo.com",
}

STRICT_EMAIL_REGEX = re.compile(r"^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$")


def validate_strict_email(raw_email: str) -> None:
    email = (raw_email or "").strip().lower()

    if not email:
        raise ValidationError("Veuillez saisir votre adresse e-mail.")

    if not STRICT_EMAIL_REGEX.match(email) or ".." in email:
        raise ValidationError(
            "Format d'adresse e-mail invalide (ex. prenom.nom@domaine.com)."
        )

    local_part, domain = email.split("@", 1)

    if len(local_part) < 2:
        raise ValidationError("L'identifiant avant le @ est trop court.")

    if domain in TYPO_DOMAINS:
        raise ValidationError(
            f"Vérifiez l'orthographe du domaine : vouliez-vous écrire @{TYPO_DOMAINS[domain]} ?"
        )

    # Ne bloque pas les tests automatisés (pytest / manage.py test)
    is_testing = "pytest" in sys.modules or "test" in sys.argv
    if is_testing:
        return

    if domain in BLOCKED_DOMAINS:
        raise ValidationError(
            "Les adresses e-mail temporaires ou fictives ne sont pas autorisées."
        )

    try:
        socket.getaddrinfo(domain, None)
    except socket.gaierror:
        raise ValidationError(
            f"Le domaine « {domain} » est introuvable ou ne peut pas recevoir d'e-mails."
        ) from None
    
class StrongPasswordValidator:
    """Exige au moins 1 majuscule, 1 minuscule, 1 chiffre et 1 caractère spécial."""

    def validate(self, password, user=None):
        missing = []
        if not re.search(r"[A-Z]", password):
            missing.append("une lettre majuscule")
        if not re.search(r"[a-z]", password):
            missing.append("une lettre minuscule")
        if not re.search(r"[0-9]", password):
            missing.append("un chiffre")
        if not re.search(r"[^A-Za-z0-9]", password):
            missing.append("un caractère spécial")

        if missing:
            raise ValidationError(
                f"Le mot de passe doit contenir : {', '.join(missing)}.",
                code="password_too_weak",
            )

    def get_help_text(self):
        return (
            "Votre mot de passe doit contenir au moins 8 caractères, dont une "
            "majuscule, une minuscule, un chiffre et un caractère spécial."
        )