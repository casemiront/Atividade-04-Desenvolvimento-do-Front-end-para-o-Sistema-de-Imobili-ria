package br.edu.ifma.imobiliaria.controller;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontendController {
    @GetMapping({"/", "/login", "/imoveis", "/clientes", "/locacoes", "/locacoes/{id}",
            "/alugueis", "/usuarios", "/perfis"})
    public String index() { return "forward:/index.html"; }
}
