function getMagicBytes(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = function(e) {
      if (!e || !e.target || !e.target.result) {
        resolve("");
        return;
      }
      const arr = new Uint8Array(e.target.result as ArrayBuffer);
      let header = "";
      for (let i = 0; i < arr.length; i++) {
        header += arr[i].toString(16).toUpperCase().padStart(2, '0');
      }
      resolve(header);
    };
    reader.readAsArrayBuffer(file.slice(0, 4));
  });
}

// Sanitise un texte — supprime toute tentative XSS/injection
export function sanitizeInput(value: string): string {
  if (!value) return "";
  let cleaned = value;
  // Supprimer les balises <script>...</script>
  cleaned = cleaned.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "");
  // Supprimer les balises HTML/script/iframe complexes ou attributs d'événement dangereux
  cleaned = cleaned.replace(/<[^>]+(on[a-z]+|javascript:|data:|vbscript:)[^>]*>/gi, "");
  // Supprimer les caractères de contrôle non désirés (conserve les sauts de ligne \n et retours chariot \r)
  cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, "");
  // Limiter à 5000 caractères max
  if (cleaned.length > 5000) {
    cleaned = cleaned.substring(0, 5000);
  }
  return cleaned;
}

// Détecte si une valeur contient une tentative d'attaque
export function detectThreat(value: string): { isThreat: boolean; type: string } {
  if (!value) return { isThreat: false, type: "" };
  
  // XSS patterns: <script>, <iframe>, javascript:, onsomething=
  if (/<script/gi.test(value) || 
      /iframe/gi.test(value) || 
      /javascript:/gi.test(value) || 
      /on(?:error|load|click|mouseover|focus|submit|change)\s*=/gi.test(value)) {
    return { isThreat: true, type: "XSS_ATTEMPT" };
  }
  
  // SQL injection patterns: DROP TABLE, SELECT *, INSERT INTO, --
  if (/\b(select\s+\*|drop\s+table|insert\s+into|union\s+select|delete\s+from|alter\s+table)\b/gi.test(value) || 
      /--/g.test(value)) {
    return { isThreat: true, type: "SQL_INJECTION" };
  }
  
  // Path traversal: ../, ..\, /etc/passwd
  if (/\.\.\//g.test(value) || /\.\.\\/g.test(value) || /\/etc\/passwd/gi.test(value)) {
    return { isThreat: true, type: "PATH_TRAVERSAL" };
  }
  
  // Template injection: {{, }}, ${, <%
  if (/\{\{/g.test(value) || /\}\}/g.test(value) || /\$\{/g.test(value) || /<%/g.test(value)) {
    return { isThreat: true, type: "TEMPLATE_INJECTION" };
  }
  
  return { isThreat: false, type: "" };
}

// Valide un fichier image avant upload
export async function validateImageFile(file: File): Promise<{ 
  isValid: boolean; 
  error?: string;
  threatType?: string;
}> {
  // 1. Vérification de l'extension
  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
  const fileName = file.name || "";
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1) {
    return { isValid: false, error: "Extension manquante.", threatType: "INVALID_EXTENSION" };
  }
  
  const ext = fileName.substring(dotIndex + 1).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    return { isValid: false, error: "Extension non autorisée. Uniquement .jpg, .jpeg, .png, .webp.", threatType: "INVALID_EXTENSION" };
  }
  
  // 2. Détection de doubles extensions (ex: photo.jpg.exe)
  const partCount = fileName.split('.').length;
  if (partCount > 2) {
    return { isValid: false, error: "Double extension détectée et bloquée par sécurité.", threatType: "DOUBLE_EXTENSION" };
  }
  
  // 3. Vérification de la taille max (5Mo)
  const maxSizeBytes = 5 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return { isValid: false, error: "Fichier trop volumineux. Taille maximale : 5 Mo.", threatType: "OVERSIZED_FILE" };
  }
  
  // 4. Vérification du nom de fichier (pas de caractères spéciaux dangereux)
  const dangerousChars = /[<>:"/\\|?*]/;
  if (dangerousChars.test(fileName)) {
    return { isValid: false, error: "Le nom du fichier contient des caractères dangereux.", threatType: "MALICIOUS_FILENAME" };
  }
  
  // 5. Vérification du type MIME
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimes.includes(file.type)) {
    return { isValid: false, error: "Type MIME détecté non autorisé.", threatType: "INVALID_MIME" };
  }
  
  // 6. Vérification des magic bytes
  const magic = await getMagicBytes(file);
  if (ext === 'png' && magic !== '89504E47') {
    return { isValid: false, error: "Signature PNG invalide (Magic Bytes frauduleux).", threatType: "INVALID_MIME" };
  }
  if ((ext === 'jpg' || ext === 'jpeg') && !magic.startsWith('FFD8FF')) {
    return { isValid: false, error: "Signature JPEG invalide (Magic Bytes frauduleux).", threatType: "INVALID_MIME" };
  }
  if (ext === 'webp' && magic !== '52494646') {
    return { isValid: false, error: "Signature WebP invalide (Magic Bytes frauduleux).", threatType: "INVALID_MIME" };
  }
  
  return { isValid: true };
}

// Génère un rapport de menace pour l'audit log
export function buildThreatReport(
  type: string, 
  value: string, 
  field: string,
  userAgent: string
): any {
  const truncatedVal = value && value.length > 200 ? value.substring(0, 200) + "..." : value;
  const sanitized = sanitizeInput(value);
  const severity = (type === 'XSS_ATTEMPT' || type === 'SQL_INJECTION' || type === 'MALICIOUS_FILE_UPLOAD') ? 'HIGH' : 'MEDIUM';
  
  return {
    threatType: type,
    field: field,
    rawValue: truncatedVal || "",
    sanitizedValue: sanitized || "",
    blocked: true,
    severity: severity,
    deviceInfo: userAgent,
    timestamp: new Date().toISOString()
  };
}
