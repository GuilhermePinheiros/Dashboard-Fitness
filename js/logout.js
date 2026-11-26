import { supabase } from "./supabase.js";

const botaoLogout = document.querySelector("#btn-logout");

if (botaoLogout) {
    botaoLogout.addEventListener("click", async () => {
        // Evita que cliques repetidos iniciem vários encerramentos de sessão.
        botaoLogout.disabled = true;

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            // Resolve a raiz pelo endereço deste script para preservar o prefixo
            // do projeto no GitHub Pages e também funcionar no Live Server.
            const raizProjeto = new URL("../", import.meta.url);
            const urlLogin = new URL("pages/login.html", raizProjeto);
            window.location.replace(urlLogin.href);
        } catch (erro) {
            console.error("Não foi possível encerrar a sessão do Supabase:", erro);
            window.alert("Não foi possível sair da conta. Tente novamente.");
            botaoLogout.disabled = false;
        }
    });
}
