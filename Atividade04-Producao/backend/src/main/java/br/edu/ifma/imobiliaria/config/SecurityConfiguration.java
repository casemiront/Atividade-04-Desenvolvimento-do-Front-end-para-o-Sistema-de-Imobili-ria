package br.edu.ifma.imobiliaria.config;
import br.edu.ifma.imobiliaria.security.RespostaSeguranca;
import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityConfiguration {
    @Bean
    public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(10); }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,RespostaSeguranca erros) throws Exception {
        return http
            // API JSON para clientes como Postman, sem formulário ou autenticação por cookie.
            .csrf(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable)
            .requestCache(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(new br.edu.ifma.imobiliaria.security.BrowserOriginFilter(erros), org.springframework.security.web.authentication.www.BasicAuthenticationFilter.class)
            .httpBasic(b -> b.authenticationEntryPoint(erros))
            .exceptionHandling(e -> e.authenticationEntryPoint(erros).accessDeniedHandler(erros))
            .authorizeHttpRequests(a -> a
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                .requestMatchers("/api/usuarios/me").authenticated()
                .requestMatchers("/api/usuarios/**","/api/perfis/**").hasRole("ADMIN")
                .requestMatchers("/api/**").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.GET,"/","/index.html","/assets/**","/favicon.svg","/login","/imoveis","/clientes","/locacoes","/locacoes/*","/alugueis","/usuarios","/perfis").permitAll()
                .anyRequest().denyAll())
            .build();
    }
}
