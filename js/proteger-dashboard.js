// Descobre a raiz do projeto a partir deste arquivo, respeitando o caminho
// base usado no Live Server e no GitHub Pages (por exemplo, /Dashboard-Fitness/).
const raizProjeto = new URL("../", import.meta.url);
const urlLogin = new URL("pages/login.html", raizProjeto);

// Confere a sessão antes de tornar qualquer página privada visível.
async function verificarSessao() {
    try {
        // A importação dinâmica também permite tratar falhas ao carregar o cliente.
        const { supabase } = await import("./supabase.js");
        const { data, error } = await supabase.auth.getSession();

        if (error) {
            throw error;
        }

        if (!data?.session) {
            // Sem sessão, não libera a página privada e envia ao login público.
            window.location.replace(urlLogin.href);
            return;
        }

        // Só revela o conteúdo depois de confirmar uma sessão válida.
        document.body.hidden = false;
    } catch (erro) {
        // Falhas de rede ou do cliente nunca liberam o acesso ao conteúdo privado.
        console.error("Não foi possível verificar a sessão do Supabase:", erro);
        window.location.replace(urlLogin.href);
    }
}

verificarSessao();
