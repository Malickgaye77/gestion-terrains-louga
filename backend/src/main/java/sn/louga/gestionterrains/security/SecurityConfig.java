package sn.louga.gestionterrains.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * API sans session : chaque requête doit porter un jeton JWT, sauf l'authentification et
 * l'inscription (dont le service n'autorise le premier compte sans jeton que si aucun utilisateur n'existe).
 * Les droits par rôle sont vérifiés dans les services (IUtilisateurCourantService.exigerRole).
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtService jwtService) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.POST,
                                "/api/utilisateurs/authentifier",
                                "/api/utilisateurs/inscrire").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) ->
                                ecrire(res, HttpServletResponse.SC_UNAUTHORIZED,
                                        "Authentification requise : jeton JWT manquant ou invalide."))
                        .accessDeniedHandler((req, res, ex) ->
                                ecrire(res, HttpServletResponse.SC_FORBIDDEN, "Accès refusé.")))
                .addFilterBefore(new JwtAuthenticationFilter(jwtService), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /** Même format JSON que le gestionnaire d'exceptions de l'application. */
    private static void ecrire(HttpServletResponse res, int statut, String message) throws IOException {
        res.setStatus(statut);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"message\":\"" + message + "\",\"timestamp\":\"" + LocalDateTime.now()
                + "\",\"status\":" + statut + "}");
    }
}
