import { supabase } from "./supabase.js";

const perfilForm = document.querySelector("#perfil-form");

const fotoPerfilInput = document.querySelector("#foto-perfil");


async function carregarPerfil() {

    //Buscar o usuário autenticado
    const { data: { user }, error } = await supabase.auth.getUser();

    console.log("Dados do usuário:", user.user_metadata);//teste de url

    //Adicionando verificação de erro e sessão

    if (error || !user) {
        window.location.href = "../pages/login.html";
        return;
    }

    //carregar os dados do usuário autenticado nos campos do perfil.
    document.querySelector("#nome").value =
    user.user_metadata?.nome_completo || "";

    document.querySelector("#email").value =
        user.email || "";

    atualizarFotoPerfil(user.user_metadata?.avatar_url); //Carregar a foto salva

    //envio do formulario 
    perfilForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    //capturar o nome digitado pelo usuário.
    const nome = document.querySelector("#nome").value.trim();

    //validar o nome antes de enviar ao Supabase
    if (!nome) {
        alert("Por favor, informe seu nome.");
        return;
    }

    //Mandar o novo nome ao Supabase
    const { error } = await supabase.auth.updateUser({
        data: {
            nome_completo: nome
        }
    });

    if (error) {
        alert("Erro ao atualizar o perfil: " + error.message);
        return;
    }


    
    
        //campos da senha
    const novaSenha = document.querySelector("#nova-senha").value;
    const confirmarSenha = document.querySelector("#confirmar-senha").value;

    //validar se o usuário preencheu os dois campos de senha.
    if (novaSenha || confirmarSenha) {
    if (!novaSenha || !confirmarSenha) {
        alert("Preencha os dois campos de senha.");
        return;
        }
    if (novaSenha !== confirmarSenha) {
        alert("As senhas não coincidem.");
        return;
        }
    
    //Agora vamos enviar a nova senha ao Supabase.
    const { error: senhaError } = await supabase.auth.updateUser({
        password: novaSenha
        });

    if (senhaError) {
        alert("Erro ao atualizar a senha: " + senhaError.message);
        return;
        }
    alert("Senha atualizada com sucesso!");
    }

});

    fotoPerfilInput.addEventListener("change", async () => {
        const arquivo = fotoPerfilInput.files[0];

        const fotoAnterior = user.user_metadata?.avatar_url; //Identificar o caminho da foto antiga

        if (!arquivo) {
            return;
        }

    //validação de formato
    if (!arquivo.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido.");
        fotoPerfilInput.value = "";
        return;
    }
    //validar o tamnho do arquivo da foto
    const tamanhoMaximo = 2 * 1024 * 1024;

    if (arquivo.size > tamanhoMaximo) {
        alert("A imagem deve ter no máximo 2 MB.");
        fotoPerfilInput.value = "";
        return;
    }

    const extensoes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
    };

    const extensao = extensoes[arquivo.type];

    if (!extensao) {
        alert("Formato não suportado. Use JPG, PNG ou WebP.");
        fotoPerfilInput.value = "";
        return;
    }

    const caminho = `${user.id}/${crypto.randomUUID()}.${extensao}`;

    const { data, error } = await supabase.storage
        .from("fotos-perfil")
        .upload(caminho, arquivo);

    if (error) {
        alert("Erro ao enviar a imagem: " + error.message);
        return;
    }

    //Salvar a URL no perfil

    const { data: urlData } = supabase.storage
    .from("fotos-perfil")
    .getPublicUrl(caminho);

    const { error: perfilError } = await supabase.auth.updateUser({
        data: {
            avatar_url: urlData.publicUrl
        }
    });

    if (perfilError) {
        alert("Erro ao salvar a foto no perfil: " + perfilError.message);
        return;
    }

    //Identificar o caminho da foto antiga, e exclui a mesma
    if (fotoAnterior) {
        const caminhoFotoAnterior = decodeURIComponent(
            fotoAnterior.split("/fotos-perfil/")[1]
        );

        const { error: exclusaoError } = await supabase.storage
            .from("fotos-perfil")
            .remove([caminhoFotoAnterior]);

        if (exclusaoError) {
            console.error("Erro ao excluir foto antiga:", exclusaoError);
        } else {
            console.log("Foto antiga excluída com sucesso!");
        }
    }

    atualizarFotoPerfil(urlData.publicUrl);//Atualização instantânea da foto 

    alert("Foto de perfil atualizada com sucesso!");

    console.log("Imagem enviada:", data);





    });

    



}

carregarPerfil();

//Exibir a foto no perfil
function atualizarFotoPerfil(url) {
    const avatar = document.querySelector(".perfil__foto");

    if (!url || !avatar) {
        return;
    }

    const imagem = document.createElement("img");

    imagem.src = url;
    imagem.alt = "Foto de perfil";

    avatar.replaceChildren(imagem);
}

