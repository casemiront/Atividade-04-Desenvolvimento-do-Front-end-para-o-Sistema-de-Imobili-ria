package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.HashSet;
import java.util.Set;

/** Executada uma única vez pelo Flyway. Alterações posteriores de senha são preservadas. */
public class V5__contas_iniciais extends BaseJavaMigration {
    @Override
    public void migrate(Context context) throws SQLException {
        Connection db = context.getConnection();
        Set<String> usadas = new HashSet<>();
        criar(db, usadas, "admin", "Administrador", "ADMIN", null, "SENHA_ADMIN");
        criar(db, usadas, "atendente", "Atendente", "ATENDENTE", null, "SENHA_ATENDENTE");
        criar(db, usadas, "ana", "Ana Exemplo", "CLIENTE", "11144477735", "SENHA_ANA");
        criar(db, usadas, "bruno", "Bruno Exemplo", "CLIENTE", "12345678909", "SENHA_BRUNO");
    }

    private void criar(Connection db, Set<String> usadas, String login, String nome,
                       String perfil, String cpf, String chave) throws SQLException {
        String senha = System.getenv(chave);
        if (senha == null || !senha.matches("[!-~]{16,64}") || !usadas.add(senha)) {
            throw new IllegalStateException("Defina " + chave + " com uma senha exclusiva de 16 a 64 caracteres ASCII visíveis.");
        }
        try (var usuario = db.prepareStatement("""
                INSERT INTO usuarios(login,nome,senha_hash,ativo,id_cliente)
                VALUES (?, ?, ?, TRUE, (SELECT id FROM clientes WHERE cpf = ?))
                """);
             var papel = db.prepareStatement("""
                INSERT INTO usuario_perfis(id_usuario,id_perfil)
                SELECT u.id,p.id FROM usuarios u,perfis p WHERE u.login=? AND p.nome=?
                """)) {
            usuario.setString(1, login);
            usuario.setString(2, nome);
            usuario.setString(3, new BCryptPasswordEncoder().encode(senha));
            usuario.setString(4, cpf);
            usuario.executeUpdate();
            papel.setString(1, login);
            papel.setString(2, perfil);
            if (papel.executeUpdate() != 1) throw new SQLException("Perfil inicial ausente.");
        }
    }
}
