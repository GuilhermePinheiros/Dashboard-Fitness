import { supabase } from "./supabase.js";

// Formulário
const formulario = document.querySelector("#cadastro-form");

// Campos
const campoNome = document.querySelector("#nome");
const campoEmail = document.querySelector("#email");
const campoSenha = document.querySelector("#senha");
const campoConfirmarSenha = document.querySelector("#confirmar-senha");

const mensagemCadastro = document.querySelector("#mensagem-cadastro");//feedback para o usuário

const botaoCadastro = document.querySelector("#cadastro-form button[type='submit']");
const textoOriginalBotao = botaoCadastro.innerHTML;

//Preparar o estado visual 
function exibirMensagem(texto, tipo) {
    mensagemCadastro.textContent = texto;

    mensagemCadastro.classList.remove(
        "mensagem--sucesso",
        "mensagem--erro"
    );

    mensagemCadastro.classList.add(`mensagem--${tipo}`);
}

//	Cria uma função responsável por limpar o feedback.
function limparMensagem() {
    mensagemCadastro.textContent = "";

    mensagemCadastro.classList.remove(
        "mensagem--sucesso",
        "mensagem--erro"
    );
}

formulario.addEventListener("input", limparMensagem);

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

    botaoCadastro.disabled = true;

    botaoCadastro.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Criando conta...
    `;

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

    if (data.user.identities.length === 0) {
        exibirMensagem(
            "Se o cadastro puder ser concluído, você receberá um e-mail com as próximas instruções.",
            "sucesso"
        );

        return;
    }

    exibirMensagem(
        "Cadastro realizado! Verifique seu e-mail para confirmar sua conta.",
        "sucesso"
    );



    

    } catch (erro) {
        console.error("Erro ao cadastrar:", erro);
        console.log("Mensagem:", erro.message);
        console.log("Status:", erro.status);
        console.log("Código:", erro.code);
        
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

    } finally {  //Restaurar o botão
    botaoCadastro.disabled = false;
    botaoCadastro.innerHTML = textoOriginalBotao;
    }
});