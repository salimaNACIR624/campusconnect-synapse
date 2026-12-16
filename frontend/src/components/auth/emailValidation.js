const BLOCKED_DOMAINS = new Set([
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
  ]);
  
  const TYPO_DOMAINS = {
    "gmil.com": "gmail.com",
    "gmai.com": "gmail.com",
    "gmail.con": "gmail.com",
    "gmail.fr": "gmail.com",
    "hotmal.com": "hotmail.com",
    "hotmai.com": "hotmail.com",
    "outlok.com": "outlook.com",
    "yahooo.com": "yahoo.com",
    "yaho.com": "yahoo.com",
  };
  
  export function validateStrictEmail(rawEmail) {
    const email = (rawEmail || "").trim().toLowerCase();
  
    if (!email) {
      return "Veuillez saisir votre adresse e-mail.";
    }
  
    const strictRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    if (!strictRegex.test(email) || email.includes("..")) {
      return "Format d'adresse e-mail invalide (ex. prenom.nom@domaine.com).";
    }
  
    const [localPart, domain] = email.split("@");
  
    if (localPart.length < 2) {
      return "L'identifiant avant le @ est trop court.";
    }
  
    if (TYPO_DOMAINS[domain]) {
      return `Vérifiez l'orthographe du domaine : vouliez-vous écrire @${TYPO_DOMAINS[domain]} ?`;
    }
  
    if (BLOCKED_DOMAINS.has(domain)) {
      return "Les adresses e-mail temporaires ou fictives ne sont pas autorisées.";
    }
  
    return "";
  }