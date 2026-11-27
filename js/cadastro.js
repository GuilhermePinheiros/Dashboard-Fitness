import { supabase } from "./supabase.js";

// Formulário
const formulario = document.querySelector("#cadastro-form");

// Campos
const campoNome = document.querySelector("#nome");
const campoEmail = document.querySelector("#email");
const campoSenha = document.querySelector("#senha");
const campoConfirmarSenha = document.querySelector("#confirmar-senha");

const mensagemCadastro = document.querySelector("#mensagem-cadastro");//feedback para o usuário

//Preparar o estado visual 
function exibirMensagem(texto, tipo) {
    mensagemCadastro.textContent = texto;

    mensagemCadastro.classList.remove(
        "mensagem--sucesso",
        "mensagem--erro"
    );

    mensagemCadastro.classList.add(`mensagem--${tipo}`);
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nome = campoNome.value.trim();
    const email = campoEmail.value.trim();
    const senha = campoSenha.value;
    const confirmarSenha = campoConfirmarSenha.value;

    //Validar a confirmação de senha
    if (senha !== confirmarSenha) {
    exibirMensagem ("As senhas não são iguais!", "erro");
    return;
    }
    //validar o tamanho do caracter
    if (senha.length < 6) {
    exibirMensagem(
        "A senha precisa ter pelo menos 6 caracteres.",
        "erro"
    );

    campoSenha.focus();
    return;
    }

    //Prepara o cadastro com o Supabase Auth
    try {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: senha,
        options: {
            data: {
                nome_completo: nome
            }
        }
    });

    if (error) {
        throw error;
    }

    exibirMensagem(
        "Cadastro realizado! Verifique seu e-mail para confirmar sua conta.",
        "sucesso"
    );

    

    } catch (erro) {
        console.error("Erro ao cadastrar:", erro);
        
        if(erro.message.includes("email rate limit exceeded")) {
            exibirMensagem(
                "Limite de envio de e-mails atingido. Aguarde um pouco e tente novamente.",
                "erro"
            );

            return;

        } 


        exibirMensagem(
            "Não foi possível realizar o cadastro. Tente novamente.",
            "erro"
        );

    }
});