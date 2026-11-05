package sn.louga.gestionterrains;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class GestionTerrainsLougaApplication {

    public static void main(String[] args) {
        SpringApplication.run(GestionTerrainsLougaApplication.class, args);
    }

    /** Hachage BCrypt des mots de passe : ils ne sont jamais stockés en clair. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

}
