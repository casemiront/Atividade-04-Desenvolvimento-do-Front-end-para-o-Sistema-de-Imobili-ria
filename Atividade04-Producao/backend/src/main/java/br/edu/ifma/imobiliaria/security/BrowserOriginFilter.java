package br.edu.ifma.imobiliaria.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Set;

/** Protege operações de escrita iniciadas por navegador, sem criar sessão HTTP.
 * O front usa fetch com cabeçalho explícito, credentials: omit e nenhuma permissão CORS.
 * Clientes não-browser (Postman) continuam compatíveis com HTTP Basic. */
public class BrowserOriginFilter extends OncePerRequestFilter {
    private final RespostaSeguranca erros;
    public BrowserOriginFilter(RespostaSeguranca erros) { this.erros = erros; }
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        boolean escrita = !Set.of("GET", "HEAD", "OPTIONS").contains(req.getMethod());
        String origin = req.getHeader("Origin");
        String site = req.getHeader("Sec-Fetch-Site");
        String propria = req.getScheme() + "://" + req.getServerName()
            + ((req.getServerPort() == 80 || req.getServerPort() == 443) ? "" : ":" + req.getServerPort());
        boolean origemPermitida = origin == null || origin.equals(propria)
            || origin.equals(System.getenv("ORIGEM_FRONTEND"));
        boolean navegador = origin != null || site != null;
        if (req.getRequestURI().startsWith("/api/") && escrita && navegador
                && (!origemPermitida || "cross-site".equals(site)
                    || !"XMLHttpRequest".equals(req.getHeader("X-Requested-With")))) {
            erros.handle(req, res, new AccessDeniedException("Origem ou cabeçalho inválido."));
            return;
        }
        chain.doFilter(req, res);
    }
}
