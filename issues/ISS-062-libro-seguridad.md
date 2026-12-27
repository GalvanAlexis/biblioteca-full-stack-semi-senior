# ISS-062 — Libro 12: Seguridad

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/12-seguridad.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §12)

1. Principios: defensa en profundidad, mínimo privilegio, fail securely.
2. OWASP Top 10 (2021 y estado 2025-2026): cada ítem con mitigación y
   ejemplo de código vulnerable vs. corregido.
3. Inyección SQL: consultas parametrizadas/ORM.
4. XSS: tipos (stored, reflected, DOM), sanitización, CSP.
5. CSRF: tokens, SameSite cookies; CORS estricto.
6. Auth: sesiones seguras, MFA, brute force y rate limiting, JWT firmados.
7. Gestión de secretos: vaults, env vars, nunca en el repo; rotación.
8. Cifrado: TLS, hash de contraseñas (bcrypt/argon2), cifrado en reposo.
9. Cabeceras de seguridad: CSP, HSTS, X-Content-Type-Options,
   X-Frame-Options/frame-ancestors.
10. Datos personales: LGPD/GDPR, anonimización, superficie de exposición
    en logs.
11. Supply chain: dependencias, SBOM, typosquatting.
12. Tendencias 2025-2026: seguridad en apps con LLM (prompt injection),
    passkeys, zero trust.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:08-backend#…]]`, `[[libro:09-apis#…]]`,
  `[[libro:16-emergentes#…]]`.
- [ ] Tabla amenaza → mitigación; código vulnerable vs. seguro.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; OWASP cubierto al día.
