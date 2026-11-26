import { supabase } from "./supabase.js";

const formularioLogin = document.querySelector("#login-form");
const campoEmail = document.querySelector("#email");
const campoSenha = document.querySelector("#senha");

const botaoMostrarSenha = document.querySelector("#toggle-senha");
const iconeSenha = botaoMostrarSenha.querySelector("i");

const botaoLogin = formularioLogin.querySelector(".btn-login");

const botaoGoogle = document.querySelector("#btn-google");

function obterMensagemErro(error) {
    const codigo = String(error?.code ?? "").toLowerCase();
    const mensagem = String(error?.message ?? "").toLowerCase();

    if (codigo === "email_not_confirmed" || mensagem.includes("email not confirmed")) {
        return "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.";
    }

    // Mantém a resposta genérica para não revelar se um e-mail está cadastrado.
    if (
        codigo === "invalid_credentials" ||
        codigo === "user_not_found" ||
        mensagem.includes("invalid login credentials")
    ) {
        return "E-mail ou senha incorretos. Confira os dados e tente novamente.";
    }

    return "Não foi possível realizar o login agora. Verifique sua conexão e tente novamente.";
}

formularioLogin.addEventListener("submit", async (event) => {
    // Evita o envio padrão por GET, que poderia colocar os campos na URL.
    event.preventDefault();

    if (botaoLogin.disabled) {
        return;
    }

    // Remove espaços acidentais do e-mail, mas preserva a senha exatamente como digitada.
    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    botaoLogin.disabled = true;

    try {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password: senha
        });
        if (error) {
            console.error("Erro de autenticação:", {
                code: error.code,
                message: error.message,
                status: error.status
            });

            window.alert(obterMensagemErro(error));
            return;
        }

        window.location.href = "../index.html";
    } catch {
        window.alert("Não foi possível conectar ao serviço de autenticação. Verifique sua conexão e tente novamente.");
    } finally {
        botaoLogin.disabled = false;
    }
});

/* Button  de mostrar a senha  */

botaoMostrarSenha.addEventListener("click", () => {
    const senhaVisivel = campoSenha.type === "text";

    campoSenha.type = senhaVisivel ? "password" : "text";

    iconeSenha.classList.toggle("fa-eye");
    iconeSenha.classList.toggle("fa-eye-slash");

    botaoMostrarSenha.setAttribute (
        "aria-label", 
        senhaVisivel ? "Mostrar senha" : "Ocultar senha"
    );
});

/* Acessar com a conta do google */
botaoGoogle.addEventListener("click", async () => {
    botaoGoogle.disabled = true;

    try {
        const raizProjeto = new URL("../", import.meta.url);
        const urlDashboard = new URL("index.html", raizProjeto);

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: urlDashboard.href
            }
        });

        if (error) {
            throw error;
        }

    } catch (erro) {
        console.error("Erro ao entrar com Google:", erro);
        window.alert("Não foi possível iniciar o login com Google. Tente novamente.");
        botaoGoogle.disabled = false;
    }
});