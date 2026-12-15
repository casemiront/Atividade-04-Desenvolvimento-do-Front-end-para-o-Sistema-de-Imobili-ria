package br.edu.ifma.imobiliaria.dto;
import br.edu.ifma.imobiliaria.model.Cliente;
import java.time.LocalDate;

// Dados pessoais necessários ao formulário, acessíveis apenas à equipe autorizada.
public record ClienteEdicaoResponse(Long id, String nomeCliente, String cpf, String telefone,
        String email, LocalDate dtNascimento) {
    public static ClienteEdicaoResponse from(Cliente c) {
        return new ClienteEdicaoResponse(c.getId(), c.getNomeCliente(), c.getCpf(),
            c.getTelefone(), c.getEmail(), c.getDtNascimento());
    }
}
